"use client";

import { useState } from "react";
import { useCreateTask, useUpdateTask } from "@/hooks/useDatabase";
import { Button } from "frosted-ui";
import toast from "react-hot-toast";
import {
	TASK_TYPES,
	type TaskType,
	getTaskTypesByPlatform,
} from "@/lib/taskTypes";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";

interface TaskFormProps {
	giveawayId: string;
	experienceId: string;
	existingTask?: {
		_id: string;
		title: string;
		description?: string;
		type: string;
		config: {
			url?: string;
			username?: string;
			secretCode?: string;
			manualVerification?: boolean;
		};
		entries: number;
		isRequired: boolean;
	};
	onSuccess: () => void;
	onCancel: () => void;
}

export function TaskForm({
	giveawayId,
	experienceId,
	existingTask,
	onSuccess,
	onCancel,
}: TaskFormProps) {
	const createTaskMutation = useCreateTask();
	const updateTaskMutation = useUpdateTask();

	const [taskType, setTaskType] = useState<TaskType>(
		(existingTask?.type as TaskType) ?? "twitter_follow",
	);
	const [title, setTitle] = useState(
		existingTask?.title ?? TASK_TYPES.twitter_follow.label,
	);
	const [description] = useState(existingTask?.description ?? "");
	const [configValue, setConfigValue] = useState(() => {
		if (existingTask?.config) {
			return (
				existingTask.config.url ||
				existingTask.config.username ||
				existingTask.config.secretCode ||
				""
			);
		}
		return "";
	});
	const [manualVerification, setManualVerification] = useState(
		existingTask?.config.manualVerification ?? false,
	);
	const [entries, setEntries] = useState(
		existingTask?.entries ?? TASK_TYPES.twitter_follow.defaultEntries,
	);
	const [isRequired, setIsRequired] = useState(
		existingTask?.isRequired ?? false,
	);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const taskConfig = TASK_TYPES[taskType];
	const tasksByPlatform = getTaskTypesByPlatform();

	const handleTypeChange = (newType: TaskType) => {
		setTaskType(newType);
		setTitle(TASK_TYPES[newType].label);
		setEntries(TASK_TYPES[newType].defaultEntries);
		setConfigValue("");
	};

	const buildConfig = () => {
		const config: {
			url?: string;
			username?: string;
			secretCode?: string;
			manualVerification?: boolean;
		} = {};
		const field = taskConfig.configFields[0];

		if (field === "url") {
			config.url = configValue;
		} else if (field === "username") {
			config.username = configValue;
		} else if (field === "secretCode") {
			config.secretCode = configValue;
		}

		if (manualVerification) {
			config.manualVerification = true;
		}

		return config;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		try {
			const config = buildConfig();

			if (existingTask) {
				await updateTaskMutation.mutateAsync({
					id: existingTask._id,
					title,
					description: description || undefined,
					type: taskType,
					config,
					entries,
					isRequired,
				});
				toast.success("Task updated!");
			} else {
				await createTaskMutation.mutateAsync({
					giveawayId,
					experienceId,
					title,
					description: description || undefined,
					type: taskType,
					config,
					entries,
					isRequired,
				});
				toast.success("Task added!");
			}
			onSuccess();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to save task",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
			<div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
				<div className="p-6">
					<h2 className="text-xl font-bold mb-4">
						{existingTask ? "Edit Task" : "Add Task"}
					</h2>

					<form onSubmit={handleSubmit} className="space-y-4">
						{/* Task Type Selector */}
						<div>
							<label className="block text-sm font-medium mb-2">
								Task Type
							</label>
							<div className="space-y-3">
								{Object.entries(tasksByPlatform).map(
									([platform, types]) =>
										types.length > 0 && (
											<div key={platform}>
												<p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
													{platform === "twitter"
														? "X (Twitter)"
														: platform.charAt(0).toUpperCase() +
															platform.slice(1)}
												</p>
												<div className="flex flex-wrap gap-2">
													{types.map((type) => (
														<button
															key={type}
															type="button"
															onClick={() => handleTypeChange(type)}
															className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
																taskType === type
																	? "border-gray-500 bg-gray-50 dark:bg-gray-800"
																	: "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
															}`}
														>
															<TaskIcon type={type} className="w-6 h-6" />
															<span className="text-sm">
																{TASK_TYPES[type].label}
															</span>
														</button>
													))}
												</div>
											</div>
										),
								)}
							</div>
						</div>

						{/* Title */}
						<div>
							<label className="block text-sm font-medium mb-1">
								Title (shown to users) *
							</label>
							<input
								type="text"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								placeholder={taskConfig.label}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
								required
							/>
						</div>

						{/* Config Field */}
						{taskConfig.configFields.length > 0 && (
							<div>
								<label className="block text-sm font-medium mb-1">
									{taskConfig.configFields[0] === "url" && "URL *"}
									{taskConfig.configFields[0] === "username" && "Username *"}
									{taskConfig.configFields[0] === "secretCode" &&
										"Secret Code *"}
								</label>
								<input
									type={
										taskConfig.configFields[0] === "secretCode"
											? "text"
											: "text"
									}
									value={configValue}
									onChange={(e) => setConfigValue(e.target.value)}
									placeholder={taskConfig.placeholder}
									className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
									required
								/>
								{taskConfig.configFields[0] === "secretCode" && (
									<p className="text-xs text-gray-500 mt-1">
										Users will need to enter this exact code (case insensitive)
									</p>
								)}
							</div>
						)}

						{/* Entries */}
						<div>
							<label className="block text-sm font-medium mb-1">
								Entries Earned
							</label>
							<input
								type="number"
								min={1}
								max={100}
								value={entries}
								onChange={(e) => setEntries(Number(e.target.value))}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
							<p className="text-xs text-gray-500 mt-1">
								More entries = higher chance of winning
							</p>
						</div>

						{/* Required Toggle */}
						<div className="flex items-center gap-2">
							<input
								type="checkbox"
								id="isRequired"
								checked={isRequired}
								onChange={(e) => setIsRequired(e.target.checked)}
								className="w-4 h-4 rounded border-gray-300"
							/>
							<label htmlFor="isRequired" className="text-sm">
								Required task (must complete to enter giveaway)
							</label>
						</div>

						{/* Manual Verification Toggle */}
						{taskConfig.verificationMethod === "honor" && (
							<div className="flex items-center gap-2">
								<input
									type="checkbox"
									id="manualVerification"
									checked={manualVerification}
									onChange={(e) => setManualVerification(e.target.checked)}
									className="w-4 h-4 rounded border-gray-300"
								/>
								<label htmlFor="manualVerification" className="text-sm">
									Require Photo Proof (Manual Verification)
								</label>
							</div>
						)}

						<div className="flex gap-3 pt-4">
							<Button
								type="button"
								variant="soft"
								color="gray"
								onClick={onCancel}
								className="flex-1"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant="solid"
								color="blue"
								disabled={isSubmitting || !title || !configValue}
								className="flex-1"
							>
								{isSubmitting
									? "Saving..."
									: existingTask
										? "Save Changes"
										: "Add Task"}
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}

export default TaskForm;
