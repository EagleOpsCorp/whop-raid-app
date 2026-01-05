"use client";

import { useEffect, useRef } from "react";
import { useUpsertExperience } from "@/hooks/useDatabase";

interface ExperienceInitializerProps {
	experienceId: string;
	companyId: string;
	companyName?: string;
	children: React.ReactNode;
}

export default function ExperienceInitializer({
	experienceId,
	companyId,
	companyName,
	children,
}: ExperienceInitializerProps) {
	const upsertExperience = useUpsertExperience();
	const initialized = useRef(false);

	useEffect(() => {
		if (experienceId && companyId && !initialized.current) {
			initialized.current = true;
			upsertExperience.mutate({
				experienceId,
				companyId,
				name: companyName,
			});
		}
	}, [experienceId, companyId, companyName, upsertExperience]);

	return <>{children}</>;
}
