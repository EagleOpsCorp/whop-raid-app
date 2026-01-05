"use client";

import { useCountdown } from "@/hooks/useCountdown";

interface CountdownTimerProps {
	endDate: number;
	size?: "sm" | "md" | "lg";
}

export function CountdownTimer({ endDate, size = "md" }: CountdownTimerProps) {
	const { days, hours, minutes, seconds, isEnded } = useCountdown(endDate);

	if (isEnded) {
		return (
			<div className="text-center">
				<p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
					Giveaway Ended
				</p>
			</div>
		);
	}

	const sizeClasses = {
		sm: {
			container: "gap-2",
			box: "w-12 h-12",
			number: "text-lg",
			label: "text-[10px]",
		},
		md: {
			container: "gap-3",
			box: "w-16 h-16",
			number: "text-2xl",
			label: "text-xs",
		},
		lg: {
			container: "gap-4",
			box: "w-20 h-20",
			number: "text-3xl",
			label: "text-sm",
		},
	};

	const classes = sizeClasses[size];

	return (
		<div className={`flex justify-center ${classes.container}`}>
			<TimeBox value={days} label="Days" classes={classes} />
			<TimeBox value={hours} label="Hours" classes={classes} />
			<TimeBox value={minutes} label="Min" classes={classes} />
			<TimeBox value={seconds} label="Sec" classes={classes} />
		</div>
	);
}

interface TimeBoxProps {
	value: number;
	label: string;
	classes: {
		box: string;
		number: string;
		label: string;
	};
}

function TimeBox({ value, label, classes }: TimeBoxProps) {
	return (
		<div className="flex flex-col items-center">
			<div
				className={`${classes.box} bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center`}
			>
				<span
					className={`${classes.number} font-bold text-gray-900 dark:text-white`}
				>
					{value.toString().padStart(2, "0")}
				</span>
			</div>
			<span
				className={`${classes.label} text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider`}
			>
				{label}
			</span>
		</div>
	);
}

export default CountdownTimer;
