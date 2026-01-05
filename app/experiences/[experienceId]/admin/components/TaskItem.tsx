"use client";

import { useToggleTask, useDeleteTask } from "@/hooks/useDatabase";
import toast from "react-hot-toast";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import { EntryBadge } from "@/app/components/giveaway/EntryBadge";
import { TASK_TYPES, type TaskType } from "@/lib/taskTypes";

interface TaskItemProps {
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
	isDragging?: boolean;
}

export function TaskItem({ task, onEdit, isDragging }: TaskItemProps) {
	const toggleTaskMutation = useToggleTask();
	const deleteTaskMutation = useDeleteTask();

	const taskConfig = TASK_TYPES[task.type as TaskType];

	const handleToggle = async () => {
		try {
			await toggleTaskMutation.mutateAsync(task._id);
		} catch {
			toast.error("Failed to toggle task");
		}
	};

	const handleDelete = async () => {
		if (!confirm("Are you sure you want to delete this task?")) return;

		try {
			await deleteTaskMutation.mutateAsync(task._id);
			toast.success("Task deleted");
		} catch {
			toast.error("Failed to delete task");
		}
	};

	const getConfigDisplay = () => {
		if (task.config.username) return `@${task.config.username}`;
		if (task.config.url) {
			try {
				const url = new URL(task.config.url);
				return `${url.hostname}${url.pathname.slice(0, 20)}...`;
			} catch {
				return `${task.config.url.slice(0, 30)}...`;
			}
		}
		if (task.config.secretCode) return "****";
		return "";
	};

	return (
		<div
			className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
				isDragging
					? "border-gray-500 bg-gray-50 dark:bg-gray-800 shadow-lg"
					: task.isEnabled
						? "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
						: "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 opacity-60"
			}`}
		>
			{/* Drag Handle */}
			<div className="cursor-grab text-gray-400 hover:text-gray-600">
				<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
					<title>Drag handle</title>
					<path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
				</svg>
			</div>

			{/* Task Icon */}
			<TaskIcon type={task.type} />

			{/* Task Info */}
			<div className="flex-1 min-w-0">
				<div className="flex items-center gap-2">
					<p className="font-medium text-gray-900 dark:text-white truncate">
						{task.title}
					</p>
					{task.isRequired && (
						<span className="text-xs px-1.5 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded">
							Required
						</span>
					)}
				</div>
				<p className="text-sm text-gray-500 truncate">
					{taskConfig?.label} {getConfigDisplay() && `· ${getConfigDisplay()}`}
				</p>
			</div>

			{/* Entry Badge */}
			<EntryBadge entries={task.entries} size="sm" />

			{/* Actions */}
			<div className="flex items-center gap-1">
				{/* Toggle */}
				<button
					type="button"
					onClick={handleToggle}
					className={`p-2 rounded-lg transition-colors ${
						task.isEnabled
							? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
							: "text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
					}`}
					title={task.isEnabled ? "Disable task" : "Enable task"}
				>
					{task.isEnabled ? (
						<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
							<title>Enabled</title>
							<path
								fillRule="evenodd"
								d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
								clipRule="evenodd"
							/>
						</svg>
					) : (
						<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
							<title>Disabled</title>
							<path
								fillRule="evenodd"
								d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
								clipRule="evenodd"
							/>
						</svg>
					)}
				</button>

				{/* Edit */}
				<button
					type="button"
					onClick={onEdit}
					className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
					title="Edit task"
				>
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>Edit</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
						/>
					</svg>
				</button>

				{/* Delete */}
				<button
					type="button"
					onClick={handleDelete}
					className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors"
					title="Delete task"
				>
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>Delete</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
						/>
					</svg>
				</button>
			</div>
		</div>
	);
}

export default TaskItem;
