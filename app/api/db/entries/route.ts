import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Entry, Task, type EntryStatus } from "@/lib/models";
import mongoose from "mongoose";

// GET /api/db/entries - Various query options
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const giveawayId = searchParams.get("giveawayId");
		const userId = searchParams.get("userId");
		const taskId = searchParams.get("taskId");
		const experienceId = searchParams.get("experienceId");
		const status = searchParams.get("status") as EntryStatus | null;

		// SPECIFIC QUERIES FIRST (with special query params)

		// Get participants with entry counts
		if (giveawayId && searchParams.get("participants") === "true") {
			const giveawayObjectId = new mongoose.Types.ObjectId(giveawayId);
			const tasks = await Task.find({ giveawayId: giveawayObjectId }).lean();
			const entries = await Entry.find({
				giveawayId: giveawayObjectId,
				status: "approved",
			}).lean();

			const taskMap = new Map(tasks.map((t) => [t._id.toString(), t.entries]));

			const userEntries = new Map<string, number>();
			for (const entry of entries) {
				const entryValue = taskMap.get(entry.taskId.toString()) || 0;
				userEntries.set(
					entry.userId,
					(userEntries.get(entry.userId) || 0) + entryValue,
				);
			}

			const participants = Array.from(userEntries.entries()).map(
				([odUserId, totalEntries]) => ({
					odUserId,
					totalEntries,
				}),
			);

			return NextResponse.json({ participants });
		}

		// Get giveaway stats
		if (giveawayId && searchParams.get("stats") === "true") {
			const giveawayObjectId = new mongoose.Types.ObjectId(giveawayId);
			const tasks = await Task.find({ giveawayId: giveawayObjectId }).lean();
			const entries = await Entry.find({
				giveawayId: giveawayObjectId,
				status: "approved",
			}).lean();

			const taskMap = new Map(tasks.map((t) => [t._id.toString(), t.entries]));

			let totalEntries = 0;
			const uniqueUsers = new Set<string>();

			for (const entry of entries) {
				totalEntries += taskMap.get(entry.taskId.toString()) || 0;
				uniqueUsers.add(entry.userId);
			}

			return NextResponse.json({
				stats: {
					totalEntries,
					participantCount: uniqueUsers.size,
				},
			});
		}

		// Get user's total entries
		if (giveawayId && userId && searchParams.get("totalEntries") === "true") {
			const giveawayObjectId = new mongoose.Types.ObjectId(giveawayId);
			const tasks = await Task.find({ giveawayId: giveawayObjectId }).lean();
			const entries = await Entry.find({
				giveawayId: giveawayObjectId,
				userId,
				status: "approved",
			}).lean();

			const taskMap = new Map(tasks.map((t) => [t._id.toString(), t.entries]));

			let totalEntries = 0;
			for (const entry of entries) {
				totalEntries += taskMap.get(entry.taskId.toString()) || 0;
			}

			return NextResponse.json({ totalEntries });
		}

		// Get user's completed task IDs
		if (giveawayId && userId && searchParams.get("completedTaskIds") === "true") {
			const entries = await Entry.find({
				giveawayId: new mongoose.Types.ObjectId(giveawayId),
				userId,
			}).lean();

			const completedTaskIds = entries.map((e) => e.taskId.toString());
			return NextResponse.json({ completedTaskIds });
		}

		// GENERIC QUERIES (less specific, checked last)

		// Get all entries for a giveaway
		if (giveawayId && !userId && !taskId) {
			const query: Record<string, unknown> = {
				giveawayId: new mongoose.Types.ObjectId(giveawayId),
			};
			if (status) {
				query.status = status;
			}
			const entries = await Entry.find(query).lean();
			return NextResponse.json({ entries });
		}

		// Get user entries for a giveaway
		if (giveawayId && userId) {
			const entries = await Entry.find({
				giveawayId: new mongoose.Types.ObjectId(giveawayId),
				userId,
			}).lean();
			return NextResponse.json({ entries });
		}

		// Check if user completed a specific task
		if (taskId && userId) {
			const entry = await Entry.findOne({
				taskId: new mongoose.Types.ObjectId(taskId),
				userId,
			}).lean();
			return NextResponse.json({ entry, hasCompleted: !!entry });
		}

		// Get pending entries for an experience with task and giveaway details
		if (experienceId && status === "pending") {
			const entries = await Entry.find({
				experienceId,
				status: "pending",
			}).lean();

			const enrichedEntries = await Promise.all(
				entries.map(async (entry) => {
					const task = await Task.findById(entry.taskId).lean();
					const { Giveaway } = await import("@/lib/models");
					const giveaway = await Giveaway.findById(entry.giveawayId).lean();
					return {
						...entry,
						taskTitle: task?.title || "Unknown Task",
						taskType: task?.type || "unknown",
						giveawayTitle: giveaway?.title || "Unknown Giveaway",
					};
				}),
			);

			return NextResponse.json({ entries: enrichedEntries });
		}

		return NextResponse.json(
			{ error: "Invalid query parameters" },
			{ status: 400 },
		);
	} catch (error) {
		console.error("Error fetching entries:", error);
		return NextResponse.json(
			{ error: "Failed to fetch entries" },
			{ status: 500 },
		);
	}
}

// POST /api/db/entries - Complete a task (create entry)
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { giveawayId, taskId, userId, experienceId, proofUrl, secretCode } =
			body;

		if (!giveawayId || !taskId || !userId || !experienceId) {
			return NextResponse.json(
				{ error: "giveawayId, taskId, userId, and experienceId are required" },
				{ status: 400 },
			);
		}

		// Check if already completed
		const existing = await Entry.findOne({
			taskId: new mongoose.Types.ObjectId(taskId),
			userId,
		}).lean();

		if (existing) {
			return NextResponse.json(
				{ error: "Task already completed" },
				{ status: 400 },
			);
		}

		// Get task to determine status and validate
		const task = await Task.findById(taskId).lean();
		if (!task) {
			return NextResponse.json({ error: "Task not found" }, { status: 404 });
		}

		// Handle secret code verification
		if (task.type === "secret_code") {
			if (!secretCode) {
				return NextResponse.json(
					{ error: "Secret code is required" },
					{ status: 400 },
				);
			}
			// Case-insensitive comparison
			if (
				secretCode.toLowerCase().trim() !==
				task.config?.secretCode?.toLowerCase().trim()
			) {
				return NextResponse.json(
					{ error: "Invalid secret code" },
					{ status: 400 },
				);
			}
		}

		// Determine entry status based on task type and configuration
		let status: EntryStatus = "approved";

		// Tasks requiring manual verification
		if (task.config?.manualVerification) {
			status = "pending";
		}

		// Task types that typically need manual review
		const manualVerificationTypes = [
			"instagram_follow",
			"instagram_like",
			"tiktok_follow",
			"tiktok_like",
			"twitter_post",
			"app_review",
		];

		if (
			manualVerificationTypes.includes(task.type) &&
			!task.config?.manualVerification === false
		) {
			// Only set to pending if not explicitly disabled
			status = proofUrl ? "pending" : "approved";
		}

		const entryDoc = new Entry({
			giveawayId: new mongoose.Types.ObjectId(giveawayId),
			taskId: new mongoose.Types.ObjectId(taskId),
			userId,
			experienceId,
			status,
			proofUrl,
			completedAt: Date.now(),
		});
		await entryDoc.save();

		return NextResponse.json({ entry: entryDoc.toObject() });
	} catch (error) {
		console.error("Error creating entry:", error);
		return NextResponse.json(
			{ error: "Failed to create entry" },
			{ status: 500 },
		);
	}
}

// PATCH /api/db/entries - Update entry status
export async function PATCH(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { id, status } = body;

		if (!id || !status) {
			return NextResponse.json(
				{ error: "id and status are required" },
				{ status: 400 },
			);
		}

		const entry = await Entry.findByIdAndUpdate(
			id,
			{ $set: { status } },
			{ new: true },
		).lean();

		return NextResponse.json({ entry });
	} catch (error) {
		console.error("Error updating entry:", error);
		return NextResponse.json(
			{ error: "Failed to update entry" },
			{ status: 500 },
		);
	}
}
