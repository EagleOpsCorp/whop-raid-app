"use client";

import { useEnabledTasks, useUserCompletedTaskIds } from "@/hooks/useDatabase";
import { TaskCard } from "./TaskCard";

interface TaskListProps {
	giveawayId: string;
	userId: string;
	experienceId: string;
}

export function TaskList({ giveawayId, userId, experienceId }: TaskListProps) {
	const { data: tasks, isLoading: tasksLoading } = useEnabledTasks(giveawayId);
	const { data: completedTaskIds, isLoading: completedLoading } =
		useUserCompletedTaskIds(giveawayId, userId);

	if (tasksLoading || completedLoading || !tasks || !completedTaskIds) {
		return (
			<div className="space-y-3 animate-pulse">
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl"
					/>
				))}
			</div>
		);
	}

	if (tasks.length === 0) {
		return (
			<div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
				<svg
					className="w-12 h-12 mx-auto text-gray-400 mb-3"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
					/>
				</svg>
				<p className="text-gray-500">No tasks available yet</p>
				<p className="text-sm text-gray-400 mt-1">Check back soon!</p>
			</div>
		);
	}

	const completedCount = completedTaskIds.length;
	const totalCount = tasks.length;

	return (
		<div className="space-y-4">
			{/* Progress */}
			<div className="flex items-center justify-between">
				<h3 className="font-semibold text-gray-900 dark:text-white">
					Complete Tasks to Earn Entries
				</h3>
				<span className="text-sm text-gray-500">
					{completedCount}/{totalCount} completed
				</span>
			</div>

			{/* Progress Bar */}
			<div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
				<div
					className="h-full bg-gray-900 dark:bg-white transition-all duration-500"
					style={{ width: `${(completedCount / totalCount) * 100}%` }}
				/>
			</div>

			{/* Task Cards */}
			<div className="space-y-3">
				{tasks.map((task) => (
					<TaskCard
						key={task._id}
						task={task}
						giveawayId={giveawayId}
						userId={userId}
						experienceId={experienceId}
						isCompleted={completedTaskIds.includes(task._id)}
					/>
				))}
			</div>
		</div>
	);
}

export default TaskList;
