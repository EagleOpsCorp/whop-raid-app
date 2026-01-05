"use client";

import ExperienceInitializer from "@/app/components/ExperienceInitializer";
import { GiveawayView } from "./components/GiveawayView";

interface MemberClientWrapperProps {
	experienceId: string;
	companyId: string;
	companyName?: string;
	userId?: string;
	companyLogo?: string;
}

export default function MemberClientWrapper({
	experienceId,
	companyId,
	companyName,
	userId,
}: MemberClientWrapperProps) {
	return (
		<ExperienceInitializer
			experienceId={experienceId}
			companyId={companyId}
			companyName={companyName}
		>
			<div className="container mx-auto px-3 sm:px-6 py-3 sm:py-6 max-w-2xl">
				{userId ? (
					<GiveawayView experienceId={experienceId} userId={userId} />
				) : (
					<div className="text-center py-12">
						<p className="text-gray-500">Please sign in to participate</p>
					</div>
				)}
			</div>
		</ExperienceInitializer>
	);
}