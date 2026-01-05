"use client";

import { useState } from "react";
import { Text, Checkbox } from "frosted-ui";
import { useCreateTask, useUpdateTask } from "@/hooks/useDatabase";
import {
	TASK_TYPES,
	type TaskType,
	getTaskTypesByPlatform,
	type Platform,
} from "@/lib/taskTypes";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import { useEditorContext, type DraftTask } from "../../EditorContext";
import toast from "react-hot-toast";
import {
	XMark20,
	MagnifyingGlass20,
	ArrowLeft16,
	Plus16,
	CheckmarkCircleFilled16,
} from "@frosted-ui/icons";

interface DbTask {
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
}

interface TaskPickerModalProps {
	giveawayId: string | null;
	experienceId: string;
	onClose: () => void;
	initialTask?: DbTask | DraftTask;
}

const platformOrder: Platform[] = [
	"twitter",
	"instagram",
	"tiktok",
	"spotify",
	"app",
	"web",
	"custom",
];

const platformLabels: Record<Platform, string> = {
	twitter: "X (Twitter)",
	instagram: "Instagram",
	tiktok: "TikTok",
	web: "Web",
	app: "App",
	spotify: "Spotify",
	custom: "Custom",
};

const platformColors: Record<Platform, string> = {
	twitter: "from-gray-600/20 to-gray-700/20 border-gray-500/30",
	instagram: "from-pink-600/20 to-purple-600/20 border-pink-500/30",
	tiktok: "from-gray-600/20 to-gray-800/20 border-gray-500/30",
	web: "from-blue-600/20 to-cyan-600/20 border-blue-500/30",
	app: "from-violet-600/20 to-purple-600/20 border-violet-500/30",
	spotify: "from-green-600/20 to-emerald-600/20 border-green-500/30",
	custom: "from-amber-600/20 to-orange-600/20 border-amber-500/30",
};

export function TaskPickerModal({
	giveawayId,
	experienceId,
	onClose,
	initialTask,
}: TaskPickerModalProps) {
	const { addDraftTask, updateDraftTask } = useEditorContext();
	const [search, setSearch] = useState("");

	const [selectedType, setSelectedType] = useState<TaskType | null>(
		initialTask ? (initialTask.type as TaskType) : null,
	);

	const [configValue, setConfigValue] = useState(() => {
		if (!initialTask) return "";
		const config = initialTask.config;
		return config.url || config.username || config.secretCode || "";
	});

	const [title, setTitle] = useState(initialTask?.title || "");
	const [entries, setEntries] = useState(initialTask?.entries || 1);
	const [isRequired, setIsRequired] = useState(
		initialTask?.isRequired || false,
	);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const createTaskMutation = useCreateTask();
	const updateTaskMutation = useUpdateTask();
	const tasksByPlatform = getTaskTypesByPlatform();

	const handleSelectType = (type: TaskType) => {
		setSelectedType(type);
		setTitle(TASK_TYPES[type].label);
		setEntries(TASK_TYPES[type].defaultEntries);
		setConfigValue("");
	};

	const handleSubmit = async () => {
		if (!selectedType) return;

		setIsSubmitting(true);
		try {
			const taskConfig = TASK_TYPES[selectedType];
			const config: { url?: string; username?: string; secretCode?: string } =
				{};
			const field = taskConfig.configFields[0];

			if (field === "url") config.url = configValue;
			else if (field === "username") config.username = configValue;
			else if (field === "secretCode") config.secretCode = configValue;

			if (initialTask) {
				if ("id" in initialTask && initialTask.id.startsWith("draft_")) {
					updateDraftTask(initialTask.id, {
						title,
						type: selectedType,
						config,
						entries,
						isRequired,
					});
				} else {
					const taskId =
						"_id" in initialTask
							? initialTask._id
							: (initialTask as DraftTask).id;
					await updateTaskMutation.mutateAsync({
						id: taskId,
						title,
						type: selectedType,
						config,
						entries,
						isRequired,
					});
				}
				toast.success("Entry method updated!");
			} else {
				if (giveawayId) {
					await createTaskMutation.mutateAsync({
						giveawayId,
						experienceId,
						title,
						type: selectedType,
						config,
						entries,
						isRequired,
					});
				} else {
					addDraftTask({
						title,
						type: selectedType,
						config,
						entries,
						isRequired,
					});
				}
				toast.success("Entry method added!");
			}
			onClose();
		} catch {
			toast.error(
				initialTask
					? "Failed to update entry method"
					: "Failed to add entry method",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	const filteredPlatforms = platformOrder.filter((platform) => {
		const types = tasksByPlatform[platform];
		if (!types.length) return false;
		if (!search) return true;
		return types.some((type) =>
			TASK_TYPES[type].label.toLowerCase().includes(search.toLowerCase()),
		);
	});

	const selectedConfig = selectedType ? TASK_TYPES[selectedType] : null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
				onClick={onClose}
			/>

			{/* Modal */}
			<div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-2xl shadow-black/20 dark:shadow-black/50 animate-fade-in-scale">
				{/* Background effects */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-full blur-3xl" />
					<div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl" />
				</div>

				{/* Header */}
				<div className="relative flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700/50">
					<Text size="4" weight="bold" className="text-gray-900 dark:text-white">
						{selectedType
							? initialTask
								? "Edit Entry Method"
								: "Configure Entry Method"
							: "Add Entry Method"}
					</Text>
					<button
						onClick={onClose}
						className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-900/10 dark:hover:bg-white/10 transition-colors"
					>
						<XMark20 className="w-5 h-5" />
					</button>
				</div>

				{/* Content */}
				{!selectedType ? (
					<>
						{/* Search */}
						<div className="relative px-6 py-4 border-b border-gray-200 dark:border-gray-700/50">
							<div className="relative">
								<MagnifyingGlass20 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
								<input
									type="text"
									value={search}
									onChange={(e) => setSearch(e.target.value)}
									placeholder="Search entry methods..."
									className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
								/>
							</div>
						</div>

						{/* Task Types */}
						<div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
							{filteredPlatforms.map((platform) => {
								const types = tasksByPlatform[platform].filter(
									(type) =>
										!search ||
										TASK_TYPES[type].label
											.toLowerCase()
											.includes(search.toLowerCase()),
								);

								return (
									<div key={platform} className="animate-fade-in">
										<Text size="1" weight="medium" className="text-gray-500 uppercase tracking-wider mb-3 block">
											{platformLabels[platform]}
										</Text>
										<div className="grid grid-cols-2 gap-2">
											{types.map((type, index) => (
												<button
													key={type}
													onClick={() => handleSelectType(type)}
													className={`group flex items-center gap-3 p-3.5 text-left rounded-xl bg-gradient-to-br ${platformColors[platform]} border hover:scale-[1.02] hover:shadow-lg transition-all duration-200 animate-fade-in-up`}
													style={{ animationDelay: `${index * 0.03}s` }}
												>
													<div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/50 flex items-center justify-center group-hover:border-gray-300 dark:group-hover:border-gray-600/50 transition-colors">
														<TaskIcon type={type} className="w-5 h-5" />
													</div>
													<div className="flex-1 min-w-0">
														<Text size="2" weight="medium" className="text-gray-900 dark:text-white truncate block">
															{TASK_TYPES[type].label}
														</Text>
														<Text size="1" className="text-gray-500 dark:text-gray-400">
															+{TASK_TYPES[type].defaultEntries} entries
														</Text>
													</div>
												</button>
											))}
										</div>
									</div>
								);
							})}
						</div>
					</>
				) : (
					<div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
						{/* Back Button (Only if creating new) */}
						{!initialTask && (
							<button
								onClick={() => setSelectedType(null)}
								className="group flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
							>
								<ArrowLeft16 className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
								Back to list
							</button>
						)}

						{/* Selected Task Preview */}
						<div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20">
							<div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/50 flex items-center justify-center">
								<TaskIcon type={selectedType} className="w-7 h-7" />
							</div>
							<div>
								<Text size="3" weight="bold" className="text-gray-900 dark:text-white block">
									{selectedConfig?.label}
								</Text>
								<Text size="2" className="text-gray-500 dark:text-gray-400">
									{selectedConfig?.description}
								</Text>
							</div>
						</div>

						{/* Title */}
						<div className="group">
							<label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
								Task Title
							</label>
							<input
								type="text"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								className="w-full px-4 py-3 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
							/>
						</div>

						{/* Config Field */}
						{selectedConfig && selectedConfig.configFields.length > 0 && (
							<div className="group">
								<label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
									{selectedConfig.configFields[0] === "url" && "URL"}
									{selectedConfig.configFields[0] === "username" && "Username"}
									{selectedConfig.configFields[0] === "secretCode" &&
										"Secret Code"}
								</label>
								<input
									type="text"
									value={configValue}
									onChange={(e) => setConfigValue(e.target.value)}
									placeholder={selectedConfig.placeholder}
									className="w-full px-4 py-3 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
								/>
							</div>
						)}

						{/* Entries */}
						<div className="group">
							<label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
								Entries Earned
							</label>
							<input
								type="number"
								min={1}
								max={100}
								value={entries}
								onChange={(e) => setEntries(Number(e.target.value))}
								className="w-full px-4 py-3 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
							/>
						</div>

						{/* Required Toggle */}
						<div className="flex items-center gap-3 p-4 rounded-xl bg-gray-100/50 dark:bg-gray-800/30 border border-gray-200/50 dark:border-gray-700/30">
							<Checkbox
								id="required-checkbox"
								checked={isRequired}
								onCheckedChange={(checked) => setIsRequired(checked === true)}
							/>
							<label
								htmlFor="required-checkbox"
								className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none flex-1"
							>
								Required to enter
								<Text size="1" className="text-gray-500 block mt-0.5">
									Participants must complete this task to participate
								</Text>
							</label>
						</div>
					</div>
				)}

				{/* Footer */}
				{(selectedType || initialTask) && (
					<div className="relative px-6 py-4 border-t border-gray-200 dark:border-gray-700/50 flex justify-end gap-3">
						<button
							onClick={onClose}
							className="px-4 py-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-900/10 dark:hover:bg-white/10 rounded-xl transition-colors"
						>
							Cancel
						</button>
						<button
							onClick={handleSubmit}
							disabled={
								isSubmitting ||
								!title ||
								(selectedConfig?.configFields.length ? !configValue : false)
							}
							className="group relative flex items-center gap-2 px-5 py-2.5 rounded-xl overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{/* Background */}
							<div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-purple-600 group-hover:from-violet-500 group-hover:to-purple-500 transition-colors" />

							{/* Shine effect */}
							<div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />

							<div className="relative flex items-center gap-2">
								{isSubmitting ? (
									<div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
								) : initialTask ? (
									<CheckmarkCircleFilled16 className="w-4 h-4 text-white" />
								) : (
									<Plus16 className="w-4 h-4 text-white" />
								)}
								<Text size="2" weight="medium" className="text-white">
									{isSubmitting
										? "Saving..."
										: initialTask
											? "Save Changes"
											: "Add Entry Method"}
								</Text>
							</div>
						</button>
					</div>
				)}
			</div>
		</div>
	);
}

export default TaskPickerModal;
