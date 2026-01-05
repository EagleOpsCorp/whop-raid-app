import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Winner, Entry, Task, Giveaway } from "@/lib/models";
import mongoose from "mongoose";

// GET /api/db/winners?giveawayId=xxx
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const giveawayId = searchParams.get("giveawayId");

		if (!giveawayId) {
			return NextResponse.json(
				{ error: "giveawayId is required" },
				{ status: 400 },
			);
		}

		const winners = await Winner.find({
			giveawayId: new mongoose.Types.ObjectId(giveawayId),
		}).lean();

		return NextResponse.json({ winners });
	} catch (error) {
		console.error("Error fetching winners:", error);
		return NextResponse.json(
			{ error: "Failed to fetch winners" },
			{ status: 500 },
		);
	}
}

// POST /api/db/winners - Select winner(s)
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { giveawayId, experienceId, numberOfWinners = 1 } = body;

		if (!giveawayId || !experienceId) {
			return NextResponse.json(
				{ error: "giveawayId and experienceId are required" },
				{ status: 400 },
			);
		}

		const giveawayObjectId = new mongoose.Types.ObjectId(giveawayId);

		// Get all tasks and entries
		const tasks = await Task.find({ giveawayId: giveawayObjectId }).lean();
		const entries = await Entry.find({
			giveawayId: giveawayObjectId,
			status: "approved",
		}).lean();

		if (entries.length === 0) {
			return NextResponse.json(
				{ error: "No entries to select winner from" },
				{ status: 400 },
			);
		}

		// Calculate entries per user
		const taskMap = new Map(tasks.map((t) => [t._id.toString(), t.entries]));

		const userEntries = new Map<string, number>();
		for (const entry of entries) {
			const entryValue = taskMap.get(entry.taskId.toString()) || 0;
			userEntries.set(
				entry.userId,
				(userEntries.get(entry.userId) || 0) + entryValue,
			);
		}

		// Build weighted list
		const weightedList: string[] = [];
		for (const [odUserId, count] of userEntries) {
			for (let i = 0; i < count; i++) {
				weightedList.push(odUserId);
			}
		}

		const totalEntriesPool = weightedList.length;
		const participantCount = userEntries.size;

		// Select winners
		const selectedWinners: string[] = [];
		const availableList = [...weightedList];

		for (let i = 0; i < Math.min(numberOfWinners, participantCount); i++) {
			if (availableList.length === 0) break;

			const randomIndex = Math.floor(Math.random() * availableList.length);
			const winnerId = availableList[randomIndex];
			selectedWinners.push(winnerId);

			// Remove all entries for this winner
			for (let j = availableList.length - 1; j >= 0; j--) {
				if (availableList[j] === winnerId) {
					availableList.splice(j, 1);
				}
			}
		}

		const now = Date.now();

		// Create winner records
		const winnerDocs = await Promise.all(
			selectedWinners.map(async (odUserId) => {
				const winnerDoc = new Winner({
					giveawayId: giveawayObjectId,
					experienceId,
					userId: odUserId,
					totalEntries: userEntries.get(odUserId) || 0,
					selectedAt: now,
					participantCount,
					totalEntriesPool,
				});
				await winnerDoc.save();
				return winnerDoc.toObject();
			}),
		);

		// Update giveaway with winner info
		await Giveaway.findByIdAndUpdate(giveawayId, {
			$set: {
				winnerIds: selectedWinners,
				winnerId: selectedWinners[0], // For backward compatibility
				winnerSelectedAt: now,
				status: "ended",
			},
		});

		return NextResponse.json({ winners: winnerDocs });
	} catch (error) {
		console.error("Error selecting winner:", error);
		return NextResponse.json(
			{ error: "Failed to select winner" },
			{ status: 500 },
		);
	}
}
