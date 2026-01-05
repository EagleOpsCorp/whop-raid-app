"use client";

import { Text } from "frosted-ui";
import {
	useEntries,
	useTasks,
	type Entry,
	type Task,
} from "@/hooks/useDatabase";
import {
	AreaChart,
	Area,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	PieChart,
	Pie,
	Cell,
} from "recharts";
import {
	BarChart20,
	Rocket20,
	Waveform20,
	User20,
	CheckmarkCircle20,
	Sparkle20,
	StarFilled20,
	Trophy20,
} from "@frosted-ui/icons";

interface AnalyticsDashboardProps {
	giveawayId: string;
}

const COLORS = [
	"#06b6d4", // cyan
	"#10b981", // emerald
	"#f59e0b", // amber
	"#ef4444", // red
	"#8b5cf6", // violet
	"#ec4899", // pink
];

const GRADIENT_COLORS = [
	{ start: "#06b6d4", end: "#0891b2" },
	{ start: "#10b981", end: "#059669" },
	{ start: "#f59e0b", end: "#d97706" },
	{ start: "#ef4444", end: "#dc2626" },
	{ start: "#8b5cf6", end: "#7c3aed" },
	{ start: "#ec4899", end: "#db2777" },
];

// Custom tooltip component
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
	if (active && payload && payload.length) {
		return (
			<div className="px-4 py-3 bg-white dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200 dark:border-cyan-500/30 rounded-xl shadow-lg dark:shadow-2xl dark:shadow-cyan-500/10">
				<p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
				<p className="text-lg font-bold text-cyan-600 dark:text-cyan-400">{payload[0].value} entries</p>
			</div>
		);
	}
	return null;
}

// Skeleton bar chart data for visual placeholder
const skeletonBars = [
	{ height: 40 },
	{ height: 65 },
	{ height: 45 },
	{ height: 80 },
	{ height: 55 },
	{ height: 70 },
	{ height: 50 },
];

function AnalyticsEmptyState() {
	return (
		<div className="relative overflow-hidden rounded-2xl border border-gray-800/50 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-950">
			{/* Animated radar sweep background */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]">
					{/* Radar rings */}
					<div className="absolute inset-0 rounded-full border border-cyan-500/10 animate-ping-slow" style={{ animationDuration: '4s' }} />
					<div className="absolute inset-8 rounded-full border border-cyan-500/10 animate-ping-slow" style={{ animationDuration: '4s', animationDelay: '1s' }} />
					<div className="absolute inset-16 rounded-full border border-cyan-500/10 animate-ping-slow" style={{ animationDuration: '4s', animationDelay: '2s' }} />

					{/* Radar sweep */}
					<div
						className="absolute inset-0 origin-center animate-spin"
						style={{ animationDuration: '8s' }}
					>
						<div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-cyan-500/40 to-transparent" />
					</div>
				</div>
			</div>

			{/* Grid pattern overlay */}
			<div
				className="absolute inset-0 opacity-5"
				style={{
					backgroundImage: `linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)`,
					backgroundSize: '32px 32px',
				}}
			/>

			<div className="relative p-8">
				{/* Header */}
				<div className="flex items-center gap-4 mb-8">
					<div className="relative">
						<div className="absolute inset-0 bg-cyan-500/20 rounded-xl blur-lg animate-pulse" />
						<div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
							<Waveform20 className="w-6 h-6 text-cyan-400" />
						</div>
					</div>
					<div>
						<Text size="4" weight="bold" className="text-white block">
							Awaiting Signal
						</Text>
						<Text size="2" className="text-gray-500">
							Analytics will activate once participants engage
						</Text>
					</div>
				</div>

				{/* Skeleton Charts Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
					{/* Skeleton Bar Chart */}
					<div className="relative p-6 rounded-xl bg-gray-800/30 border border-gray-700/50 overflow-hidden group">
						{/* Shimmer effect */}
						<div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent" />

						<div className="flex items-center gap-2 mb-4">
							<BarChart20 className="w-4 h-4 text-gray-600" />
							<Text size="2" className="text-gray-600">Entries Over Time</Text>
						</div>

						{/* Skeleton bars */}
						<div className="flex items-end gap-3 h-32">
							{skeletonBars.map((bar, i) => (
								<div
									key={i}
									className="flex-1 bg-gradient-to-t from-gray-700/50 to-gray-700/20 rounded-t"
									style={{
										height: `${bar.height}%`,
										animationDelay: `${i * 0.1}s`,
									}}
								/>
							))}
						</div>

						{/* X-axis skeleton */}
						<div className="flex justify-between mt-3">
							{[1, 2, 3, 4, 5, 6, 7].map((_, i) => (
								<div key={i} className="w-6 h-2 bg-gray-800 rounded" />
							))}
						</div>
					</div>

					{/* Skeleton Pie Chart */}
					<div className="relative p-6 rounded-xl bg-gray-800/30 border border-gray-700/50 overflow-hidden group">
						{/* Shimmer effect */}
						<div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent" />

						<div className="flex items-center gap-2 mb-4">
							<div className="w-4 h-4 rounded-full border-2 border-gray-600" />
							<Text size="2" className="text-gray-600">Task Distribution</Text>
						</div>

						{/* Skeleton donut */}
						<div className="flex items-center justify-center h-32">
							<div className="relative w-24 h-24">
								<svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
									<circle
										cx="18"
										cy="18"
										r="14"
										fill="none"
										stroke="currentColor"
										strokeWidth="4"
										className="text-gray-700/50"
									/>
									<circle
										cx="18"
										cy="18"
										r="14"
										fill="none"
										stroke="currentColor"
										strokeWidth="4"
										strokeDasharray="30 70"
										className="text-gray-600/50"
									/>
									<circle
										cx="18"
										cy="18"
										r="14"
										fill="none"
										stroke="currentColor"
										strokeWidth="4"
										strokeDasharray="20 80"
										strokeDashoffset="-30"
										className="text-gray-600/30"
									/>
								</svg>
							</div>
						</div>

						{/* Legend skeleton */}
						<div className="flex justify-center gap-4 mt-4">
							{[1, 2, 3].map((_, i) => (
								<div key={i} className="flex items-center gap-2">
									<div className="w-2 h-2 rounded-full bg-gray-700" />
									<div className="w-12 h-2 bg-gray-800 rounded" />
								</div>
							))}
						</div>
					</div>
				</div>

				{/* Stats skeleton row */}
				<div className="grid grid-cols-3 gap-4 mb-8">
					{[
						{ label: 'Total Entries', icon: '📊' },
						{ label: 'Unique Users', icon: '👥' },
						{ label: 'Completion Rate', icon: '✅' },
					].map((stat, i) => (
						<div
							key={stat.label}
							className="p-4 rounded-xl bg-gray-800/30 border border-gray-700/50 text-center"
							style={{ animationDelay: `${i * 0.1}s` }}
						>
							<div className="text-2xl mb-2 opacity-30">{stat.icon}</div>
							<div className="w-12 h-6 bg-gray-700/50 rounded mx-auto mb-2" />
							<Text size="1" className="text-gray-600">{stat.label}</Text>
						</div>
					))}
				</div>

				{/* CTA Section */}
				<div className="relative p-6 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 text-center overflow-hidden">
					{/* Animated border */}
					<div className="absolute inset-0 rounded-xl">
						<div
							className="absolute inset-0 rounded-xl border border-cyan-500/50 animate-pulse"
							style={{ animationDuration: '2s' }}
						/>
					</div>

					<div className="relative">
						<div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 mb-4">
							<Rocket20 className="w-7 h-7 text-cyan-400" />
						</div>

						<Text size="3" weight="bold" className="text-white block mb-2">
							Launch Your Raid to See Analytics
						</Text>
						<Text size="2" className="text-gray-400 max-w-md mx-auto">
							Once participants start completing tasks, you&apos;ll see real-time data on entries, popular tasks, and engagement trends.
						</Text>

						{/* Feature pills */}
						<div className="flex flex-wrap justify-center gap-2 mt-4">
							{['Real-time Updates', 'Entry Tracking', 'Task Analytics'].map((feature) => (
								<span
									key={feature}
									className="px-3 py-1 text-xs rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400"
								>
									{feature}
								</span>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export function AnalyticsDashboard({ giveawayId }: AnalyticsDashboardProps) {
	const { data: allEntries, isFetching: entriesFetching } =
		useEntries(giveawayId);
	const { data: tasks, isFetching: tasksFetching } = useTasks(giveawayId);

	if (
		(entriesFetching && !allEntries) ||
		(tasksFetching && !tasks) ||
		!allEntries ||
		!tasks
	) {
		return (
			<div className="flex items-center justify-center py-12">
				<div className="flex items-center gap-3">
					<div className="w-5 h-5 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
					<Text size="2" className="text-gray-500">Loading analytics...</Text>
				</div>
			</div>
		);
	}

	if (allEntries.length === 0) {
		return <AnalyticsEmptyState />;
	}

	// 1. Completion by Task (Pie/Bar Chart data)
	const taskStats = tasks
		.map((task: Task) => {
			const count = allEntries.filter(
				(e: Entry) => e.taskId === task._id,
			).length;
			return {
				name: task.title,
				count,
			};
		})
		.filter((t: { name: string; count: number }) => t.count > 0);

	// 2. Entries Over Time (Area Chart data - grouped by day)
	const entriesByDate = allEntries.reduce(
		(acc: Record<string, number>, entry: Entry) => {
			const date = new Date(entry.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
			acc[date] = (acc[date] || 0) + 1;
			return acc;
		},
		{} as Record<string, number>,
	);

	const timeData = Object.entries(entriesByDate)
		.map(([date, count]) => ({
			date,
			entries: count,
		}))
		.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

	// 3. Status Distribution
	const statusData = [
		{
			name: "Approved",
			value: allEntries.filter(
				(e: Entry) => e.status === "approved" || !e.status,
			).length,
			color: "#10b981",
			icon: CheckmarkCircle20,
		},
		{
			name: "Pending",
			value: allEntries.filter((e: Entry) => e.status === "pending").length,
			color: "#f59e0b",
			icon: Waveform20,
		},
		{
			name: "Rejected",
			value: allEntries.filter((e: Entry) => e.status === "rejected").length,
			color: "#ef4444",
			icon: Sparkle20,
		},
	].filter((s) => s.value > 0);

	// Calculate metrics
	const uniqueParticipants = new Set(allEntries.map((e: Entry) => e.userId)).size;
	const avgEntriesPerUser = uniqueParticipants > 0 ? (allEntries.length / uniqueParticipants).toFixed(1) : "0";
	const topTask = taskStats.length > 0 ? taskStats.reduce((a, b) => a.count > b.count ? a : b) : null;

	return (
		<div className="space-y-6 animate-fade-in">
			{/* Hero Stats Row */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
				{/* Total Entries */}
				<div className="group relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-cyan-500/5 to-transparent" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:14px_14px]" />
					<div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors duration-500" />
					<div className="relative p-5 border border-cyan-500/20 rounded-2xl backdrop-blur-sm">
						<div className="flex items-center justify-between mb-3">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 border border-cyan-500/30 flex items-center justify-center">
								<BarChart20 className="w-5 h-5 text-cyan-400" />
							</div>
							<div className="px-2 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
								<span className="text-[10px] font-medium text-cyan-400 uppercase tracking-wider">Total</span>
							</div>
						</div>
						<div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">{allEntries.length}</div>
						<Text size="1" className="text-gray-500">Total Entries</Text>
					</div>
				</div>

				{/* Unique Participants */}
				<div className="group relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:14px_14px]" />
					<div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors duration-500" />
					<div className="relative p-5 border border-emerald-500/20 rounded-2xl backdrop-blur-sm">
						<div className="flex items-center justify-between mb-3">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
								<User20 className="w-5 h-5 text-emerald-400" />
							</div>
							<div className="px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
								<span className="text-[10px] font-medium text-emerald-400 uppercase tracking-wider">Users</span>
							</div>
						</div>
						<div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">{uniqueParticipants}</div>
						<Text size="1" className="text-gray-500">Unique Participants</Text>
					</div>
				</div>

				{/* Avg Entries per User */}
				<div className="group relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-violet-500/5 to-transparent" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:14px_14px]" />
					<div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl group-hover:bg-violet-500/20 transition-colors duration-500" />
					<div className="relative p-5 border border-violet-500/20 rounded-2xl backdrop-blur-sm">
						<div className="flex items-center justify-between mb-3">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-violet-600/20 border border-violet-500/30 flex items-center justify-center">
								<Sparkle20 className="w-5 h-5 text-violet-400" />
							</div>
							<div className="px-2 py-1 rounded-full bg-violet-500/10 border border-violet-500/20">
								<span className="text-[10px] font-medium text-violet-400 uppercase tracking-wider">Avg</span>
							</div>
						</div>
						<div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">{avgEntriesPerUser}</div>
						<Text size="1" className="text-gray-500">Entries per User</Text>
					</div>
				</div>

				{/* Tasks Completed */}
				<div className="group relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.03)_1px,transparent_1px)] bg-[size:14px_14px]" />
					<div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-colors duration-500" />
					<div className="relative p-5 border border-amber-500/20 rounded-2xl backdrop-blur-sm">
						<div className="flex items-center justify-between mb-3">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-600/20 border border-amber-500/30 flex items-center justify-center">
								<CheckmarkCircle20 className="w-5 h-5 text-amber-400" />
							</div>
							<div className="px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
								<span className="text-[10px] font-medium text-amber-400 uppercase tracking-wider">Tasks</span>
							</div>
						</div>
						<div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">{taskStats.length}</div>
						<Text size="1" className="text-gray-500">Active Tasks</Text>
					</div>
				</div>
			</div>

			{/* Charts Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Entries Over Time - Larger Chart */}
				<div className="lg:col-span-2 relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-950" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />
					<div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-cyan-500/5 to-transparent" />

					<div className="relative p-6 border border-gray-200 dark:border-gray-800/50 rounded-2xl shadow-sm dark:shadow-none">
						<div className="flex items-center justify-between mb-6">
							<div className="flex items-center gap-3">
								<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
									<Waveform20 className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
								</div>
								<div>
									<Text size="3" weight="bold" className="text-gray-900 dark:text-white block">Entry Activity</Text>
									<Text size="1" className="text-gray-500">Entries over time</Text>
								</div>
							</div>
							<div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
								<div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-pulse" />
								<span className="text-xs font-medium text-cyan-600 dark:text-cyan-400">Live</span>
							</div>
						</div>

						<div className="h-64">
							<ResponsiveContainer width="100%" height="100%">
								<AreaChart data={timeData}>
									<defs>
										<linearGradient id="entryGradient" x1="0" y1="0" x2="0" y2="1">
											<stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
											<stop offset="50%" stopColor="#06b6d4" stopOpacity={0.1} />
											<stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
										</linearGradient>
										<linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
											<stop offset="0%" stopColor="#06b6d4" />
											<stop offset="100%" stopColor="#0ea5e9" />
										</linearGradient>
									</defs>
									<CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-800" vertical={false} />
									<XAxis
										dataKey="date"
										fontSize={11}
										className="fill-gray-500"
										tickLine={false}
										axisLine={false}
										dy={10}
									/>
									<YAxis
										fontSize={11}
										className="fill-gray-500"
										tickLine={false}
										axisLine={false}
										dx={-10}
									/>
									<Tooltip content={<CustomTooltip />} />
									<Area
										type="monotone"
										dataKey="entries"
										stroke="url(#strokeGradient)"
										strokeWidth={3}
										fill="url(#entryGradient)"
										dot={{ fill: "#06b6d4", strokeWidth: 0, r: 4 }}
										activeDot={{ fill: "#06b6d4", strokeWidth: 2, stroke: "#fff", r: 6 }}
									/>
								</AreaChart>
							</ResponsiveContainer>
						</div>
					</div>
				</div>

				{/* Task Distribution */}
				<div className="relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-950" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(16,185,129,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />

					<div className="relative p-6 border border-gray-200 dark:border-gray-800/50 rounded-2xl h-full shadow-sm dark:shadow-none">
						<div className="flex items-center gap-3 mb-6">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center">
								<StarFilled20 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
							</div>
							<div>
								<Text size="3" weight="bold" className="text-gray-900 dark:text-white block">Popular Tasks</Text>
								<Text size="1" className="text-gray-500">By completion</Text>
							</div>
						</div>

						{taskStats.length > 0 ? (
							<>
								<div className="h-40 relative">
									<ResponsiveContainer width="100%" height="100%">
										<PieChart>
											<defs>
												{GRADIENT_COLORS.map((color, i) => (
													<linearGradient key={i} id={`pieGradient${i}`} x1="0" y1="0" x2="1" y2="1">
														<stop offset="0%" stopColor={color.start} />
														<stop offset="100%" stopColor={color.end} />
													</linearGradient>
												))}
											</defs>
											<Pie
												data={taskStats}
												cx="50%"
												cy="50%"
												innerRadius={45}
												outerRadius={65}
												paddingAngle={3}
												dataKey="count"
												stroke="none"
											>
												{taskStats.map((_entry: { name: string; count: number }, index: number) => (
													<Cell
														key={`cell-${_entry.name}`}
														fill={`url(#pieGradient${index % GRADIENT_COLORS.length})`}
													/>
												))}
											</Pie>
										</PieChart>
									</ResponsiveContainer>
									{/* Center stat */}
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="text-center">
											<div className="text-2xl font-bold text-gray-900 dark:text-white">{taskStats.reduce((a, b) => a + b.count, 0)}</div>
											<div className="text-[10px] text-gray-500 uppercase tracking-wider">Total</div>
										</div>
									</div>
								</div>

								{/* Legend */}
								<div className="mt-4 space-y-2">
									{taskStats.slice(0, 4).map((entry: { name: string; count: number }, index: number) => (
										<div key={entry.name} className="flex items-center justify-between group">
											<div className="flex items-center gap-2">
												<div
													className="w-2.5 h-2.5 rounded-full"
													style={{ background: `linear-gradient(135deg, ${GRADIENT_COLORS[index % GRADIENT_COLORS.length].start}, ${GRADIENT_COLORS[index % GRADIENT_COLORS.length].end})` }}
												/>
												<span className="text-xs text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-300 transition-colors truncate max-w-[120px]">
													{entry.name}
												</span>
											</div>
											<span className="text-xs font-medium text-gray-700 dark:text-gray-300">{entry.count}</span>
										</div>
									))}
								</div>
							</>
						) : (
							<div className="flex items-center justify-center h-40">
								<Text size="2" className="text-gray-500">No task data yet</Text>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Verification Status Row */}
			{statusData.length > 1 && (
				<div className="relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-r from-white via-gray-50 to-white dark:from-gray-900 dark:via-gray-900/95 dark:to-gray-900" />
					<div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px]" />

					<div className="relative p-6 border border-gray-200 dark:border-gray-800/50 rounded-2xl shadow-sm dark:shadow-none">
						<Text size="3" weight="bold" className="text-gray-900 dark:text-white block mb-4">Verification Status</Text>
						<div className="grid grid-cols-3 gap-4">
							{statusData.map((status) => {
								const Icon = status.icon;
								return (
									<div
										key={status.name}
										className="relative p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] bg-white/50 dark:bg-transparent"
										style={{
											borderColor: `${status.color}33`,
											background: `linear-gradient(135deg, ${status.color}08, transparent)`
										}}
									>
										<div className="flex items-center gap-3">
											<div
												className="w-10 h-10 rounded-lg flex items-center justify-center"
												style={{ background: `${status.color}20` }}
											>
												<Icon className="w-5 h-5" style={{ color: status.color }} />
											</div>
											<div>
												<div className="text-2xl font-bold text-gray-900 dark:text-white">{status.value}</div>
												<div className="text-xs text-gray-500">{status.name}</div>
											</div>
										</div>
										{/* Progress bar */}
										<div className="mt-3 h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
											<div
												className="h-full rounded-full transition-all duration-500"
												style={{
													width: `${(status.value / allEntries.length) * 100}%`,
													background: `linear-gradient(90deg, ${status.color}, ${status.color}88)`
												}}
											/>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			)}

			{/* Top Task Highlight */}
			{topTask && (
				<div className="relative overflow-hidden rounded-2xl">
					<div className="absolute inset-0 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 dark:from-amber-500/5 dark:via-orange-500/5 dark:to-red-500/5" />
					<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.15),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.1),transparent_50%)]" />

					<div className="relative p-6 border border-amber-200 dark:border-amber-500/20 rounded-2xl shadow-sm dark:shadow-none">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-4">
								<div className="relative">
									<div className="absolute inset-0 bg-amber-500/20 rounded-xl blur-lg animate-pulse" />
									<div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
										<Trophy20 className="w-7 h-7 text-amber-500 dark:text-amber-400" />
									</div>
								</div>
								<div>
									<Text size="1" className="text-amber-600 dark:text-amber-400/80 uppercase tracking-wider font-medium">Top Performing Task</Text>
									<Text size="4" weight="bold" className="text-gray-900 dark:text-white block mt-1">{topTask.name}</Text>
								</div>
							</div>
							<div className="text-right">
								<div className="text-4xl font-bold text-amber-500 dark:text-amber-400">{topTask.count}</div>
								<Text size="1" className="text-gray-500">completions</Text>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default AnalyticsDashboard;
