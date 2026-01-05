"use client";

import { useParticipants } from "@/hooks/useDatabase";

interface ParticipantsListProps {
	giveawayId: string;
}

interface ParticipantData {
	odUserId?: string;
	userId?: string;
	totalEntries: number;
	taskCount?: number;
}

export function ParticipantsList({ giveawayId }: ParticipantsListProps) {
	const { data: participants, isFetching } = useParticipants(giveawayId);

	if ((isFetching && !participants) || !participants) {
		return (
			<div className="animate-pulse space-y-3">
				{[1, 2, 3].map((i) => (
					<div
						key={i}
						className="h-12 bg-gray-100 dark:bg-gray-800 rounded-lg"
					/>
				))}
			</div>
		);
	}

	if (participants.length === 0) {
		return (
			<div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
				<svg
					className="w-12 h-12 mx-auto text-gray-400 mb-3"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
				>
					<title>No participants</title>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
					/>
				</svg>
				<p className="text-gray-500">No participants yet</p>
				<p className="text-sm text-gray-400 mt-1">
					Share your giveaway to get entries!
				</p>
			</div>
		);
	}

	// Calculate total entries for percentage
	const totalEntries = participants.reduce(
		(sum: number, p: ParticipantData) => sum + p.totalEntries,
		0,
	);

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold">Participants</h3>
				<span className="text-sm text-gray-500">
					{participants.length} participant{participants.length !== 1 && "s"}
				</span>
			</div>

			<div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
				<table className="w-full">
					<thead className="bg-gray-50 dark:bg-gray-800">
						<tr>
							<th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
								Rank
							</th>
							<th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
								User ID
							</th>
							<th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
								Tasks
							</th>
							<th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
								Entries
							</th>
							<th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
								Win Chance
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-200 dark:divide-gray-700">
						{participants.map((participant: ParticipantData, index: number) => {
							const participantUserId =
								participant.userId || participant.odUserId || "unknown";
							const winChance = (
								(participant.totalEntries / totalEntries) *
								100
							).toFixed(1);
							return (
								<tr
									key={participantUserId}
									className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
								>
									<td className="px-4 py-3 whitespace-nowrap">
										<span
											className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
												index === 0
													? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
													: index === 1
														? "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
														: index === 2
															? "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
															: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
											}`}
										>
											{index + 1}
										</span>
									</td>
									<td className="px-4 py-3 whitespace-nowrap">
										<span className="text-sm font-mono text-gray-600 dark:text-gray-400">
											{participantUserId.slice(0, 12)}...
										</span>
									</td>
									<td className="px-4 py-3 whitespace-nowrap text-right">
										<span className="text-sm text-gray-600 dark:text-gray-400">
											{participant.taskCount || 0}
										</span>
									</td>
									<td className="px-4 py-3 whitespace-nowrap text-right">
										<span className="text-sm font-semibold text-gray-900 dark:text-white">
											{participant.totalEntries}
										</span>
									</td>
									<td className="px-4 py-3 whitespace-nowrap text-right">
										<span className="text-sm text-gray-600 dark:text-gray-400">
											{winChance}%
										</span>
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
			</div>
		</div>
	);
}

export default ParticipantsList;
