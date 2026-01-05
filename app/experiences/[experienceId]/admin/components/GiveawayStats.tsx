"use client";

import { useGiveawayStats } from "@/hooks/useDatabase";
import { useCountdown, formatCountdown } from "@/hooks/useCountdown";

interface GiveawayStatsProps {
	giveawayId: string;
	endDate: number;
}

export function GiveawayStats({ giveawayId, endDate }: GiveawayStatsProps) {
	const { data: stats } = useGiveawayStats(giveawayId);
	const countdown = useCountdown(endDate);

	return (
		<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
			<StatCard
				label="Participants"
				value={stats?.participantCount ?? 0}
				icon={
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>Participants</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
						/>
					</svg>
				}
			/>
			<StatCard
				label="Total Entries"
				value={stats?.totalEntries ?? 0}
				icon={
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>Entries</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
						/>
					</svg>
				}
			/>
			<StatCard
				label="Time Left"
				value={formatCountdown(countdown)}
				isText
				icon={
					<svg
						className="w-5 h-5"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<title>Time</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
				}
				variant={countdown.isEnded ? "warning" : "default"}
			/>
		</div>
	);
}

interface StatCardProps {
	label: string;
	value: number | string;
	icon: React.ReactNode;
	isText?: boolean;
	variant?: "default" | "warning";
}

function StatCard({
	label,
	value,
	icon,
	isText,
	variant = "default",
}: StatCardProps) {
	const variantClasses = {
		default: "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800",
		warning:
			"bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800",
	};

	return (
		<div
			className={`rounded-xl border p-4 ${variantClasses[variant]} transition-colors`}
		>
			<div className="flex items-center gap-3">
				<div className="text-gray-500 dark:text-gray-400">{icon}</div>
				<div>
					<p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
					<p
						className={`font-semibold ${isText ? "text-lg" : "text-2xl"} text-gray-900 dark:text-white`}
					>
						{isText ? value : value.toLocaleString()}
					</p>
				</div>
			</div>
		</div>
	);
}

export default GiveawayStats;
