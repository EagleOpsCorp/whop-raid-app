"use client";

import {
	useActiveGiveaway,
	useGiveawaysByExperience,
} from "@/hooks/useDatabase";
import { GiveawayHeader } from "./GiveawayHeader";
import { EntryCounter } from "./EntryCounter";
import { TaskList } from "./TaskList";
import { WinnerAnnouncement } from "./WinnerAnnouncement";

interface GiveawayViewProps {
	experienceId: string;
	userId: string;
}

export function GiveawayView({ experienceId, userId }: GiveawayViewProps) {
	const { data: giveaway, isLoading: giveawayLoading } =
		useActiveGiveaway(experienceId);

	// Also check for ended giveaways with winners to show
	const { data: allGiveaways } = useGiveawaysByExperience(experienceId);
	const recentEnded = allGiveaways?.find(
		(g) => g.status === "ended" && g.winnerId,
	);

	// Show recent ended giveaway if no active one
	const displayGiveaway = giveaway || recentEnded;

	// Loading state
	if (giveawayLoading) {
		return (
			<div className="space-y-6 animate-pulse">
				<div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
				<div className="h-24 bg-gray-200 dark:bg-gray-800 rounded-xl" />
				<div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-xl" />
			</div>
		);
	}

	// No giveaway state
	if (!displayGiveaway) {
		return (
			<div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
				<div className="w-24 h-24 mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
					<svg
						className="w-12 h-12 text-gray-400"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
						/>
					</svg>
				</div>
				<h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
					No Active Giveaway
				</h2>
				<p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
					There&apos;s no giveaway running right now. Check back later for
					exciting prizes!
				</p>
			</div>
		);
	}

	// Winner already selected
	if (displayGiveaway.status === "ended" && displayGiveaway.winnerId) {
		return (
			<div className="space-y-6">
				<GiveawayHeader
					title={displayGiveaway.title}
					description={displayGiveaway.description}
					imageUrl={displayGiveaway.imageUrl}
					prize={displayGiveaway.prize}
					endDate={displayGiveaway.endDate}
					status={displayGiveaway.status}
				/>
				<WinnerAnnouncement
					giveawayId={displayGiveaway._id}
					winnerId={displayGiveaway.winnerId}
					userId={userId}
					prize={displayGiveaway.prize}
				/>
			</div>
		);
	}

	// Active giveaway
	return (
		<div className="space-y-6">
			<GiveawayHeader
				title={displayGiveaway.title}
				description={displayGiveaway.description}
				imageUrl={displayGiveaway.imageUrl}
				prize={displayGiveaway.prize}
				endDate={displayGiveaway.endDate}
				status={displayGiveaway.status}
			/>

			<EntryCounter giveawayId={displayGiveaway._id} userId={userId} />

			<TaskList
				giveawayId={displayGiveaway._id}
				userId={userId}
				experienceId={experienceId}
			/>
		</div>
	);
}

export default GiveawayView;
