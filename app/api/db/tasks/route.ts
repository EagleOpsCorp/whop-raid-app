import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Task, Entry } from "@/lib/models";
import mongoose from "mongoose";

// GET /api/db/tasks?giveawayId=xxx or ?id=xxx
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id");
		const giveawayId = searchParams.get("giveawayId");
		const enabledOnly = searchParams.get("enabledOnly");

		if (id) {
			const task = await Task.findById(id).lean();
			return NextResponse.json({ task });
		}

		if (giveawayId) {
			const query: Record<string, unknown> = {
				giveawayId: new mongoose.Types.ObjectId(giveawayId),
			};

			if (enabledOnly === "true") {
				query.isEnabled = true;
			}

			const tasks = await Task.find(query).sort({ order: 1 }).lean();
			return NextResponse.json({ tasks });
		}

		return NextResponse.json(
			{ error: "id or giveawayId is required" },
			{ status: 400 },
		);
	} catch (error) {
		console.error("Error fetching tasks:", error);
		return NextResponse.json(
			{ error: "Failed to fetch tasks" },
			{ status: 500 },
		);
	}
}

// POST /api/db/tasks - Create task
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();

		// Get the max order for this giveaway
		const maxOrderTask = await Task.findOne({
			giveawayId: new mongoose.Types.ObjectId(body.giveawayId),
		})
			.sort({ order: -1 })
			.lean();

		const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

		const taskDoc = new Task({
			...body,
			giveawayId: new mongoose.Types.ObjectId(body.giveawayId),
			order,
			isEnabled: body.isEnabled ?? true,
			isRequired: body.isRequired ?? false,
		});
		await taskDoc.save();

		return NextResponse.json({ task: taskDoc.toObject() });
	} catch (error) {
		console.error("Error creating task:", error);
		return NextResponse.json(
			{ error: "Failed to create task" },
			{ status: 500 },
		);
	}
}

// PATCH /api/db/tasks - Update task
export async function PATCH(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { id, action, ...updateData } = body;

		if (!id) {
			return NextResponse.json({ error: "id is required" }, { status: 400 });
		}

		// Handle toggle action
		if (action === "toggle") {
			const task = await Task.findById(id);
			if (!task) {
				return NextResponse.json({ error: "Task not found" }, { status: 404 });
			}
			task.isEnabled = !task.isEnabled;
			await task.save();
			return NextResponse.json({ task: task.toObject() });
		}

		// Handle reorder action
		if (action === "reorder") {
			const { orderedIds } = body;
			if (!Array.isArray(orderedIds)) {
				return NextResponse.json(
					{ error: "orderedIds is required for reorder" },
					{ status: 400 },
				);
			}

			const updates = orderedIds.map((taskId: string, index: number) =>
				Task.findByIdAndUpdate(taskId, { order: index }),
			);
			await Promise.all(updates);

			return NextResponse.json({ success: true });
		}

		// Regular update
		const task = await Task.findByIdAndUpdate(
			id,
			{ $set: updateData },
			{ new: true },
		).lean();

		return NextResponse.json({ task });
	} catch (error) {
		console.error("Error updating task:", error);
		return NextResponse.json(
			{ error: "Failed to update task" },
			{ status: 500 },
		);
	}
}

// DELETE /api/db/tasks?id=xxx - Delete task
export async function DELETE(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const id = searchParams.get("id");

		if (!id) {
			return NextResponse.json({ error: "id is required" }, { status: 400 });
		}

		// Delete associated entries
		await Entry.deleteMany({ taskId: new mongoose.Types.ObjectId(id) });
		await Task.findByIdAndDelete(id);

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error deleting task:", error);
		return NextResponse.json(
			{ error: "Failed to delete task" },
			{ status: 500 },
		);
	}
}

// PUT /api/db/tasks - Sync tasks (replace all tasks for a giveaway)
export async function PUT(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { giveawayId, tasks } = body;

		if (!giveawayId || !Array.isArray(tasks)) {
			return NextResponse.json(
				{ error: "giveawayId and tasks array are required" },
				{ status: 400 },
			);
		}

		const giveawayObjectId = new mongoose.Types.ObjectId(giveawayId);

		// Delete existing tasks and entries
		const existingTasks = await Task.find({
			giveawayId: giveawayObjectId,
		}).lean();
		const taskIds = existingTasks.map((t) => t._id);
		await Entry.deleteMany({ taskId: { $in: taskIds } });
		await Task.deleteMany({ giveawayId: giveawayObjectId });

		// Create new tasks
		const newTasks = await Promise.all(
			tasks.map(async (task: Record<string, unknown>, index: number) => {
				const taskDoc = new Task({
					...task,
					giveawayId: giveawayObjectId,
					order: index,
					isEnabled: task.isEnabled ?? true,
					isRequired: task.isRequired ?? false,
					createdAt: Date.now(),
				});
				await taskDoc.save();
				return taskDoc.toObject();
			}),
		);

		return NextResponse.json({ tasks: newTasks });
	} catch (error) {
		console.error("Error syncing tasks:", error);
		return NextResponse.json(
			{ error: "Failed to sync tasks" },
			{ status: 500 },
		);
	}
}
