"use client";

import { useState } from "react";
import { Button } from "frosted-ui";

interface EmptyStateProps {
	icon: React.ReactNode;
	title: string;
	description: string;
	action?: {
		label: string;
		onClick: () => void;
		icon?: React.ReactNode;
	};
	features?: string[];
	variant?: "default" | "success" | "info";
}

export function EmptyState({
	icon,
	title,
	description,
	action,
	features,
	variant = "default",
}: EmptyStateProps) {
	const [isHovered, setIsHovered] = useState(false);

	const variantStyles = {
		default: {
			gradient: "from-blue-500/10 via-purple-500/10 to-blue-500/10",
			iconBg: "from-blue-500 to-blue-600",
			iconShadow: "shadow-blue-500/25 hover:shadow-blue-500/30",
			ring: "border-blue-500/20 hover:border-blue-500/40",
			dot: "bg-blue-400",
			glow: "bg-blue-500/20",
			particle1: "bg-blue-400/20",
			particle2: "bg-purple-400/20",
			particle3: "bg-blue-400/30",
			particle4: "bg-indigo-400/20",
		},
		success: {
			gradient: "from-green-500/10 via-emerald-500/10 to-green-500/10",
			iconBg: "from-green-500 to-emerald-600",
			iconShadow: "shadow-green-500/25 hover:shadow-green-500/30",
			ring: "border-green-500/20 hover:border-green-500/40",
			dot: "bg-green-400",
			glow: "bg-green-500/20",
			particle1: "bg-green-400/20",
			particle2: "bg-emerald-400/20",
			particle3: "bg-green-400/30",
			particle4: "bg-teal-400/20",
		},
		info: {
			gradient: "from-gray-500/10 via-slate-500/10 to-gray-500/10",
			iconBg: "from-gray-500 to-slate-600",
			iconShadow: "shadow-gray-500/25 hover:shadow-gray-500/30",
			ring: "border-gray-500/20 hover:border-gray-500/40",
			dot: "bg-gray-400",
			glow: "bg-gray-500/20",
			particle1: "bg-gray-400/20",
			particle2: "bg-slate-400/20",
			particle3: "bg-gray-400/30",
			particle4: "bg-zinc-400/20",
		},
	};

	const styles = variantStyles[variant];

	return (
		<div
			className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900/80 dark:to-gray-900/40"
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
		>
			{/* Animated background gradient */}
			<div className="absolute inset-0 opacity-30">
				<div
					className={`absolute inset-0 bg-gradient-to-r ${styles.gradient} transition-transform duration-[3000ms] ease-in-out ${isHovered ? "translate-x-0" : "-translate-x-full"}`}
				/>
			</div>

			{/* Floating particles effect */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div
					className={`absolute top-1/4 left-1/4 w-2 h-2 ${styles.particle1} rounded-full animate-float-slow`}
				/>
				<div
					className={`absolute top-1/3 right-1/3 w-1.5 h-1.5 ${styles.particle2} rounded-full animate-float-medium`}
				/>
				<div
					className={`absolute bottom-1/3 left-1/3 w-1 h-1 ${styles.particle3} rounded-full animate-float-fast`}
				/>
				<div
					className={`absolute top-1/2 right-1/4 w-2 h-2 ${styles.particle4} rounded-full animate-float-slow`}
				/>
			</div>

			<div className="relative flex flex-col items-center justify-center py-16 px-6 text-center">
				{/* Animated icon container */}
				<div className="relative mb-6 group">
					{/* Outer ring with pulse */}
					<div
						className={`absolute inset-0 w-20 h-20 -m-2 rounded-full ${styles.glow} animate-ping-slow`}
					/>

					{/* Middle ring */}
					<div
						className={`absolute inset-0 w-20 h-20 -m-2 rounded-full border-2 ${styles.ring} transition-all duration-500 ${isHovered ? "scale-110" : "scale-100"}`}
					/>

					{/* Icon container */}
					<div
						className={`relative w-16 h-16 rounded-xl bg-gradient-to-br ${styles.iconBg} flex items-center justify-center shadow-lg ${styles.iconShadow} transition-all duration-300 ${isHovered ? "scale-110 rotate-3 shadow-xl" : "scale-100 rotate-0"}`}
					>
						<div
							className={`text-white transition-transform duration-300 ${isHovered ? "scale-110" : "scale-100"}`}
						>
							{icon}
						</div>
					</div>

					{/* Decorative dot */}
					<div
						className={`absolute -top-1 -right-1 w-3 h-3 ${styles.dot} rounded-full border-2 border-white dark:border-gray-900 transition-all duration-300 ${isHovered ? "scale-110" : "scale-100"}`}
					/>
				</div>

				{/* Text content */}
				<div className="space-y-3">
					<h3
						className={`text-xl font-semibold text-gray-900 dark:text-white transition-all duration-300 ${isHovered ? "tracking-wide" : "tracking-normal"}`}
					>
						{title}
					</h3>

					<p className="max-w-sm text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
						{description}
					</p>
				</div>

				{/* CTA Button */}
				{action && (
					<div className="mt-8 relative group/btn">
						{/* Button glow effect */}
						<div
							className={`absolute inset-0 ${styles.glow} rounded-lg blur-xl transition-all duration-300 ${isHovered ? "opacity-100 scale-110" : "opacity-0 scale-100"}`}
						/>

						<Button
							onClick={action.onClick}
							size="3"
							className="relative px-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
						>
							<span className="flex items-center gap-2">
								{action.icon && (
									<span
										className={`transition-transform duration-300 ${isHovered ? "rotate-12" : "rotate-0"}`}
									>
										{action.icon}
									</span>
								)}
								<span>{action.label}</span>
								<svg
									className={`w-4 h-4 transition-all duration-300 ${isHovered ? "translate-x-1 opacity-100" : "translate-x-0 opacity-0"}`}
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<title>Arrow</title>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13 7l5 5m0 0l-5 5m5-5H6"
									/>
								</svg>
							</span>
						</Button>
					</div>
				)}

				{/* Feature hints */}
				{features && features.length > 0 && (
					<div
						className={`mt-8 flex items-center gap-6 text-xs text-gray-400 transition-all duration-500 ${isHovered ? "opacity-100 translate-y-0" : "opacity-60 translate-y-2"}`}
					>
						{features.map((feature) => (
							<span key={feature} className="flex items-center gap-1.5">
								<svg
									className="w-3.5 h-3.5 text-green-500"
									fill="currentColor"
									viewBox="0 0 20 20"
								>
									<title>Check</title>
									<path
										fillRule="evenodd"
										d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
										clipRule="evenodd"
									/>
								</svg>
								{feature}
							</span>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export default EmptyState;
