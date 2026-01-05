"use client";

import { useState } from "react";
import { useTasks, useReorderTasks, type Task } from "@/hooks/useDatabase";
import { Button } from "frosted-ui";
import {
	DndContext,
	closestCenter,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
	type DragEndEvent,
} from "@dnd-kit/core";
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TaskItem } from "./TaskItem";
import { TaskForm } from "./TaskForm";

interface TaskManagerProps {
	giveawayId: string;
	experienceId: string;
	isEditable: boolean;
}

export function TaskManager({
	giveawayId,
	experienceId,
	isEditable,
}: TaskManagerProps) {
	const tasksQuery = useTasks(giveawayId);
	const tasks = tasksQuery.data;
	const isLoading = tasksQuery.isFetching && !tasks;
	const reorderTasksMutation = useReorderTasks();

	const [showTaskForm, setShowTaskForm] = useState(false);
	const [editingTask, setEditingTask] = useState<Task | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const handleDragEnd = async (event: DragEndEvent) => {
		const { active, over } = event;

		if (over && active.id !== over.id && tasks) {
			const oldIndex = tasks.findIndex((t: Task) => t._id === active.id);
			const newIndex = tasks.findIndex((t: Task) => t._id === over.id);
			const newOrder = arrayMove(tasks, oldIndex, newIndex);
			await reorderTasksMutation.mutateAsync({
				giveawayId,
				orderedIds: newOrder.map((t: Task) => t._id),
			});
		}
	};

	if (isLoading || !tasks) {
		return (
			<div className="animate-pulse space-y-3">
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className="h-16 bg-gray-100 dark:bg-gray-800 rounded-lg"
					/>
				))}
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold">Entry Methods</h3>
				{isEditable && (
					<Button
						variant="soft"
						color="blue"
						onClick={() => setShowTaskForm(true)}
					>
						<svg
							className="w-4 h-4 mr-1"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<title>Add</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M12 4v16m8-8H4"
							/>
						</svg>
						Add Task
					</Button>
				)}
			</div>

			{tasks.length === 0 ? (
				<div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
					<svg
						className="w-12 h-12 mx-auto text-gray-400 mb-3"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>No tasks</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
						/>
					</svg>
					<p className="text-gray-500 mb-4">No tasks yet</p>
					{isEditable && (
						<Button
							variant="solid"
							color="blue"
							onClick={() => setShowTaskForm(true)}
						>
							Add Your First Task
						</Button>
					)}
				</div>
			) : (
				<DndContext
					sensors={sensors}
					collisionDetection={closestCenter}
					onDragEnd={handleDragEnd}
				>
					<SortableContext
						items={tasks.map((t: Task) => t._id)}
						strategy={verticalListSortingStrategy}
					>
						<div className="space-y-2">
							{tasks.map((task: Task) => (
								<SortableTaskItem
									key={task._id}
									task={task}
									onEdit={() => setEditingTask(task)}
									isEditable={isEditable}
								/>
							))}
						</div>
					</SortableContext>
				</DndContext>
			)}

			{/* Add Task Modal */}
			{showTaskForm && (
				<TaskForm
					giveawayId={giveawayId}
					experienceId={experienceId}
					onSuccess={() => setShowTaskForm(false)}
					onCancel={() => setShowTaskForm(false)}
				/>
			)}

			{/* Edit Task Modal */}
			{editingTask && (
				<TaskForm
					giveawayId={giveawayId}
					experienceId={experienceId}
					existingTask={editingTask}
					onSuccess={() => setEditingTask(null)}
					onCancel={() => setEditingTask(null)}
				/>
			)}
		</div>
	);
}

interface SortableTaskItemProps {
	task: {
		_id: string;
		title: string;
		type: string;
		config: {
			url?: string;
			username?: string;
			secretCode?: string;
		};
		entries: number;
		isEnabled: boolean;
		isRequired: boolean;
	};
	onEdit: () => void;
	isEditable: boolean;
}

function SortableTaskItem({ task, onEdit, isEditable }: SortableTaskItemProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: task._id, disabled: !isEditable });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	return (
		<div ref={setNodeRef} style={style} {...attributes} {...listeners}>
			<TaskItem task={task} onEdit={onEdit} isDragging={isDragging} />
		</div>
	);
}

export default TaskManager;
