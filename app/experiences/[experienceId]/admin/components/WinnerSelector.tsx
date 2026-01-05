"use client";

import { useState } from "react";
import {
	useSelectWinner,
	useWinners,
	useGiveawayStats,
} from "@/hooks/useDatabase";
import { Button } from "frosted-ui";
import toast from "react-hot-toast";
import Confetti from "react-confetti";

interface WinnerSelectorProps {
	giveawayId: string;
	winnerId?: string;
	onWinnerSelected: () => void;
}

export function WinnerSelector({
	giveawayId,
	winnerId,
	onWinnerSelected,
}: WinnerSelectorProps) {
	const selectWinnerMutation = useSelectWinner();
	const { data: winners } = useWinners(giveawayId);
	const { data: stats } = useGiveawayStats(giveawayId);

	// Get the first winner from the array (for backwards compatibility)
	const winner = winners && winners.length > 0 ? winners[0] : null;

	const [isSelecting, setIsSelecting] = useState(false);
	const [showConfirmModal, setShowConfirmModal] = useState(false);
	const [showConfetti, setShowConfetti] = useState(false);
	const [newWinner, setNewWinner] = useState<{
		winnerId: string;
		winnerEntries: number;
		participantCount: number;
		totalEntriesPool: number;
	} | null>(null);

	const handleSelectWinner = async () => {
		if (stats?.participantCount === 0) {
			toast.error("No participants to select from");
			return;
		}

		setIsSelecting(true);
		setShowConfirmModal(false);

		try {
			const result = await selectWinnerMutation.mutateAsync({
				giveawayId,
				experienceId: "",
			});
			// Get the first winner from the result
			const firstWinner = result.winners[0];
			if (firstWinner) {
				setNewWinner({
					winnerId: firstWinner.userId,
					winnerEntries: firstWinner.totalEntries,
					participantCount: firstWinner.participantCount,
					totalEntriesPool: firstWinner.totalEntriesPool,
				});
			}
			setShowConfetti(true);
			toast.success("Winner selected!");

			// Hide confetti after 5 seconds
			setTimeout(() => setShowConfetti(false), 5000);
			onWinnerSelected();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to select winner",
			);
		} finally {
			setIsSelecting(false);
		}
	};

	// If winner already selected, show winner display
	if (winnerId || winner) {
		const winnerData = winner || newWinner;
		return (
			<div className="space-y-4">
				{showConfetti && (
					<Confetti
						width={window.innerWidth}
						height={window.innerHeight}
						recycle={false}
						numberOfPieces={500}
					/>
				)}

				<div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 text-center">
					<div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
						<svg
							className="w-8 h-8 text-yellow-600 dark:text-yellow-400"
							fill="currentColor"
							viewBox="0 0 20 20"
						>
							<title>Winner</title>
							<path
								fillRule="evenodd"
								d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
								clipRule="evenodd"
							/>
						</svg>
					</div>

					<h3 className="text-xl font-bold text-yellow-800 dark:text-yellow-200 mb-2">
						Winner Selected!
					</h3>

					<p className="text-sm text-yellow-700 dark:text-yellow-300 mb-4">
						User ID:{" "}
						<span className="font-mono">
							{winnerId || (winner ? winner.userId : newWinner?.winnerId)}
						</span>
					</p>

					{(winner || newWinner) && (
						<div className="grid grid-cols-3 gap-4 text-sm">
							<div>
								<p className="text-yellow-600 dark:text-yellow-400">
									Their Entries
								</p>
								<p className="font-semibold text-yellow-800 dark:text-yellow-200">
									{winner?.totalEntries || newWinner?.winnerEntries}
								</p>
							</div>
							<div>
								<p className="text-yellow-600 dark:text-yellow-400">
									Participants
								</p>
								<p className="font-semibold text-yellow-800 dark:text-yellow-200">
									{winner?.participantCount || newWinner?.participantCount}
								</p>
							</div>
							<div>
								<p className="text-yellow-600 dark:text-yellow-400">
									Total Entries
								</p>
								<p className="font-semibold text-yellow-800 dark:text-yellow-200">
									{winner?.totalEntriesPool || newWinner?.totalEntriesPool}
								</p>
							</div>
						</div>
					)}
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center">
				<div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
					<svg
						className="w-8 h-8 text-blue-600 dark:text-blue-400"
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

				<h3 className="text-xl font-bold mb-2">Ready to Pick a Winner?</h3>

				<p className="text-gray-600 dark:text-gray-400 mb-4">
					{stats?.participantCount || 0} participants with{" "}
					{stats?.totalEntries || 0} total entries
				</p>

				<Button
					variant="solid"
					color="blue"
					size="3"
					onClick={() => setShowConfirmModal(true)}
					disabled={isSelecting || (stats?.participantCount || 0) === 0}
				>
					{isSelecting ? "Selecting..." : "Select Random Winner"}
				</Button>

				{(stats?.participantCount || 0) === 0 && (
					<p className="text-sm text-red-500 mt-2">
						No participants to select from
					</p>
				)}
			</div>

			{/* Confirmation Modal */}
			{showConfirmModal && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
					<div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6">
						<h3 className="text-lg font-bold mb-2">Confirm Winner Selection</h3>
						<p className="text-gray-600 dark:text-gray-400 mb-4">
							This will randomly select a winner using weighted odds based on
							entries. This action cannot be undone.
						</p>

						<div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
							<p className="text-sm text-gray-600 dark:text-gray-400">
								<strong>{stats?.participantCount || 0}</strong> participants
								with <strong>{stats?.totalEntries || 0}</strong> total entries
							</p>
						</div>

						<div className="flex gap-3">
							<Button
								variant="soft"
								color="gray"
								className="flex-1"
								onClick={() => setShowConfirmModal(false)}
							>
								Cancel
							</Button>
							<Button
								variant="solid"
								color="blue"
								className="flex-1"
								onClick={handleSelectWinner}
								disabled={isSelecting}
							>
								{isSelecting ? "Selecting..." : "Confirm"}
							</Button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default WinnerSelector;
