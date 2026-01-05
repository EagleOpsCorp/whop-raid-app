import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Giveaway, type GiveawayStatus } from "@/lib/models";

// GET /api/db/giveaways?id=xxx or ?experienceId=xxx&status=xxx or ?experienceId=xxx&current=true
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id");
		const experienceId = searchParams.get("experienceId");
		const status = searchParams.get("status") as GiveawayStatus | null;
		const current = searchParams.get("current");
		const active = searchParams.get("active");

		if (id) {
			const giveaway = await Giveaway.findById(id).lean();
			return NextResponse.json({ giveaway });
		}

		if (experienceId) {
			// Get current giveaway (priority: active > draft > ended)
			if (current === "true") {
				let giveaway = await Giveaway.findOne({
					experienceId,
					status: "active",
				}).lean();

				if (!giveaway) {
					giveaway = await Giveaway.findOne({
						experienceId,
						status: "draft",
					})
						.sort({ createdAt: -1 })
						.lean();
				}

				if (!giveaway) {
					giveaway = await Giveaway.findOne({
						experienceId,
						status: "ended",
					})
						.sort({ updatedAt: -1 })
						.lean();
				}

				return NextResponse.json({ giveaway });
			}

			// Get active giveaway
			if (active === "true") {
				const giveaway = await Giveaway.findOne({
					experienceId,
					status: "active",
				}).lean();
				return NextResponse.json({ giveaway });
			}

			// Get by status
			if (status) {
				const giveaways = await Giveaway.find({
					experienceId,
					status,
				}).lean();
				return NextResponse.json({ giveaways });
			}

			// Get all for experience
			const giveaways = await Giveaway.find({ experienceId })
				.sort({ createdAt: -1 })
				.lean();
			return NextResponse.json({ giveaways });
		}

		return NextResponse.json(
			{ error: "id or experienceId is required" },
			{ status: 400 },
		);
	} catch (error) {
		console.error("Error fetching giveaway:", error);
		return NextResponse.json(
			{ error: "Failed to fetch giveaway" },
			{ status: 500 },
		);
	}
}

// POST /api/db/giveaways - Create giveaway
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();

		const giveawayDoc = new Giveaway({
			...body,
			status: body.status || "draft",
			numberOfWinners: body.numberOfWinners || 1,
		});
		await giveawayDoc.save();

		return NextResponse.json({ giveaway: giveawayDoc.toObject() });
	} catch (error) {
		console.error("Error creating giveaway:", error);
		return NextResponse.json(
			{ error: "Failed to create giveaway" },
			{ status: 500 },
		);
	}
}

// PATCH /api/db/giveaways - Update giveaway
export async function PATCH(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { id, ...updateData } = body;

		if (!id) {
			return NextResponse.json({ error: "id is required" }, { status: 400 });
		}

		const giveaway = await Giveaway.findByIdAndUpdate(
			id,
			{ $set: updateData },
			{ new: true },
		).lean();

		return NextResponse.json({ giveaway });
	} catch (error) {
		console.error("Error updating giveaway:", error);
		return NextResponse.json(
			{ error: "Failed to update giveaway" },
			{ status: 500 },
		);
	}
}

// DELETE /api/db/giveaways?id=xxx - Delete giveaway
export async function DELETE(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id");

		if (!id) {
			return NextResponse.json({ error: "id is required" }, { status: 400 });
		}

		// Only allow deleting drafts
		const giveaway = await Giveaway.findById(id).lean();
		if (!giveaway) {
			return NextResponse.json(
				{ error: "Giveaway not found" },
				{ status: 404 },
			);
		}

		if (giveaway.status !== "draft") {
			return NextResponse.json(
				{ error: "Only draft giveaways can be deleted" },
				{ status: 400 },
			);
		}

		// Delete associated tasks and entries
		const { Task, Entry } = await import("@/lib/models");
		await Task.deleteMany({ giveawayId: id });
		await Entry.deleteMany({ giveawayId: id });
		await Giveaway.findByIdAndDelete(id);

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error deleting giveaway:", error);
		return NextResponse.json(
			{ error: "Failed to delete giveaway" },
			{ status: 500 },
		);
	}
}
