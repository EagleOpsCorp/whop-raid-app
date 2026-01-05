"use client";

import { useState } from "react";
import { Text, AlertDialog, Button } from "frosted-ui";
import {
	useTasks,
	useReorderTasks,
	useDeleteTask,
	type Task as DbTask,
} from "@/hooks/useDatabase";
import { useEditorContext, type DraftTask } from "../../EditorContext";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import { TASK_TYPES, type TaskType } from "@/lib/taskTypes";
import { TaskPickerModal } from "../modals/TaskPickerModal";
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
import toast from "react-hot-toast";
import {
	Checklist20,
	Plus16,
	DragHandleHorizontal16,
	Pencil16,
	Trash16,
	Sparkle20,
} from "@frosted-ui/icons";

interface EntryMethodsSectionProps {
	experienceId: string;
}

export function EntryMethodsSection({
	experienceId,
}: EntryMethodsSectionProps) {
	const { giveawayId, formState, removeDraftTask, reorderDraftTasks } =
		useEditorContext();
	const [showPicker, setShowPicker] = useState(false);
	const [editingTask, setEditingTask] = useState<DbTask | DraftTask | null>(
		null,
	);
	const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

	const tasksQuery = useTasks(giveawayId ?? undefined);
	const dbTasks = tasksQuery.data;
	const reorderTasksMutation = useReorderTasks();
	const deleteTaskMutation = useDeleteTask();

	const tasks = giveawayId ? dbTasks : formState.draftTasks;
	const isUsingDraftTasks = !giveawayId;

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		}),
	);

	const handleDragEnd = async (event: DragEndEvent) => {
		const { active, over } = event;
		if (!over || active.id === over.id || !tasks) return;

		if (isUsingDraftTasks) {
			const oldIndex = formState.draftTasks.findIndex(
				(t: DraftTask) => t.id === active.id,
			);
			const newIndex = formState.draftTasks.findIndex(
				(t: DraftTask) => t.id === over.id,
			);
			const newOrder = arrayMove(formState.draftTasks, oldIndex, newIndex);
			reorderDraftTasks(newOrder.map((t: DraftTask) => t.id));
		} else if (dbTasks && giveawayId) {
			const oldIndex = dbTasks.findIndex((t: DbTask) => t._id === active.id);
			const newIndex = dbTasks.findIndex((t: DbTask) => t._id === over.id);
			const newOrder = arrayMove(dbTasks, oldIndex, newIndex);
			await reorderTasksMutation.mutateAsync({
				giveawayId,
				orderedIds: newOrder.map((t: DbTask) => t._id),
			});
		}
	};

	const handleDeleteTask = async () => {
		if (!taskToDelete) return;

		if (isUsingDraftTasks) {
			removeDraftTask(taskToDelete);
			toast.success("Entry method removed");
		} else {
			try {
				await deleteTaskMutation.mutateAsync(taskToDelete);
				toast.success("Entry method deleted");
			} catch {
				toast.error("Failed to delete entry method");
			}
		}
		setTaskToDelete(null);
	};

	const openEditModal = (task: DbTask | DraftTask) => {
		setEditingTask(task);
		setShowPicker(true);
	};

	const taskItems = isUsingDraftTasks
		? formState.draftTasks.map((t: DraftTask) => t.id)
		: (dbTasks?.map((t: DbTask) => t._id) ?? []);

	const taskList = isUsingDraftTasks ? formState.draftTasks : dbTasks;
	const isLoading = !isUsingDraftTasks && tasksQuery.isLoading;

	return (
		<div className="space-y-8 animate-fade-in">
			{/* Section Header */}
			<div className="relative">
				<div className="flex items-center gap-4 mb-2">
					<div className="relative">
						<div className="absolute inset-0 bg-violet-500/20 rounded-xl blur-lg animate-pulse" />
						<div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30 flex items-center justify-center">
							<Checklist20 className="w-6 h-6 text-violet-400" />
						</div>
					</div>
					<div>
						<Text size="5" weight="bold" className="text-gray-900 dark:text-white block">
							Entry Methods
						</Text>
						<Text size="2" className="text-gray-500 dark:text-gray-400">
							Define how participants can earn entries
						</Text>
					</div>
				</div>
			</div>

			{/* Task List */}
			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<div
							key={i}
							className="h-20 bg-gray-200/50 dark:bg-gray-800/50 rounded-xl animate-pulse"
							style={{ animationDelay: `${i * 0.1}s` }}
						/>
					))}
				</div>
			) : !taskList || taskList.length === 0 ? (
				<div className="relative text-center py-16 border-2 border-dashed border-gray-300 dark:border-gray-700/50 rounded-2xl overflow-hidden group hover:border-violet-500/30 transition-colors duration-300">
					{/* Background glow */}
					<div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

					<div className="relative">
						<div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/50 flex items-center justify-center group-hover:border-violet-500/30 transition-colors">
							<Sparkle20 className="w-8 h-8 text-gray-400 dark:text-gray-600 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors" />
						</div>
						<Text size="3" className="text-gray-500 mb-4 block">
							No entry methods yet
						</Text>
						<button
							onClick={() => {
								setEditingTask(null);
								setShowPicker(true);
							}}
							className="group/btn relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl overflow-hidden"
						>
							<div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-purple-600 group-hover/btn:from-violet-500 group-hover/btn:to-purple-500 transition-colors" />
							<div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-500" />
							<Plus16 className="relative w-4 h-4 text-white" />
							<Text size="2" weight="medium" className="relative text-white">
								Add Entry Method
							</Text>
						</button>
					</div>
				</div>
			) : (
				<DndContext
					sensors={sensors}
					collisionDetection={closestCenter}
					onDragEnd={handleDragEnd}
				>
					<SortableContext
						items={taskItems}
						strategy={verticalListSortingStrategy}
					>
						<div className="space-y-2">
							{isUsingDraftTasks
								? formState.draftTasks.map((task: DraftTask, index: number) => (
										<SortableDraftTaskCard
											key={task.id}
											task={task}
											index={index}
											onEdit={() => openEditModal(task)}
											onDelete={() => setTaskToDelete(task.id)}
										/>
									))
								: dbTasks?.map((task: DbTask, index: number) => (
										<SortableTaskCard
											key={task._id}
											task={task}
											index={index}
											onEdit={() => openEditModal(task)}
											onDelete={() => setTaskToDelete(task._id)}
										/>
									))}
						</div>
					</SortableContext>
				</DndContext>
			)}

			{/* Add Button */}
			{taskList && taskList.length > 0 && (
				<button
					onClick={() => setShowPicker(true)}
					className="group w-full py-4 border-2 border-dashed border-gray-300 dark:border-gray-700/50 rounded-xl text-gray-500 hover:border-violet-500/30 hover:text-violet-500 dark:hover:text-violet-400 transition-all duration-200 flex items-center justify-center gap-2"
				>
					<Plus16 className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
					<Text size="2">Add Entry Method</Text>
				</button>
			)}

			{/* Task Picker Modal */}
			{showPicker && (
				<TaskPickerModal
					giveawayId={giveawayId}
					experienceId={experienceId}
					onClose={() => {
						setShowPicker(false);
						setEditingTask(null);
					}}
					initialTask={editingTask ?? undefined}
				/>
			)}

			{/* Delete Confirmation Dialog */}
			<AlertDialog.Root
				open={!!taskToDelete}
				onOpenChange={(open) => !open && setTaskToDelete(null)}
			>
				<AlertDialog.Content>
					<AlertDialog.Title>Delete Entry Method</AlertDialog.Title>
					<AlertDialog.Description>
						Are you sure you want to delete this entry method? This action
						cannot be undone.
					</AlertDialog.Description>
					<div className="flex gap-3 justify-end mt-4">
						<AlertDialog.Cancel>
							<Button
								variant="soft"
								color="gray"
								onClick={() => setTaskToDelete(null)}
							>
								Cancel
							</Button>
						</AlertDialog.Cancel>
						<AlertDialog.Action>
							<Button color="danger" onClick={handleDeleteTask}>
								Delete
							</Button>
						</AlertDialog.Action>
					</div>
				</AlertDialog.Content>
			</AlertDialog.Root>
		</div>
	);
}

interface SortableTaskCardProps {
	task: DbTask;
	index: number;
	onEdit: () => void;
	onDelete: () => void;
}

function SortableTaskCard({ task, index, onEdit, onDelete }: SortableTaskCardProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: task._id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	const taskConfig = TASK_TYPES[task.type as TaskType];

	return (
		<div
			ref={setNodeRef}
			style={{ ...style, animationDelay: `${index * 0.05}s` }}
			className={`group relative bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl p-4 transition-all duration-200 animate-fade-in-up hover:border-gray-300 dark:hover:border-gray-600/50 hover:bg-gray-50 dark:hover:bg-gray-800/80 ${
				isDragging ? "shadow-xl shadow-violet-500/10 opacity-90 z-50" : ""
			}`}
		>
			{/* Hover glow */}
			<div className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/0 via-violet-500/5 to-violet-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

			<div className="relative flex items-center gap-4">
				{/* Drag Handle */}
				<button
					{...attributes}
					{...listeners}
					className="cursor-grab active:cursor-grabbing p-2 -m-2 text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
				>
					<DragHandleHorizontal16 className="w-5 h-5" />
				</button>

				{/* Task Icon */}
				<div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600/50 flex items-center justify-center group-hover:border-gray-300 dark:group-hover:border-gray-500/50 transition-colors">
					<TaskIcon type={task.type} className="w-5 h-5" />
				</div>

				{/* Task Info */}
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2">
						<Text size="2" weight="medium" className="text-gray-900 dark:text-white truncate">
							{task.title}
						</Text>
						{task.isRequired && (
							<span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/20">
								Required
							</span>
						)}
					</div>
					<Text size="1" className="text-gray-500 truncate block">
						{task.config.username ||
							task.config.url ||
							task.config.secretCode ||
							taskConfig?.description}
					</Text>
				</div>

				{/* Entries Badge */}
				<div className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
					<Text size="2" weight="medium" className="text-cyan-400">
						+{task.entries}
					</Text>
				</div>

				{/* Actions */}
				<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
					<button
						onClick={onEdit}
						className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-900/10 dark:hover:bg-white/10 transition-colors"
					>
						<Pencil16 className="w-4 h-4" />
					</button>
					<button
						onClick={onDelete}
						className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
					>
						<Trash16 className="w-4 h-4" />
					</button>
				</div>
			</div>
		</div>
	);
}

interface SortableDraftTaskCardProps {
	task: DraftTask;
	index: number;
	onEdit: () => void;
	onDelete: () => void;
}

function SortableDraftTaskCard({
	task,
	index,
	onEdit,
	onDelete,
}: SortableDraftTaskCardProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: task.id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};

	const taskConfig = TASK_TYPES[task.type as TaskType];

	return (
		<div
			ref={setNodeRef}
			style={{ ...style, animationDelay: `${index * 0.05}s` }}
			className={`group relative bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl p-4 transition-all duration-200 animate-fade-in-up hover:border-gray-300 dark:hover:border-gray-600/50 hover:bg-gray-50 dark:hover:bg-gray-800/80 ${
				isDragging ? "shadow-xl shadow-violet-500/10 opacity-90 z-50" : ""
			}`}
		>
			{/* Hover glow */}
			<div className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/0 via-violet-500/5 to-violet-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

			<div className="relative flex items-center gap-4">
				{/* Drag Handle */}
				<button
					{...attributes}
					{...listeners}
					className="cursor-grab active:cursor-grabbing p-2 -m-2 text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
				>
					<DragHandleHorizontal16 className="w-5 h-5" />
				</button>

				{/* Task Icon */}
				<div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600/50 flex items-center justify-center group-hover:border-gray-300 dark:group-hover:border-gray-500/50 transition-colors">
					<TaskIcon type={task.type} className="w-5 h-5" />
				</div>

				{/* Task Info */}
				<div className="flex-1 min-w-0">
					<div className="flex items-center gap-2">
						<Text size="2" weight="medium" className="text-gray-900 dark:text-white truncate">
							{task.title}
						</Text>
						{task.isRequired && (
							<span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/20">
								Required
							</span>
						)}
					</div>
					<Text size="1" className="text-gray-500 truncate block">
						{task.config.username ||
							task.config.url ||
							task.config.secretCode ||
							taskConfig?.description}
					</Text>
				</div>

				{/* Entries Badge */}
				<div className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
					<Text size="2" weight="medium" className="text-cyan-400">
						+{task.entries}
					</Text>
				</div>

				{/* Actions */}
				<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
					<button
						onClick={onEdit}
						className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-900/10 dark:hover:bg-white/10 transition-colors"
					>
						<Pencil16 className="w-4 h-4" />
					</button>
					<button
						onClick={onDelete}
						className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
					>
						<Trash16 className="w-4 h-4" />
					</button>
				</div>
			</div>
		</div>
	);
}

export default EntryMethodsSection;
