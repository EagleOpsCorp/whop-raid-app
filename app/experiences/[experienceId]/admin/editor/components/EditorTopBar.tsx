"use client";

import { Text, Badge } from "frosted-ui";
import { useEditorContext } from "../EditorContext";
import {
	ArrowLeft16,
	Document16,
	Rocket16,
	CheckmarkCircleFilled16,
	Clock16,
} from "@frosted-ui/icons";

interface EditorTopBarProps {
	onSaveDraft: () => void;
	onPublish: () => void;
	onExit?: () => void;
	isSaving: boolean;
	status: "draft" | "active" | "ended" | "cancelled" | "new";
}

export function EditorTopBar({
	onSaveDraft,
	onPublish,
	onExit,
	isSaving,
	status,
}: EditorTopBarProps) {
	const { formState, isDirty } = useEditorContext();

	const statusConfig: Record<string, { label: string; color: "gray" | "green" | "orange" | "red"; icon: React.ReactNode; glow: string }> = {
		new: {
			label: "New Raid",
			color: "gray",
			icon: <Document16 className="w-3.5 h-3.5" />,
			glow: "shadow-gray-500/20"
		},
		draft: {
			label: "Draft",
			color: "gray",
			icon: <Document16 className="w-3.5 h-3.5" />,
			glow: "shadow-gray-500/20"
		},
		active: {
			label: "Live",
			color: "green",
			icon: <Rocket16 className="w-3.5 h-3.5" />,
			glow: "shadow-emerald-500/30"
		},
		ended: {
			label: "Completed",
			color: "orange",
			icon: <CheckmarkCircleFilled16 className="w-3.5 h-3.5" />,
			glow: "shadow-orange-500/20"
		},
		cancelled: {
			label: "Cancelled",
			color: "red",
			icon: <Clock16 className="w-3.5 h-3.5" />,
			glow: "shadow-red-500/20"
		},
	};

	const statusInfo = statusConfig[status] || statusConfig.new;

	return (
		<div className="relative">
			{/* Background with subtle gradient */}
			<div className="absolute inset-0 bg-gradient-to-r from-white/95 via-gray-50/95 to-white/95 dark:from-gray-900/95 dark:via-gray-900/90 dark:to-gray-900/95 backdrop-blur-xl" />

			{/* Bottom border with gradient */}
			<div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700/50 to-transparent" />

			<div className="relative flex items-center justify-between px-5 py-3">
				{/* Left - Exit and Status */}
				<div className="flex items-center gap-4 z-10">
					{onExit && (
						<button
							onClick={onExit}
							className="group flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-900/5 dark:hover:bg-white/5 transition-all duration-200"
						>
							<ArrowLeft16 className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200" />
							<span>Exit</span>
						</button>
					)}

					<div className="h-5 w-px bg-gray-300 dark:bg-gray-700/50" />

					{/* Status badge with glow */}
					<div className={`relative ${statusInfo.glow}`}>
						{status === "active" && (
							<div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-md animate-pulse" />
						)}
						<Badge color={statusInfo.color} className="relative flex items-center gap-1.5">
							{statusInfo.icon}
							{statusInfo.label}
						</Badge>
					</div>

					{/* Unsaved indicator */}
					{isDirty && (
						<div className="flex items-center gap-2 animate-fade-in">
							<div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
							<Text size="1" className="text-amber-400/80">
								Unsaved changes
							</Text>
						</div>
					)}
				</div>

				{/* Center - Title (absolutely positioned for true center) */}
				<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
					<div className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gray-900/5 dark:bg-white/5 border border-gray-900/10 dark:border-white/10">
						<div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400/60" />
						<Text size="2" weight="medium" className="text-gray-900 dark:text-white truncate max-w-xs">
							{formState.title || "Untitled Raid"}
						</Text>
					</div>
				</div>

				{/* Right - Actions */}
				<div className="flex items-center gap-3 z-10">
					<button
						onClick={onSaveDraft}
						disabled={isSaving || !isDirty}
						className="group relative px-4 py-2 rounded-xl bg-gray-900/5 dark:bg-white/5 border border-gray-900/10 dark:border-white/10 hover:border-gray-900/20 dark:hover:border-white/20 hover:bg-gray-900/10 dark:hover:bg-white/10 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
					>
						<Text size="2" weight="medium" className="text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
							{isSaving ? "Saving..." : "Save Draft"}
						</Text>
					</button>

					<button
						onClick={onPublish}
						disabled={isSaving || !formState.title}
						className="group relative px-4 py-2 rounded-xl overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed"
					>
						{/* Button gradient background */}
						<div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-600 transition-opacity duration-200" />
						<div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

						{/* Shine effect */}
						<div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />

						<div className="relative flex items-center gap-2">
							<Rocket16 className="w-4 h-4 text-white group-hover:rotate-12 transition-transform duration-200" />
							<Text size="2" weight="medium" className="text-white">
								{status === "active" ? "Update Raid" : "Launch"}
							</Text>
						</div>
					</button>
				</div>
			</div>
		</div>
	);
}

export default EditorTopBar;
