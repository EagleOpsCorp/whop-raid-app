"use client";

import { useEffect, useState } from "react";
import { useWinners } from "@/hooks/useDatabase";
import Confetti from "react-confetti";

interface WinnerAnnouncementProps {
	giveawayId: string;
	winnerId: string;
	userId: string;
	prize: string;
}

export function WinnerAnnouncement({
	giveawayId,
	winnerId,
	userId,
	prize,
}: WinnerAnnouncementProps) {
	const { data: winners } = useWinners(giveawayId);
	const winner = winners?.[0];
	const [showConfetti, setShowConfetti] = useState(false);

	const isWinner = winnerId === userId;

	useEffect(() => {
		if (isWinner) {
			setShowConfetti(true);
			const timer = setTimeout(() => setShowConfetti(false), 8000);
			return () => clearTimeout(timer);
		}
	}, [isWinner]);

	if (isWinner) {
		return (
			<div className="relative">
				{showConfetti && (
					<Confetti
						width={window.innerWidth}
						height={window.innerHeight}
						recycle={false}
						numberOfPieces={500}
						colors={["#FFD700", "#FFA500", "#FF6347", "#00CED1", "#9370DB"]}
					/>
				)}

				<div className="bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 rounded-2xl p-1">
					<div className="bg-white dark:bg-gray-900 rounded-xl p-8 text-center">
						<div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
							<svg
								className="w-12 h-12 text-white"
								fill="currentColor"
								viewBox="0 0 20 20"
							>
								<path
									fillRule="evenodd"
									d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
									clipRule="evenodd"
								/>
							</svg>
						</div>

						<h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-500 bg-clip-text text-transparent mb-2">
							Congratulations!
						</h2>

						<p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
							You won the giveaway!
						</p>

						<div className="inline-block bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-lg px-6 py-3 mb-6">
							<p className="text-sm text-gray-600 dark:text-gray-400">Prize</p>
							<p className="text-xl font-bold text-gray-900 dark:text-white">
								{prize}
							</p>
						</div>

						{winner && (
							<div className="text-sm text-gray-500">
								<p>
									You had {winner.totalEntries} entries out of{" "}
									{winner.totalEntriesPool} total
								</p>
								<p>({winner.participantCount} participants)</p>
							</div>
						)}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-8 text-center">
			<div className="w-16 h-16 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
				<svg
					className="w-8 h-8 text-gray-500"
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

			<h2 className="text-xl font-bold mb-2">Giveaway Ended</h2>

			<p className="text-gray-600 dark:text-gray-400 mb-4">
				A winner has been selected for this giveaway.
			</p>

			<div className="bg-white dark:bg-gray-900 rounded-lg p-4 inline-block">
				<p className="text-sm text-gray-500 mb-1">Prize</p>
				<p className="font-semibold">{prize}</p>
			</div>

			{winner && (
				<div className="mt-4 text-sm text-gray-500">
					<p>
						Winner had {winner.totalEntries} entries out of{" "}
						{winner.totalEntriesPool} total
					</p>
				</div>
			)}

			<p className="mt-6 text-sm text-gray-500">
				Better luck next time! Stay tuned for future giveaways.
			</p>
		</div>
	);
}

export default WinnerAnnouncement;
