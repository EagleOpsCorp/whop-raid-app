"use client";

import { useState } from "react";
import { Button } from "frosted-ui";
import { TASK_TYPES, type TaskType } from "@/lib/taskTypes";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import { EntryBadge } from "@/app/components/giveaway/EntryBadge";
import { CompletionModal } from "./CompletionModal";

interface TaskCardProps {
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
		isRequired: boolean;
	};
	giveawayId: string;
	userId: string;
	experienceId: string;
	isCompleted: boolean;
}

export function TaskCard({
	task,
	giveawayId,
	userId,
	experienceId,
	isCompleted,
}: TaskCardProps) {
	const [showModal, setShowModal] = useState(false);
	const taskConfig = TASK_TYPES[task.type as TaskType];

	return (
		<>
			<div
				className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
					isCompleted
						? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20"
						: "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-blue-300 dark:hover:border-blue-700"
				}`}
			>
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
					<p className="text-sm text-gray-500 dark:text-gray-400">
						{taskConfig?.description}
					</p>
				</div>

				{/* Entry Badge & Action */}
				<div className="flex items-center gap-3">
					<EntryBadge
						entries={task.entries}
						variant={isCompleted ? "success" : "default"}
					/>

					{isCompleted ? (
						<div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
							<svg
								className="w-6 h-6 text-green-600 dark:text-green-400"
								fill="currentColor"
								viewBox="0 0 20 20"
							>
								<path
									fillRule="evenodd"
									d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
					) : (
						<Button
							variant="solid"
							color="blue"
							size="2"
							onClick={() => setShowModal(true)}
						>
							Complete
						</Button>
					)}
				</div>
			</div>

			<CompletionModal
				open={showModal}
				onClose={() => setShowModal(false)}
				task={task}
				giveawayId={giveawayId}
				userId={userId}
				experienceId={experienceId}
			/>
		</>
	);
}

export default TaskCard;
