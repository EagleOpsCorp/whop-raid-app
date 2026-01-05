"use client";

import Lottie from "lottie-react";
import coinAnimation from "@/public/coin.json";
import { LottieUrlPlayer } from "@/app/components/LottieUrlPlayer";

interface PrizeVisualProps {
	imageUrl?: string;
	prizeType?: "custom" | "money";
	className?: string; // Should handle width/height/aspect/bg
}

export function PrizeVisual({ imageUrl, prizeType, className = "" }: PrizeVisualProps) {
	// 1. User uploaded image or Lottie
	if (imageUrl) {
		if (imageUrl.endsWith(".json")) {
			return (
				<div className={`bg-gray-900 ${className}`}>
					<LottieUrlPlayer src={imageUrl} className="w-full h-full object-cover" />
				</div>
			);
		}

		// eslint-disable-next-line @next/next/no-img-element
		return (
			<img
				src={imageUrl}
				alt="Cover"
				className={`w-full h-full object-cover object-center ${className}`}
			/>
		);
	}

	// 2. Default animation for money prizes
	if (prizeType === "money") {
		return (
			<div className={`w-full h-full flex items-center justify-center bg-gray-50 dark:bg-white/5 overflow-hidden ${className}`}>
				<div className="h-3/4 aspect-square">
					<Lottie animationData={coinAnimation} loop={true} className="w-full h-full" />
				</div>
			</div>
		);
	}

	// 3. Fallback placeholder
	return (
		<div className={`w-full h-full flex items-center justify-center bg-gray-200 dark:bg-white/10 ${className}`}>
			<svg className="w-12 h-12 text-gray-400 dark:text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
			</svg>
		</div>
	);
}
