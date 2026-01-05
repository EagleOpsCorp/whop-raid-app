"use client";

import { useState, useEffect } from "react";

export interface CountdownTime {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
	isEnded: boolean;
	totalSeconds: number;
}

function calculateTimeLeft(endDate: number): CountdownTime {
	const difference = endDate - Date.now();

	if (difference <= 0) {
		return {
			days: 0,
			hours: 0,
			minutes: 0,
			seconds: 0,
			isEnded: true,
			totalSeconds: 0,
		};
	}

	const totalSeconds = Math.floor(difference / 1000);

	return {
		days: Math.floor(difference / (1000 * 60 * 60 * 24)),
		hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
		minutes: Math.floor((difference / 1000 / 60) % 60),
		seconds: Math.floor((difference / 1000) % 60),
		isEnded: false,
		totalSeconds,
	};
}

export function useCountdown(endDate: number): CountdownTime {
	const [timeLeft, setTimeLeft] = useState<CountdownTime>(() =>
		calculateTimeLeft(endDate),
	);

	useEffect(() => {
		// Update immediately
		setTimeLeft(calculateTimeLeft(endDate));

		// Then update every second
		const timer = setInterval(() => {
			const newTimeLeft = calculateTimeLeft(endDate);
			setTimeLeft(newTimeLeft);

			// Clear interval if ended
			if (newTimeLeft.isEnded) {
				clearInterval(timer);
			}
		}, 1000);

		return () => clearInterval(timer);
	}, [endDate]);

	return timeLeft;
}

// Format countdown as string
export function formatCountdown(time: CountdownTime): string {
	if (time.isEnded) {
		return "Ended";
	}

	const parts: string[] = [];

	if (time.days > 0) {
		parts.push(`${time.days}d`);
	}
	if (time.hours > 0 || time.days > 0) {
		parts.push(`${time.hours}h`);
	}
	if (time.minutes > 0 || time.hours > 0 || time.days > 0) {
		parts.push(`${time.minutes}m`);
	}
	parts.push(`${time.seconds}s`);

	return parts.join(" ");
}

export default useCountdown;
