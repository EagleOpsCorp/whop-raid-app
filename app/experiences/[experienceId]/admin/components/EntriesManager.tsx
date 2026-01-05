"use client";

import { useState } from "react";
import {
	usePendingEntries,
	useUpdateEntryStatus,
	type Entry,
} from "@/hooks/useDatabase";
import { Text, Badge } from "frosted-ui";
import toast from "react-hot-toast";
import { TASK_TYPES, type TaskType } from "@/lib/taskTypes";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import {
	CheckmarkCircleFilled20,
	CheckmarkCircle24,
	Photo20,
	Clock16,
	User16,
	XMark20,
	Checkmark20,
	ShieldCheckmark24,
} from "@frosted-ui/icons";

interface EntriesManagerProps {
	experienceId: string;
}

interface PendingEntry extends Entry {
	taskTitle?: string;
	taskType?: string;
	giveawayTitle?: string;
}

// Animated empty state component
function AllClearState() {
	return (
		<div className="relative flex flex-col items-center justify-center py-20 text-center overflow-hidden">
			{/* Background glow */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-teal-500/20 rounded-full blur-3xl animate-pulse" />
			</div>

			{/* Floating particles */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				{[...Array(6)].map((_, i) => (
					<div
						key={i}
						className="absolute w-2 h-2 rounded-full bg-emerald-400/40 animate-float-slow"
						style={{
							left: `${15 + i * 15}%`,
							top: `${20 + (i % 3) * 25}%`,
							animationDelay: `${i * 0.4}s`,
						}}
					/>
				))}
			</div>

			{/* Success icon with rings */}
			<div className="relative mb-8 animate-fade-in-scale">
				{/* Outer ring */}
				<div className="absolute inset-0 -m-4 rounded-full border-2 border-emerald-400/20 animate-ping-slow" />
				<div className="absolute inset-0 -m-8 rounded-full border border-emerald-400/10 animate-ping-slow" style={{ animationDelay: "0.5s" }} />

				{/* Main icon container */}
				<div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500/20 via-cyan-500/20 to-teal-500/20 backdrop-blur-xl border border-emerald-400/30 flex items-center justify-center shadow-lg shadow-emerald-500/20">
					<div className="absolute inset-1 rounded-full bg-gradient-to-br from-emerald-950/80 to-cyan-950/80" />
					<ShieldCheckmark24 className="relative w-12 h-12 text-emerald-400" />
				</div>
			</div>

			<Text
				size="5"
				weight="bold"
				className="relative bg-gradient-to-r from-emerald-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent mb-2 animate-fade-in-up"
			>
				All Systems Clear
			</Text>
			<Text className="relative text-gray-400 max-w-sm animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
				No pending verifications in the queue. All entries have been processed.
			</Text>

			{/* Status indicator */}
			<div className="relative mt-6 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
				<div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
				<Text size="1" className="text-emerald-400 font-medium">
					Verification Queue Empty
				</Text>
			</div>
		</div>
	);
}

// Loading state component
function LoadingState() {
	return (
		<div className="flex flex-col items-center justify-center py-20">
			<div className="relative w-16 h-16 mb-6">
				<div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
				<div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin" />
				<div className="absolute inset-2 rounded-full border-2 border-transparent border-t-violet-400 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
			</div>
			<Text className="text-gray-400 animate-pulse">Scanning verification queue...</Text>
		</div>
	);
}

// Entry card component
function EntryCard({
	entry,
	taskConfig,
	onApprove,
	onReject,
	onImageClick,
	isProcessing,
}: {
	entry: PendingEntry;
	taskConfig: (typeof TASK_TYPES)[TaskType] | null;
	onApprove: () => void;
	onReject: () => void;
	onImageClick: () => void;
	isProcessing: boolean;
}) {
	const [isHovered, setIsHovered] = useState(false);

	return (
		<div
			className="group relative bg-gradient-to-br from-gray-900/80 via-gray-900/60 to-gray-950/80 backdrop-blur-xl rounded-2xl border border-gray-700/50 overflow-hidden transition-all duration-500 hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10"
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
		>
			{/* Corner glow on hover */}
			<div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 rounded-full blur-3xl transition-opacity duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`} />

			{/* Scan line effect */}
			<div className={`absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent h-[200%] transition-transform duration-1000 ${isHovered ? "translate-y-0" : "-translate-y-full"}`} />

			<div className="relative p-5">
				<div className="flex flex-col lg:flex-row gap-5">
					{/* Proof Image Section */}
					{entry.proofUrl ? (
						<button
							type="button"
							className="relative w-full lg:w-56 h-56 rounded-xl overflow-hidden flex-shrink-0 group/image cursor-zoom-in"
							onClick={onImageClick}
						>
							{/* Image glow */}
							<div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 z-10" />

							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={entry.proofUrl}
								alt="Proof screenshot"
								className="w-full h-full object-cover transition-transform duration-500 group-hover/image:scale-105"
							/>

							{/* Zoom indicator */}
							<div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 z-20">
								<div className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/20">
									<Text size="1" className="text-white font-medium">Click to expand</Text>
								</div>
							</div>

							{/* Corner accent */}
							<div className="absolute top-2 right-2 z-20">
								<Badge color="gray" className="backdrop-blur-sm bg-black/40">
									<Photo20 className="w-3 h-3 mr-1" />
									Proof
								</Badge>
							</div>
						</button>
					) : (
						<div className="relative w-full lg:w-56 h-56 rounded-xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 flex items-center justify-center flex-shrink-0">
							<div className="text-center">
								<div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-800/80 border border-gray-700/50 flex items-center justify-center">
									<Photo20 className="w-7 h-7 text-gray-500" />
								</div>
								<Text size="2" className="text-gray-500">No proof submitted</Text>
							</div>
						</div>
					)}

					{/* Entry Details */}
					<div className="flex-1 flex flex-col min-w-0">
						{/* Header row */}
						<div className="flex justify-between items-start gap-4 mb-4">
							<div className="flex items-center gap-3 min-w-0">
								{entry.taskType && (
									<div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 flex items-center justify-center">
										<TaskIcon type={entry.taskType} />
									</div>
								)}
								<div className="min-w-0">
									<Text size="3" weight="bold" className="text-white truncate block">
										{entry.taskTitle || "Unknown Task"}
									</Text>
									<Text size="2" className="text-gray-400 truncate block">
										{entry.giveawayTitle || "Unknown Giveaway"}
									</Text>
								</div>
							</div>

							{/* Timestamp */}
							<div className="flex-shrink-0 text-right">
								<div className="flex items-center gap-1.5 text-gray-500">
									<Clock16 className="w-3.5 h-3.5" />
									<Text size="1">{new Date(entry.completedAt).toLocaleDateString()}</Text>
								</div>
								<Text size="1" className="text-gray-600">
									{new Date(entry.completedAt).toLocaleTimeString()}
								</Text>
							</div>
						</div>

						{/* Task type badge */}
						{taskConfig && (
							<div className="flex flex-wrap items-center gap-2 mb-4">
								<Badge
									color={
										taskConfig.platform === "twitter"
											? "gray"
											: taskConfig.platform === "instagram"
												? "pink"
												: taskConfig.platform === "tiktok"
													? "gray"
													: "blue"
									}
									className="font-medium"
								>
									{taskConfig.label}
								</Badge>
								<Text size="1" className="text-gray-500">
									Verification: {taskConfig.verificationMethod}
								</Text>
							</div>
						)}

						{/* User ID section */}
						<div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-800/50 border border-gray-700/30 mb-4">
							<User16 className="w-4 h-4 text-gray-500 flex-shrink-0" />
							<Text size="1" className="text-gray-500">User:</Text>
							<Text size="1" className="font-mono text-cyan-400 truncate">
								{entry.userId}
							</Text>
						</div>

						{/* Action buttons */}
						<div className="flex gap-3 mt-auto">
							<button
								type="button"
								onClick={onApprove}
								disabled={isProcessing}
								className="group/btn flex-1 relative px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 border border-emerald-500/30 hover:border-emerald-400/50 hover:from-emerald-600/30 hover:to-cyan-600/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
							>
								{/* Button glow */}
								<div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />

								<div className="relative flex items-center justify-center gap-2">
									<CheckmarkCircleFilled20 className="w-5 h-5 text-emerald-400 group-hover/btn:scale-110 transition-transform duration-200" />
									<Text size="2" weight="medium" className="text-emerald-300">
										Approve
									</Text>
								</div>
							</button>

							<button
								type="button"
								onClick={onReject}
								disabled={isProcessing}
								className="group/btn flex-1 relative px-4 py-3 rounded-xl bg-gradient-to-r from-red-600/20 to-rose-600/20 border border-red-500/30 hover:border-red-400/50 hover:from-red-600/30 hover:to-rose-600/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
							>
								{/* Button glow */}
								<div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/10 to-red-500/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />

								<div className="relative flex items-center justify-center gap-2">
									<XMark20 className="w-5 h-5 text-red-400 group-hover/btn:scale-110 transition-transform duration-200" />
									<Text size="2" weight="medium" className="text-red-300">
										Reject
									</Text>
								</div>
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export function EntriesManager({ experienceId }: EntriesManagerProps) {
	const { data: pendingEntries, isFetching } = usePendingEntries(experienceId);
	const updateStatusMutation = useUpdateEntryStatus();
	const [expandedImage, setExpandedImage] = useState<string | null>(null);

	const handleStatusUpdate = async (
		entryId: string,
		status: "approved" | "rejected",
	) => {
		try {
			await updateStatusMutation.mutateAsync({
				id: entryId,
				status,
			});
			toast.success(`Entry ${status}`, {
				icon: status === "approved" ? "✓" : "✕",
				style: {
					background: status === "approved" ? "#065f46" : "#7f1d1d",
					color: "#fff",
					borderRadius: "12px",
				},
			});
		} catch {
			toast.error("Failed to update status");
		}
	};

	const handleApproveAll = async () => {
		if (!pendingEntries || pendingEntries.length === 0) return;
		const confirmed = window.confirm(
			`Are you sure you want to approve all ${pendingEntries.length} pending entries?`,
		);
		if (!confirmed) return;

		let successCount = 0;
		for (const entry of pendingEntries) {
			try {
				await updateStatusMutation.mutateAsync({
					id: entry._id,
					status: "approved",
				});
				successCount++;
			} catch {
				// Continue with others
			}
		}
		toast.success(`Approved ${successCount} entries`, {
			icon: "✓",
			style: {
				background: "#065f46",
				color: "#fff",
				borderRadius: "12px",
			},
		});
	};

	if (isFetching && !pendingEntries) {
		return <LoadingState />;
	}

	if (!pendingEntries || pendingEntries.length === 0) {
		return <AllClearState />;
	}

	return (
		<div className="space-y-6 animate-fade-in">
			{/* Header Section */}
			<div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/90 via-gray-900/70 to-gray-950/90 backdrop-blur-xl border border-gray-700/50 p-6">
				{/* Background effects */}
				<div className="absolute inset-0 overflow-hidden">
					<div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-full blur-3xl" />
					<div className="absolute -bottom-24 -left-24 w-64 h-64 bg-gradient-to-br from-cyan-500/10 to-violet-500/10 rounded-full blur-3xl" />
				</div>

				{/* Grid pattern */}
				<div
					className="absolute inset-0 opacity-[0.03]"
					style={{
						backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
						backgroundSize: "32px 32px",
					}}
				/>

				<div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
					<div className="flex items-center gap-4">
						{/* Icon */}
						<div className="relative">
							<div className="absolute inset-0 bg-amber-500/20 rounded-xl blur-xl animate-pulse" />
							<div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
								<CheckmarkCircle24 className="w-7 h-7 text-amber-400" />
							</div>
						</div>

						<div>
							<Text size="5" weight="bold" className="text-white mb-1 block">
								Verification Queue
							</Text>
							<div className="flex items-center gap-2">
								<div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
								<Text size="2" className="text-gray-400">
									{pendingEntries.length}{" "}
									{pendingEntries.length === 1 ? "entry" : "entries"} awaiting review
								</Text>
							</div>
						</div>
					</div>

					{/* Bulk approve button */}
					{pendingEntries.length > 1 && (
						<button
							type="button"
							onClick={handleApproveAll}
							className="group relative px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-cyan-600/20 border border-emerald-500/30 hover:border-emerald-400/50 hover:from-emerald-600/30 hover:to-cyan-600/30 transition-all duration-300 overflow-hidden"
						>
							<div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
							<div className="relative flex items-center gap-2">
								<Checkmark20 className="w-5 h-5 text-emerald-400" />
								<Text size="2" weight="medium" className="text-emerald-300">
									Approve All ({pendingEntries.length})
								</Text>
							</div>
						</button>
					)}
				</div>
			</div>

			{/* Entries Grid */}
			<div className="grid gap-4">
				{(pendingEntries as PendingEntry[]).map((entry, index) => {
					const taskConfig = entry.taskType
						? TASK_TYPES[entry.taskType as TaskType]
						: null;

					return (
						<div
							key={entry._id}
							className="animate-fade-in-up"
							style={{ animationDelay: `${index * 0.05}s` }}
						>
							<EntryCard
								entry={entry}
								taskConfig={taskConfig}
								onApprove={() => handleStatusUpdate(entry._id, "approved")}
								onReject={() => handleStatusUpdate(entry._id, "rejected")}
								onImageClick={() => setExpandedImage(entry.proofUrl || null)}
								isProcessing={updateStatusMutation.isPending}
							/>
						</div>
					);
				})}
			</div>

			{/* Expanded Image Modal */}
			{expandedImage && (
				<div
					className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
					onClick={() => setExpandedImage(null)}
					onKeyDown={(e) => e.key === "Escape" && setExpandedImage(null)}
				>
					{/* Background glow */}
					<div className="absolute inset-0 overflow-hidden pointer-events-none">
						<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-cyan-500/10 to-violet-500/10 rounded-full blur-3xl" />
					</div>

					<div className="relative max-w-5xl max-h-[90vh] animate-fade-in-scale">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={expandedImage}
							alt="Expanded proof"
							className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl shadow-black/50"
						/>

						{/* Close button */}
						<button
							type="button"
							onClick={() => setExpandedImage(null)}
							className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-gray-900/90 border border-gray-700/50 hover:border-red-500/50 hover:bg-red-900/50 flex items-center justify-center transition-all duration-200 group"
						>
							<XMark20 className="w-5 h-5 text-gray-400 group-hover:text-red-400 transition-colors" />
						</button>
					</div>
				</div>
			)}
		</div>
	);
}

export default EntriesManager;
