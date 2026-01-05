"use client";

import { useState } from "react";
import {
	useCurrentGiveaway,
	useUpdateGiveaway,
	useDeleteGiveaway,
} from "@/hooks/useDatabase";
import { Button, Text, Badge } from "frosted-ui";
import toast from "react-hot-toast";
import { GiveawayStats } from "./GiveawayStats";
import { GiveawayForm } from "./GiveawayForm";
import { TaskManager } from "./TaskManager";
import { ParticipantsList } from "./ParticipantsList";
import { WinnerSelector } from "./WinnerSelector";
import { LottieUrlPlayer } from "@/app/components/LottieUrlPlayer";
import {
	Rocket20,
	Pencil16,
	Trash16,
	Play16,
	Pause16,
	Trophy20,
	Checklist20,
	User20,
	Gift20,
	ArrowRight16,
	XMark16,
} from "@frosted-ui/icons";

interface GiveawayManagerProps {
	experienceId: string;
	companyId: string;
	userId: string;
	onLaunchEditor: () => void;
}

type Tab = "tasks" | "participants" | "winner";

export function GiveawayManager({
	experienceId,
	companyId,
	userId,
	onLaunchEditor,
}: GiveawayManagerProps) {
	const giveawayQuery = useCurrentGiveaway(experienceId);
	const giveaway = giveawayQuery.data;
	const isLoading = giveawayQuery.isFetching && !giveaway;
	const updateGiveawayMutation = useUpdateGiveaway();
	const deleteGiveawayMutation = useDeleteGiveaway();

	const [showGiveawayForm, setShowGiveawayForm] = useState(false);
	const [isEditingGiveaway, setIsEditingGiveaway] = useState(false);
	const [activeTab, setActiveTab] = useState<Tab>("tasks");
	const [isActionLoading, setIsActionLoading] = useState(false);

	const handleActivate = async () => {
		if (!giveaway) return;
		setIsActionLoading(true);
		try {
			await updateGiveawayMutation.mutateAsync({
				id: giveaway._id,
				status: "active",
			});
			toast.success("Giveaway is now live!");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to activate",
			);
		} finally {
			setIsActionLoading(false);
		}
	};

	const handleEnd = async () => {
		if (!giveaway) return;
		if (!confirm("Are you sure you want to end this giveaway?")) return;

		setIsActionLoading(true);
		try {
			await updateGiveawayMutation.mutateAsync({
				id: giveaway._id,
				status: "ended",
			});
			toast.success("Giveaway ended. You can now select a winner.");
			setActiveTab("winner");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to end");
		} finally {
			setIsActionLoading(false);
		}
	};

	const handleCancel = async () => {
		if (!giveaway) return;
		if (
			!confirm(
				"Are you sure you want to cancel this giveaway? This cannot be undone.",
			)
		)
			return;

		setIsActionLoading(true);
		try {
			await updateGiveawayMutation.mutateAsync({
				id: giveaway._id,
				status: "cancelled",
			});
			toast.success("Giveaway cancelled");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to cancel");
		} finally {
			setIsActionLoading(false);
		}
	};

	const handleDelete = async () => {
		if (!giveaway) return;
		if (!confirm("Are you sure you want to delete this draft giveaway?"))
			return;

		setIsActionLoading(true);
		try {
			await deleteGiveawayMutation.mutateAsync(giveaway._id);
			toast.success("Draft deleted");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Failed to delete");
		} finally {
			setIsActionLoading(false);
		}
	};

	// Loading state
	if (isLoading) {
		return (
			<div className="space-y-6 animate-fade-in">
				{/* Skeleton header */}
				<div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800/50 dark:to-slate-900/50 border border-white/50 dark:border-gray-700/50 p-6">
					<div className="flex gap-6">
						<div className="w-32 h-32 rounded-xl bg-gray-200 dark:bg-gray-700 animate-pulse" />
						<div className="flex-1 space-y-3">
							<div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
							<div className="h-4 w-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
							<div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
						</div>
					</div>
				</div>
				{/* Skeleton tabs */}
				<div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
				{/* Skeleton content */}
				<div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />
			</div>
		);
	}

	// No giveaway state - show create button with Command Center style
	if (!giveaway) {
		return (
			<div className="relative overflow-hidden rounded-2xl animate-fade-in">
				{/* Background */}
				<div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-cyan-50/20 to-blue-50 dark:from-slate-900 dark:via-cyan-950/20 dark:to-blue-950/30" />
				<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:20px_20px]" />

				{/* Content */}
				<div className="relative flex flex-col items-center justify-center py-16 px-6 text-center">
					<div className="relative mb-6">
						<div className="absolute inset-0 w-24 h-24 -m-4 bg-cyan-500/10 rounded-full blur-xl" />
						<div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-xl shadow-cyan-500/20">
							<Gift20 className="text-white" />
						</div>
					</div>

					<h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
						Create Your First Raid
					</h2>
					<Text size="2" className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
						Set up tasks for users to complete, earn entries, and join your participant list.
					</Text>

					<Button
						variant="solid"
						color="cyan"
						size="3"
						onClick={onLaunchEditor}
						className="shadow-lg shadow-cyan-500/20 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 hover:scale-[1.02]"
					>
						<Rocket20 className="mr-2" />
						Create Raid
						<ArrowRight16 className="ml-2" />
					</Button>
				</div>

				{showGiveawayForm && (
					<GiveawayForm
						experienceId={experienceId}
						companyId={companyId}
						userId={userId}
						onSuccess={() => setShowGiveawayForm(false)}
						onCancel={() => setShowGiveawayForm(false)}
					/>
				)}
			</div>
		);
	}

	const isEditable =
		giveaway.status === "draft" || giveaway.status === "active";
	const showWinnerTab = giveaway.status === "ended";

	return (
		<div className="space-y-6 animate-fade-in">
			{/* Giveaway Header Card */}
			<div className="relative overflow-hidden rounded-2xl">
				{/* Background layers */}
				<div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900/80 dark:via-slate-800/50 dark:to-slate-900/80" />
				<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.015)_1px,transparent_1px)] bg-[size:16px_16px]" />

				{/* Accent glow based on status */}
				<div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl transition-colors duration-500 ${
					giveaway.status === "active" ? "bg-green-500/20" :
					giveaway.status === "ended" ? "bg-amber-500/20" :
					giveaway.status === "cancelled" ? "bg-red-500/20" :
					"bg-cyan-500/20"
				}`} />

				<div className="absolute inset-0 rounded-2xl border border-white/60 dark:border-gray-700/50" />

				<div className="relative p-6">
					<div className="flex flex-col md:flex-row gap-6">
						{/* Image / Lottie Animation */}
						{giveaway.imageUrl ? (
							<div className="relative group">
								<div className="absolute -inset-1 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
								{giveaway.imageUrl.endsWith('.json') ? (
									<LottieUrlPlayer
										src={giveaway.imageUrl}
										className="relative w-full md:w-40 h-40 rounded-xl border border-white/50 dark:border-gray-700/50 bg-gradient-to-br from-gray-900 to-gray-800 transition-transform duration-300 group-hover:scale-[1.02]"
									/>
								) : (
									/* eslint-disable-next-line @next/next/no-img-element */
									<img
										src={giveaway.imageUrl}
										alt={giveaway.title}
										className="relative w-full md:w-40 h-40 object-cover rounded-xl border border-white/50 dark:border-gray-700/50 transition-transform duration-300 group-hover:scale-[1.02]"
									/>
								)}
							</div>
						) : (
							<div className="w-full md:w-40 h-40 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 flex items-center justify-center">
								<Gift20 className="w-10 h-10 text-cyan-500/50" />
							</div>
						)}

						{/* Details */}
						<div className="flex-1 min-w-0">
							<div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
								<div className="min-w-0">
									<div className="flex items-center gap-3 mb-2">
										<h1 className="text-2xl font-bold text-gray-900 dark:text-white truncate">
											{giveaway.title}
										</h1>
										<StatusBadge status={giveaway.status} />
									</div>
									{giveaway.description && (
										<p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
											{giveaway.description}
										</p>
									)}
									<div className="flex items-center gap-2 text-sm">
										<Trophy20 className="w-4 h-4 text-amber-500" />
										<span className="text-gray-500 dark:text-gray-400">Prize:</span>
										<span className="font-semibold text-gray-900 dark:text-white">
											{giveaway.prize}
										</span>
									</div>
								</div>

								{/* Action Buttons */}
								<div className="flex flex-wrap gap-2">
									{giveaway.status === "draft" && (
										<>
											<Button
												variant="soft"
												color="gray"
												size="2"
												onClick={() => setIsEditingGiveaway(true)}
												className="transition-all duration-200 hover:scale-[1.02]"
											>
												<Pencil16 className="mr-1.5" />
												Edit
											</Button>
											<Button
												variant="soft"
												color="red"
												size="2"
												onClick={handleDelete}
												disabled={isActionLoading}
												className="transition-all duration-200 hover:scale-[1.02]"
											>
												<Trash16 className="mr-1.5" />
												Delete
											</Button>
											<Button
												variant="solid"
												color="green"
												size="2"
												onClick={handleActivate}
												disabled={isActionLoading}
												className="shadow-lg shadow-green-500/20 transition-all duration-200 hover:scale-[1.02]"
											>
												<Play16 className="mr-1.5" />
												Go Live
											</Button>
										</>
									)}
									{giveaway.status === "active" && (
										<>
											<Button
												variant="soft"
												color="gray"
												size="2"
												onClick={() => setIsEditingGiveaway(true)}
												className="transition-all duration-200 hover:scale-[1.02]"
											>
												<Pencil16 className="mr-1.5" />
												Edit
											</Button>
											<Button
												variant="solid"
												color="amber"
												size="2"
												onClick={handleEnd}
												disabled={isActionLoading}
												className="shadow-lg shadow-amber-500/20 transition-all duration-200 hover:scale-[1.02]"
											>
												<Pause16 className="mr-1.5" />
												End Giveaway
											</Button>
										</>
									)}
									{giveaway.status === "ended" && !giveaway.winnerId && (
										<Button
											variant="soft"
											color="red"
											size="2"
											onClick={handleCancel}
											disabled={isActionLoading}
											className="transition-all duration-200 hover:scale-[1.02]"
										>
											<XMark16 className="mr-1.5" />
											Cancel
										</Button>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Stats (for active/ended giveaways) */}
			{(giveaway.status === "active" || giveaway.status === "ended") && (
				<GiveawayStats giveawayId={giveaway._id} endDate={giveaway.endDate} />
			)}

			{/* Tabs */}
			<div className="relative">
				<div className="flex gap-1 p-1 bg-gray-100/80 dark:bg-gray-800/50 rounded-xl backdrop-blur-sm border border-white/50 dark:border-gray-700/50">
					<TabButton
						active={activeTab === "tasks"}
						onClick={() => setActiveTab("tasks")}
						icon={<Checklist20 />}
					>
						Tasks
					</TabButton>
					<TabButton
						active={activeTab === "participants"}
						onClick={() => setActiveTab("participants")}
						icon={<User20 />}
					>
						Participants
					</TabButton>
					{showWinnerTab && (
						<TabButton
							active={activeTab === "winner"}
							onClick={() => setActiveTab("winner")}
							icon={<Trophy20 />}
						>
							Winner
						</TabButton>
					)}
				</div>
			</div>

			{/* Tab Content */}
			<div className="animate-fade-in-up">
				{activeTab === "tasks" && (
					<TaskManager
						giveawayId={giveaway._id}
						experienceId={experienceId}
						isEditable={isEditable}
					/>
				)}
				{activeTab === "participants" && (
					<ParticipantsList giveawayId={giveaway._id} />
				)}
				{activeTab === "winner" && showWinnerTab && (
					<WinnerSelector
						giveawayId={giveaway._id}
						winnerId={giveaway.winnerId}
						onWinnerSelected={() => {}}
					/>
				)}
			</div>

			{/* Edit Giveaway Modal */}
			{isEditingGiveaway && (
				<GiveawayForm
					experienceId={experienceId}
					companyId={companyId}
					userId={userId}
					existingGiveaway={giveaway}
					onSuccess={() => setIsEditingGiveaway(false)}
					onCancel={() => setIsEditingGiveaway(false)}
				/>
			)}
		</div>
	);
}

function StatusBadge({ status }: { status: string }) {
	const config: Record<string, { color: "gray" | "green" | "amber" | "red"; label: string }> = {
		draft: { color: "gray", label: "Draft" },
		active: { color: "green", label: "Live" },
		ended: { color: "amber", label: "Ended" },
		cancelled: { color: "red", label: "Cancelled" },
	};

	const { color, label } = config[status] || config.draft;

	return (
		<Badge color={color} size="1" className="animate-fade-in">
			{status === "active" && (
				<span className="relative flex h-1.5 w-1.5 mr-1.5">
					<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
					<span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
				</span>
			)}
			{label}
		</Badge>
	);
}

function TabButton({
	active,
	onClick,
	icon,
	children,
}: {
	active: boolean;
	onClick: () => void;
	icon: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ${
				active
					? "bg-white dark:bg-gray-700 text-cyan-600 dark:text-cyan-400 shadow-sm"
					: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50"
			}`}
		>
			<span className={`transition-colors duration-300 ${active ? "text-cyan-500" : ""}`}>
				{icon}
			</span>
			{children}
			{active && (
				<span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" />
			)}
		</button>
	);
}

export default GiveawayManager;
