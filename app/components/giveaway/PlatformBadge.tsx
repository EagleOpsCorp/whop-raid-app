"use client";

import type { Platform } from "@/lib/taskTypes";
import { PLATFORM_INFO } from "@/lib/taskTypes";

interface PlatformBadgeProps {
	platform: Platform;
	size?: "sm" | "md";
}

export function PlatformBadge({ platform, size = "sm" }: PlatformBadgeProps) {
	const info = PLATFORM_INFO[platform];

	const sizeClasses = {
		sm: "text-xs px-2 py-0.5",
		md: "text-sm px-3 py-1",
	};

	return (
		<span
			className={`inline-flex items-center rounded-full font-medium ${sizeClasses[size]} ${info.color} ${info.bgColor}`}
		>
			{info.label}
		</span>
	);
}

export default PlatformBadge;
