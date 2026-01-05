"use client";

import { Text } from "frosted-ui";
import { useEditorContext } from "../../EditorContext";
import {
	Rocket20,
	Calendar20,
	Trophy20,
	Globe20,
	Clock16,
} from "@frosted-ui/icons";

// Common timezones
const TIMEZONES = [
	{ value: "America/New_York", label: "Eastern Time (ET)" },
	{ value: "America/Chicago", label: "Central Time (CT)" },
	{ value: "America/Denver", label: "Mountain Time (MT)" },
	{ value: "America/Los_Angeles", label: "Pacific Time (PT)" },
	{ value: "America/Anchorage", label: "Alaska Time (AKT)" },
	{ value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
	{ value: "Europe/London", label: "London (GMT/BST)" },
	{ value: "Europe/Paris", label: "Paris (CET/CEST)" },
	{ value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
	{ value: "Asia/Tokyo", label: "Tokyo (JST)" },
	{ value: "Asia/Shanghai", label: "Shanghai (CST)" },
	{ value: "Asia/Dubai", label: "Dubai (GST)" },
	{ value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
	{ value: "UTC", label: "UTC" },
];

export function SetupSection() {
	const { formState, setFormState } = useEditorContext();

	const handleChange = (field: keyof typeof formState, value: string | number) => {
		setFormState((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	return (
		<div className="space-y-8 animate-fade-in">
			{/* Section Header */}
			<div className="relative">
				<div className="flex items-center gap-4 mb-2">
					<div className="relative">
						<div className="absolute inset-0 bg-cyan-500/20 rounded-xl blur-lg animate-pulse" />
						<div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
							<Rocket20 className="w-6 h-6 text-cyan-400" />
						</div>
					</div>
					<div>
						<Text size="5" weight="bold" className="text-gray-900 dark:text-white block">
							Raid Setup
						</Text>
						<Text size="2" className="text-gray-500 dark:text-gray-400">
							Configure your raid parameters and schedule
						</Text>
					</div>
				</div>
			</div>

			{/* Form Fields */}
			<div className="space-y-6">
				{/* Raid Name */}
				<div className="group">
					<label
						htmlFor="title"
						className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
					>
						<Rocket20 className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
						Raid Name
						<span className="text-red-500 dark:text-red-400">*</span>
					</label>
					<div className="relative">
						<input
							type="text"
							id="title"
							value={formState.title}
							onChange={(e) => handleChange("title", e.target.value)}
							placeholder="e.g., Win a PS5 Pro!"
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
						/>
						{/* Focus glow */}
						<div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-cyan-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
					</div>
					<Text size="1" className="mt-2 text-gray-500">
						This is the title participants will see
					</Text>
				</div>

				{/* Date Row */}
				<div className="grid grid-cols-2 gap-4">
					{/* Start Date */}
					<div className="group">
						<label
							htmlFor="startDate"
							className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
						>
							<Calendar20 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
							Launch Date
						</label>
						<div className="relative">
							<input
								type="datetime-local"
								id="startDate"
								value={formState.startDate}
								onChange={(e) => handleChange("startDate", e.target.value)}
								className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200 dark:[color-scheme:dark]"
							/>
						</div>
					</div>

					{/* End Date */}
					<div className="group">
						<label
							htmlFor="endDate"
							className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
						>
							<Calendar20 className="w-4 h-4 text-rose-500 dark:text-rose-400" />
							End Date
							<span className="text-red-500 dark:text-red-400">*</span>
						</label>
						<div className="relative">
							<input
								type="datetime-local"
								id="endDate"
								value={formState.endDate}
								onChange={(e) => handleChange("endDate", e.target.value)}
								className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-rose-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-rose-500/20 transition-all duration-200 dark:[color-scheme:dark]"
							/>
						</div>
					</div>
				</div>

				{/* Number of Winners */}
				<div className="group">
					<label
						htmlFor="numberOfWinners"
						className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
					>
						<Trophy20 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
						Number of Winners
						<span className="text-red-500 dark:text-red-400">*</span>
					</label>
					<div className="relative">
						<input
							type="number"
							id="numberOfWinners"
							min={1}
							max={50}
							value={formState.numberOfWinners}
							onChange={(e) => handleChange("numberOfWinners", parseInt(e.target.value) || 1)}
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-amber-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200"
						/>
					</div>
					<Text size="1" className="mt-2 text-gray-500">
						How many lucky participants will win this raid?
					</Text>
				</div>

				{/* Timezone */}
				<div className="group">
					<label
						htmlFor="timezone"
						className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
					>
						<Globe20 className="w-4 h-4 text-violet-500 dark:text-violet-400" />
						Timezone
					</label>
					<div className="relative">
						<select
							id="timezone"
							value={formState.timezone}
							onChange={(e) => handleChange("timezone", e.target.value)}
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-violet-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-violet-500/20 transition-all duration-200 appearance-none cursor-pointer"
						>
							{TIMEZONES.map((tz) => (
								<option key={tz.value} value={tz.value} className="bg-white dark:bg-gray-900">
									{tz.label}
								</option>
							))}
						</select>
						{/* Dropdown arrow */}
						<div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
							<svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
							</svg>
						</div>
					</div>
				</div>
			</div>

			{/* Duration Info */}
			{formState.startDate && formState.endDate && (
				<div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-500/20 animate-fade-in">
					<div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
						<Clock16 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
					</div>
					<div>
						<Text size="1" className="text-cyan-600/70 dark:text-cyan-400/70 block">Raid Duration</Text>
						<Text size="2" weight="medium" className="text-cyan-700 dark:text-cyan-300">
							{calculateDuration(formState.startDate, formState.endDate)}
						</Text>
					</div>
				</div>
			)}
		</div>
	);
}

function calculateDuration(start: string, end: string): string {
	const startDate = new Date(start);
	const endDate = new Date(end);
	const diffMs = endDate.getTime() - startDate.getTime();

	if (diffMs < 0) return "Invalid dates";

	const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

	if (days === 0) return `${hours} hour${hours !== 1 ? "s" : ""}`;
	if (hours === 0) return `${days} day${days !== 1 ? "s" : ""}`;
	return `${days} day${days !== 1 ? "s" : ""}, ${hours} hour${hours !== 1 ? "s" : ""}`;
}

export default SetupSection;
