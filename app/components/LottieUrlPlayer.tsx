"use client";

import { useEffect, useState } from "react";
import Lottie from "lottie-react";

interface LottieUrlPlayerProps {
	src: string;
	className?: string;
}

export function LottieUrlPlayer({ src, className }: LottieUrlPlayerProps) {
	const [animationData, setAnimationData] = useState<unknown>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		let isMounted = true;
		
		const fetchLottie = async () => {
			try {
				const response = await fetch(src);
				if (!response.ok) throw new Error("Failed to fetch Lottie JSON");
				const data = await response.json();
				if (isMounted) {
					setAnimationData(data);
				}
			} catch (err) {
				console.error("Error loading Lottie:", err);
				if (isMounted) setError(true);
			}
		};

		if (src) {
			fetchLottie();
		}

		return () => {
			isMounted = false;
		};
	}, [src]);

	if (error || !animationData) return null;

	return (
		<Lottie 
			animationData={animationData} 
			loop={true} 
			className={className} 
		/>
	);
}
