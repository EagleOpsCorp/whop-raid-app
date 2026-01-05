"use client";

interface EntryBadgeProps {
	entries: number;
	size?: "sm" | "md" | "lg";
	variant?: "default" | "success";
}

export function EntryBadge({
	entries,
	size = "md",
	variant = "default",
}: EntryBadgeProps) {
	const sizeClasses = {
		sm: "text-xs px-2 py-0.5",
		md: "text-sm px-2.5 py-1",
		lg: "text-base px-3 py-1.5",
	};

	const variantClasses = {
		default:
			"bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700",
		success:
			"bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800",
	};

	return (
		<span
			className={`inline-flex items-center rounded-md font-medium ${sizeClasses[size]} ${variantClasses[variant]}`}
		>
			+{entries} {entries === 1 ? "entry" : "entries"}
		</span>
	);
}

export default EntryBadge;
