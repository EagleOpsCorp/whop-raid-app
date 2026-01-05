"use client";

import { useUserTotalEntries, useGiveawayStats } from "@/hooks/useDatabase";

interface EntryCounterProps {
	giveawayId: string;
	userId: string;
}

export function EntryCounter({ giveawayId, userId }: EntryCounterProps) {
	const { data: userEntries } = useUserTotalEntries(giveawayId, userId);
	const { data: stats } = useGiveawayStats(giveawayId);

	return (
		<div className="grid grid-cols-3 divide-x divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
			<div className="p-4 text-center">
				<p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
					{userEntries ?? 0}
				</p>
				<p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Your Entries
				</p>
			</div>
			<div className="p-4 text-center">
				<p className="text-2xl font-bold text-gray-900 dark:text-white">
					{stats?.totalEntries ?? 0}
				</p>
				<p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Total Entries
				</p>
			</div>
			<div className="p-4 text-center">
				<p className="text-2xl font-bold text-gray-900 dark:text-white">
					{stats?.participantCount ?? 0}
				</p>
				<p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
					Participants
				</p>
			</div>
		</div>
	);
}

export default EntryCounter;
