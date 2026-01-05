import { useCallback, useState } from "react";
import {
	useCreateGiveaway,
	useUpdateGiveaway,
	useSyncTasks,
} from "@/hooks/useDatabase";
import { useEditorContext } from "../EditorContext";
import { toast } from "sonner";

interface UseGiveawayActionsProps {
	experienceId: string;
	companyId: string;
	userId: string;
	status: "draft" | "active" | "ended" | "cancelled" | "new";
	onExit?: () => void;
}

export function useGiveawayActions({
	experienceId,
	companyId,
	userId,
	status,
	onExit,
}: UseGiveawayActionsProps) {
	const { formState, giveawayId, setIsDirty } = useEditorContext();
	const createGiveawayMutation = useCreateGiveaway();
	const updateGiveawayMutation = useUpdateGiveaway();
	const syncTasksMutation = useSyncTasks();
	const [isSaving, setIsSaving] = useState(false);

	const handleSaveDraft = useCallback(async () => {
		if (!formState.title) {
			toast.error("Please enter a raid name");
			return;
		}

		setIsSaving(true);
		try {
			const endDateTimestamp = new Date(formState.endDate).getTime();
			let targetGiveawayId = giveawayId;

			if (giveawayId) {
				await updateGiveawayMutation.mutateAsync({
					id: giveawayId,
					title: formState.title,
					description: formState.description || undefined,
					imageUrl: formState.imageUrl || undefined,
					prize: formState.prize || "TBD",
					prizeType: formState.prizeType,
					prizeAmount: formState.prizeAmount || undefined,
					numberOfWinners: formState.numberOfWinners,
					endDate: endDateTimestamp,
				});
				toast.success("Draft saved!");
			} else {
				const newGiveaway = await createGiveawayMutation.mutateAsync({
					experienceId,
					companyId,
					title: formState.title,
					description: formState.description || undefined,
					imageUrl: formState.imageUrl || undefined,
					prize: formState.prize || "TBD",
					prizeType: formState.prizeType,
					prizeAmount: formState.prizeAmount || undefined,
					numberOfWinners: formState.numberOfWinners ?? 1,
					endDate: endDateTimestamp,
					createdBy: userId,
				});
				targetGiveawayId = newGiveaway._id;
				toast.success("Raid created!");
			}

			if (targetGiveawayId) {
				await syncTasksMutation.mutateAsync({
					giveawayId: targetGiveawayId,
					tasks: formState.draftTasks.map((t) => ({
						experienceId,
						title: t.title,
						type: t.type,
						config: t.config,
						entries: t.entries,
						isRequired: t.isRequired,
						order: t.order,
					})),
				});
			}

			setIsDirty(false);
		} catch (error) {
			console.error(error);
			toast.error(error instanceof Error ? error.message : "Failed to save");
		} finally {
			setIsSaving(false);
		}
	}, [
		formState,
		giveawayId,
		experienceId,
		companyId,
		userId,
		createGiveawayMutation,
		updateGiveawayMutation,
		syncTasksMutation,
		setIsDirty,
	]);

	const handlePublish = useCallback(async () => {
		if (!formState.title) {
			toast.error("Please enter a raid name");
			return;
		}
		if (!formState.prize) {
			toast.error("Please add a prize");
			return;
		}

		setIsSaving(true);
		try {
			const endDateTimestamp = new Date(formState.endDate).getTime();
			let targetGiveawayId = giveawayId;

			if (giveawayId) {
				// Update first
				await updateGiveawayMutation.mutateAsync({
					id: giveawayId,
					title: formState.title,
					description: formState.description || undefined,
					imageUrl: formState.imageUrl || undefined,
					prize: formState.prize,
					prizeType: formState.prizeType,
					prizeAmount: formState.prizeAmount || undefined,
					numberOfWinners: formState.numberOfWinners,
					endDate: endDateTimestamp,
				});

				// Activate if in draft or new
				if (status === "draft" || status === "new") {
					await updateGiveawayMutation.mutateAsync({
						id: giveawayId,
						status: "active",
					});
					toast.success("Raid is now live!");
				} else {
					toast.success("Raid updated!");
				}
			} else {
				// Create and activate
				const newGiveaway = await createGiveawayMutation.mutateAsync({
					experienceId,
					companyId,
					title: formState.title,
					description: formState.description || undefined,
					imageUrl: formState.imageUrl || undefined,
					prize: formState.prize,
					prizeType: formState.prizeType,
					prizeAmount: formState.prizeAmount || undefined,
					numberOfWinners: formState.numberOfWinners ?? 1,
					endDate: endDateTimestamp,
					createdBy: userId,
				});
				targetGiveawayId = newGiveaway._id;
				await updateGiveawayMutation.mutateAsync({
					id: newGiveaway._id,
					status: "active",
				});
				toast.success("Raid is now live!");
			}

			if (targetGiveawayId) {
				await syncTasksMutation.mutateAsync({
					giveawayId: targetGiveawayId,
					tasks: formState.draftTasks.map((t) => ({
						experienceId,
						title: t.title,
						type: t.type,
						config: t.config,
						entries: t.entries,
						isRequired: t.isRequired,
						order: t.order,
					})),
				});
			}

			setIsDirty(false);
			if (onExit) onExit();
		} catch (error) {
			console.error(error);
			toast.error(error instanceof Error ? error.message : "Failed to publish");
		} finally {
			setIsSaving(false);
		}
	}, [
		formState,
		giveawayId,
		status,
		experienceId,
		companyId,
		userId,
		createGiveawayMutation,
		updateGiveawayMutation,
		syncTasksMutation,
		setIsDirty,
		onExit,
	]);

	return {
		handleSaveDraft,
		handlePublish,
		isSaving,
	};
}
