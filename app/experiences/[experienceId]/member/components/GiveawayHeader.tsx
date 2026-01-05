"use client";

import { CountdownTimer } from "./CountdownTimer";
import { LottieUrlPlayer } from "@/app/components/LottieUrlPlayer";

interface GiveawayHeaderProps {
	title: string;
	description?: string;
	imageUrl?: string;
	prize: string;
	endDate: number;
	status: string;
}

export function GiveawayHeader({
	title,
	description,
	imageUrl,
	prize,
	endDate,
	status,
}: GiveawayHeaderProps) {
	return (
		<div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
			{/* Image */}
			{imageUrl && (
				<div className="relative h-48 md:h-64">
					{imageUrl.endsWith(".json") ? (
						<LottieUrlPlayer
							src={imageUrl}
							className="w-full h-full object-cover bg-gray-900"
						/>
					) : (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={imageUrl}
							alt={title}
							className="w-full h-full object-cover"
						/>
					)}
					<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
					<div className="absolute bottom-4 left-4 right-4 pointer-events-none">
						<h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">
							{title}
						</h1>
					</div>
				</div>
			)}

			{/* Content */}
			<div className="p-6">
				{!imageUrl && (
					<h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
						{title}
					</h1>
				)}

				{description && (
					<p className="text-gray-600 dark:text-gray-400 mb-6">{description}</p>
				)}

				{/* Prize */}
				<div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 mb-6 border border-gray-200 dark:border-gray-700">
					<div className="flex items-center gap-3">
						<div className="w-12 h-12 bg-gray-900 dark:bg-white rounded-lg flex items-center justify-center">
							<svg
								className="w-6 h-6 text-white dark:text-gray-900"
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
						<div>
							<p className="text-sm text-gray-500 dark:text-gray-400">Prize</p>
							<p className="text-lg font-bold text-gray-900 dark:text-white">
								{prize}
							</p>
						</div>
					</div>
				</div>

				{/* Countdown */}
				{status === "active" && (
					<div>
						<p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-3">
							Time Remaining
						</p>
						<CountdownTimer endDate={endDate} size="md" />
					</div>
				)}
			</div>
		</div>
	);
}

export default GiveawayHeader;
