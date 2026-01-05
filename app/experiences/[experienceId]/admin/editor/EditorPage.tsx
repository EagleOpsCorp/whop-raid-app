import { useState } from "react";
import { useCurrentGiveaway, useTasks, type Task } from "@/hooks/useDatabase";

import { EditorLayout } from "./EditorLayout";
import {
	useEditorContext,
	type GiveawayFormState,
	type EditorStep,
} from "./EditorContext";
import { EditorTopBar } from "./components/EditorTopBar";
import { EditorSidebar } from "./components/EditorSidebar";
import { EditorFooter } from "./components/EditorFooter";
import { SetupSection } from "./components/sections/SetupSection";
import { EntryMethodsSection } from "./components/sections/EntryMethodsSection";
import { PrizeSection } from "./components/sections/PrizeSection";
import { DesignSection } from "./components/sections/DesignSection";
import { useGiveawayActions } from "./hooks/useGiveawayActions";

interface EditorPageProps {
	experienceId: string;
	companyId: string;
	userId: string;
	onExit?: () => void;
}

export function EditorPage({
	experienceId,
	companyId,
	userId,
	onExit,
}: EditorPageProps) {
	const { data: giveaway } = useCurrentGiveaway(experienceId);
	const { data: tasks } = useTasks(giveaway?._id);
	const [isSaving, setIsSaving] = useState(false);

	// Build initial form state from existing giveaway
	const initialFormState: Partial<GiveawayFormState> | undefined =
		giveaway && tasks
			? {
					title: giveaway.title,
					description: giveaway.description ?? "",
					imageUrl: giveaway.imageUrl ?? "",
					prize: giveaway.prize,
					prizeType: giveaway.prizeType ?? "custom",
					prizeAmount: giveaway.prizeAmount ?? 0,
					prizeImageUrl:
						giveaway.prizeType === "money"
							? "/coin.json"
							: (giveaway.imageUrl ?? ""),
					numberOfWinners: giveaway.numberOfWinners ?? 1,
					endDate: new Date(giveaway.endDate).toISOString().slice(0, 16),
					draftTasks: tasks.map((t: Task) => ({
						id: t._id,
						title: t.title,
						type: t.type,
						config: t.config,
						entries: t.entries,
						isRequired: t.isRequired,
						order: t.order,
					})),
				}
			: undefined;

	return (
		<EditorLayout
			giveawayId={giveaway?._id}
			initialFormState={initialFormState}
			sidebar={<EditorSidebar />}
			topBar={
				<EditorTopBarWrapper
					experienceId={experienceId}
					companyId={companyId}
					userId={userId}
					isSaving={isSaving}
					setIsSaving={setIsSaving}
					status={giveaway?.status ?? "new"}
					onExit={onExit}
				/>
			}
			footer={
				<EditorFooterWrapper
					experienceId={experienceId}
					companyId={companyId}
					userId={userId}
					status={giveaway?.status ?? "new"}
					onExit={onExit}
				/>
			}
		>
			<EditorContentRouter
				experienceId={experienceId}
				companyId={companyId}
				userId={userId}
			/>
		</EditorLayout>
	);
}

// Wrapper for Footer to allow using hooks that need context/props
function EditorFooterWrapper(props: {
	experienceId: string;
	companyId: string;
	userId: string;
	status: "draft" | "active" | "ended" | "cancelled" | "new";
	onExit?: () => void;
}) {
	return <EditorFooter {...props} />;
}

interface EditorTopBarWrapperProps {
	experienceId: string;
	companyId: string;
	userId: string;
	isSaving: boolean;
	setIsSaving: (saving: boolean) => void;
	status: "draft" | "active" | "ended" | "cancelled" | "new";
	onExit?: () => void;
}

function EditorTopBarWrapper({
	experienceId,
	companyId,
	userId,
	setIsSaving,
	status,
	onExit,
}: EditorTopBarWrapperProps) {
	const {
		handleSaveDraft,
		handlePublish,
		isSaving: hookIsSaving,
	} = useGiveawayActions({
		experienceId,
		companyId,
		userId,
		status,
		onExit,
	});

	return (
		<EditorTopBar
			onSaveDraft={handleSaveDraft}
			onPublish={handlePublish}
			onExit={onExit}
			isSaving={hookIsSaving}
			status={status}
		/>
	);
}

function EditorContentRouter({
	experienceId,
	companyId,
}: { experienceId: string; companyId: string; userId: string }) {
	const { currentStep } = useEditorContext();

	const sections: Record<EditorStep, React.ReactNode> = {
		setup: <SetupSection />,
		entries: <EntryMethodsSection experienceId={experienceId} />,
		prize: <PrizeSection companyId={companyId} />,
		design: <DesignSection />,
	};

	return <>{sections[currentStep]}</>;
}

export default EditorPage;
