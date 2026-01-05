"use client";

import { Text } from "frosted-ui";
import { useEditorContext, EDITOR_STEPS } from "../EditorContext";
import { toast } from "sonner";
import { useGiveawayActions } from "../hooks/useGiveawayActions";
import {
	ArrowLeft16,
	ArrowRight16,
	Rocket16,
	ExclamationCircle16,
	CheckmarkCircleFilled16,
} from "@frosted-ui/icons";

const stepLabels: Record<string, string> = {
	setup: "Setup",
	entries: "Entry Methods",
	prize: "Prize",
	design: "Design",
};

interface EditorFooterProps {
	experienceId: string;
	companyId: string;
	userId: string;
	status: "draft" | "active" | "ended" | "cancelled" | "new";
	onExit?: () => void;
}

export function EditorFooter({
	experienceId,
	companyId,
	userId,
	status,
	onExit,
}: EditorFooterProps) {
	const { currentStep, setCurrentStep, formState, getStepValidation } =
		useEditorContext();

	const actions = useGiveawayActions({
		experienceId,
		companyId,
		userId,
		status,
		onExit,
	});

	const currentIndex = EDITOR_STEPS.indexOf(currentStep);
	const isFirstStep = currentIndex === 0;
	const isLastStep = currentIndex === EDITOR_STEPS.length - 1;
	const progress = ((currentIndex + 1) / EDITOR_STEPS.length) * 100;

	const currentStepValidation = getStepValidation(currentStep);

	const handlePrevious = () => {
		if (!isFirstStep) {
			setCurrentStep(EDITOR_STEPS[currentIndex - 1]);
		}
	};

	const handleNext = async () => {
		if (!currentStepValidation.isValid) {
			toast.error(
				currentStepValidation.errors[0] ||
					"Please complete this step before continuing",
			);
			return;
		}

		if (isLastStep) {
			await actions.handlePublish();
			return;
		}

		setCurrentStep(EDITOR_STEPS[currentIndex + 1]);
	};

	const getCompletionStatus = (): {
		completed: number;
		total: number;
		items: string[];
	} => {
		const items: string[] = [];
		let completed = 0;
		const total = 5;

		if (formState.title) completed++;
		else items.push("Raid name");

		if (formState.endDate) completed++;
		else items.push("End date");

		if (formState.prize) completed++;
		else items.push("Prize");

		completed++;
		completed++;

		return { completed, total, items };
	};

	const { completed, total } = getCompletionStatus();

	return (
		<div className="relative">
			{/* Top border with gradient */}
			<div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700/50 to-transparent" />

			{/* Background */}
			<div className="absolute inset-0 bg-gradient-to-t from-white/95 dark:from-gray-900/95 to-gray-50/80 dark:to-gray-900/80 backdrop-blur-xl" />

			<div className="relative px-5 py-4">
				{/* Progress section */}
				<div className="mb-4">
					<div className="flex items-center justify-between mb-2">
						<div className="flex items-center gap-3">
							{/* Step dots */}
							<div className="flex items-center gap-1.5">
								{EDITOR_STEPS.map((step, index) => (
									<div
										key={step}
										className={`w-2 h-2 rounded-full transition-all duration-300 ${
											index < currentIndex
												? "bg-emerald-500 dark:bg-emerald-400"
												: index === currentIndex
													? "bg-cyan-500 dark:bg-cyan-400 ring-2 ring-cyan-500/30 dark:ring-cyan-400/30"
													: "bg-gray-300 dark:bg-gray-700"
										}`}
									/>
								))}
							</div>
							<Text size="1" className="text-gray-500">
								Step {currentIndex + 1} of {EDITOR_STEPS.length}
							</Text>
						</div>

						<div className="flex items-center gap-2">
							{completed === total ? (
								<CheckmarkCircleFilled16 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
							) : null}
							<Text size="1" className={completed === total ? "text-emerald-600 dark:text-emerald-400" : "text-gray-500"}>
								{completed}/{total} fields complete
							</Text>
						</div>
					</div>

					{/* Progress bar */}
					<div className="relative h-1 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
						{/* Background glow */}
						<div
							className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 blur-sm transition-all duration-500"
							style={{ width: `${progress}%` }}
						/>
						{/* Main progress */}
						<div
							className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full transition-all duration-500"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>

				{/* Navigation buttons */}
				<div className="flex items-center justify-between">
					<button
						onClick={handlePrevious}
						disabled={isFirstStep || actions.isSaving}
						className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900/5 dark:bg-white/5 border border-gray-900/10 dark:border-white/10 hover:border-gray-900/20 dark:hover:border-white/20 hover:bg-gray-900/10 dark:hover:bg-white/10 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
					>
						<ArrowLeft16 className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white group-hover:-translate-x-0.5 transition-all duration-200" />
						<Text size="2" weight="medium" className="text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
							Previous
						</Text>
					</button>

					{/* Validation warning */}
					{!currentStepValidation.isValid && (
						<div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 animate-fade-in">
							<ExclamationCircle16 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
							<Text size="1" className="text-amber-600 dark:text-amber-400">
								Complete this step to continue
							</Text>
						</div>
					)}

					<button
						onClick={handleNext}
						disabled={actions.isSaving}
						className="group relative flex items-center gap-2 px-5 py-2.5 rounded-xl overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{/* Background */}
						<div className={`absolute inset-0 transition-all duration-200 ${
							isLastStep
								? "bg-gradient-to-r from-emerald-600 to-cyan-600 group-hover:from-emerald-500 group-hover:to-cyan-500"
								: "bg-gradient-to-r from-cyan-600 to-blue-600 group-hover:from-cyan-500 group-hover:to-blue-500"
						}`} />

						{/* Shine effect */}
						<div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />

						{/* Content */}
						<div className="relative flex items-center gap-2">
							{isLastStep ? (
								<>
									<Rocket16 className="w-4 h-4 text-white group-hover:rotate-12 transition-transform duration-200" />
									<Text size="2" weight="medium" className="text-white">
										{actions.isSaving ? "Launching..." : "Launch Raid"}
									</Text>
								</>
							) : (
								<>
									<Text size="2" weight="medium" className="text-white">
										Next: {stepLabels[EDITOR_STEPS[currentIndex + 1]]}
									</Text>
									<ArrowRight16 className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform duration-200" />
								</>
							)}
						</div>
					</button>
				</div>
			</div>
		</div>
	);
}

export default EditorFooter;
