"use client";

import { useState, useMemo, type ReactNode } from "react";
import { useTasks } from "@/hooks/useDatabase";
import { z } from "zod";
import {
	EditorContext,
	EDITOR_STEPS,
	defaultFormState,
	generateTaskId,
	type EditorStep,
	type GiveawayFormState,
	type StepValidation,
	type DraftTask,
	type EditorContextType,
} from "./EditorContext";

interface EditorLayoutProps {
	children: ReactNode;
	sidebar: ReactNode;
	topBar: ReactNode;
	footer: ReactNode;
	giveawayId?: string;
	initialFormState?: Partial<GiveawayFormState>;
}

// Validation Schemas
const setupSchema = z
	.object({
		title: z.string().min(1, "Raid name is required"),
		startDate: z.string().optional(),
		endDate: z.string().min(1, "End date is required"),
		numberOfWinners: z.number().min(1).max(50),
		timezone: z.string().optional(),
	})
	.refine(
		(data) => {
			if (data.startDate && data.endDate) {
				const start = new Date(data.startDate);
				const end = new Date(data.endDate);
				return end > start;
			}
			return true;
		},
		{
			path: ["endDate"],
		},
	);

const prizeSchema = z
	.object({
		prize: z.string().optional(),
		prizeType: z.enum(["custom", "money"]),
		prizeAmount: z.number().optional(),
		numberOfWinners: z.number().optional(),
		ledgerBalance: z
			.object({
				amount: z.number(),
				currency: z.string(),
			})
			.nullable()
			.optional(),
	})
	.superRefine((data, ctx) => {
		if (data.prizeType === "custom") {
			if (!data.prize || data.prize.length === 0) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Prize name is required",
					path: ["prize"],
				});
			}
		}
		if (data.prizeType === "money") {
			if (!data.prizeAmount || data.prizeAmount <= 0) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Prize amount must be greater than 0",
					path: ["prizeAmount"],
				});
			}
			// Validate against ledger balance if available
			if (data.ledgerBalance && data.prizeAmount) {
				const totalAmount = data.prizeAmount * (data.numberOfWinners || 1);
				if (totalAmount > data.ledgerBalance.amount) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: `Total prize cost ($${totalAmount.toFixed(2)}) exceeds wallet balance (${data.ledgerBalance.currency.toUpperCase()} ${data.ledgerBalance.amount.toFixed(2)})`,
						path: ["prizeAmount"],
					});
				}
			}
		}
	});

// Step validation functions
function validateStep(
	step: EditorStep,
	formState: GiveawayFormState,
	taskCount: number,
): StepValidation {
	const errors: string[] = [];

	switch (step) {
		case "setup": {
			const result = setupSchema.safeParse(formState);
			if (!result.success) {
				result.error.issues.forEach((err) => {
					errors.push(err.message);
				});
			}
			break;
		}
		case "entries":
			if (taskCount === 0) {
				errors.push("At least one entry method is required");
			}
			break;
		case "prize": {
			const result = prizeSchema.safeParse(formState);
			if (!result.success) {
				result.error.issues.forEach((err) => {
					errors.push(err.message);
				});
			}
			break;
		}
		case "design":
			// Design is optional
			break;
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
}

export function EditorLayout({
	children,
	sidebar,
	topBar,
	footer,
	giveawayId,
	initialFormState,
}: EditorLayoutProps) {
	const [currentStep, setCurrentStep] = useState<EditorStep>("setup");
	const [formState, setFormState] = useState<GiveawayFormState>({
		...defaultFormState,
		...initialFormState,
	});
	const [isDirty, setIsDirty] = useState(false);

	// Fetch DB tasks to validate entries step if editing an existing giveaway
	const { data: dbTasks } = useTasks(giveawayId ?? undefined);

	// Calculate total task count (either from DB or local drafts)
	const taskCount = giveawayId
		? (dbTasks?.length ?? 0)
		: formState.draftTasks.length;

	// Get validation for a specific step
	const getStepValidation = (step: EditorStep): StepValidation => {
		return validateStep(step, formState, taskCount);
	};

	// Calculate the highest step the user can access
	const getHighestAccessibleStep = useMemo(() => {
		return () => {
			for (let i = 0; i < EDITOR_STEPS.length; i++) {
				const step = EDITOR_STEPS[i];
				const validation = validateStep(step, formState, taskCount);
				if (!validation.isValid) {
					return i; // Can access up to and including this step (to fix errors)
				}
			}
			return EDITOR_STEPS.length - 1; // All steps valid, can access any
		};
	}, [formState, taskCount]);

	// Check if user can navigate to a specific step
	const canNavigateToStep = (step: EditorStep): boolean => {
		const targetIndex = EDITOR_STEPS.indexOf(step);
		const highestAccessible = getHighestAccessibleStep();
		// Can navigate to any step up to and including the first invalid one
		return targetIndex <= highestAccessible;
	};

	// Wrapped setCurrentStep that enforces validation
	const handleSetCurrentStep = (step: EditorStep) => {
		if (canNavigateToStep(step)) {
			setCurrentStep(step);
		}
	};

	// Draft task management functions
	const addDraftTask = (task: Omit<DraftTask, "id" | "order">) => {
		setFormState((prev) => ({
			...prev,
			draftTasks: [
				...prev.draftTasks,
				{
					...task,
					id: generateTaskId(),
					order: prev.draftTasks.length,
				},
			],
		}));
		setIsDirty(true);
	};

	const updateDraftTask = (id: string, updates: Partial<DraftTask>) => {
		setFormState((prev) => ({
			...prev,
			draftTasks: prev.draftTasks.map((t) =>
				t.id === id ? { ...t, ...updates } : t,
			),
		}));
		setIsDirty(true);
	};

	const removeDraftTask = (id: string) => {
		setFormState((prev) => ({
			...prev,
			draftTasks: prev.draftTasks.filter((t) => t.id !== id),
		}));
		setIsDirty(true);
	};

	const reorderDraftTasks = (taskIds: string[]) => {
		setFormState((prev) => {
			const taskMap = new Map(prev.draftTasks.map((t) => [t.id, t]));
			const reordered = taskIds
				.map((id, index) => {
					const task = taskMap.get(id);
					return task ? { ...task, order: index } : null;
				})
				.filter((t): t is DraftTask => t !== null);
			return { ...prev, draftTasks: reordered };
		});
		setIsDirty(true);
	};

	const contextValue: EditorContextType = {
		currentStep,
		setCurrentStep: handleSetCurrentStep,
		formState,
		setFormState: (newState) => {
			setFormState(newState);
			setIsDirty(true);
		},
		giveawayId: giveawayId ?? null,
		isEditing: !!giveawayId,
		isDirty,
		setIsDirty,
		canNavigateToStep,
		getStepValidation,
		getHighestAccessibleStep,
		addDraftTask,
		updateDraftTask,
		removeDraftTask,
		reorderDraftTasks,
	};

	return (
		<EditorContext.Provider value={contextValue}>
			<div className="flex flex-col h-screen bg-gray-50 dark:bg-[#111]">
				{/* Top Bar */}
				<div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111]">
					{topBar}
				</div>

				{/* Main Content Area */}
				<div className="flex-1 flex overflow-hidden">
					{/* Sidebar */}
					<div className="w-56 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111] overflow-y-auto">
						{sidebar}
					</div>

					{/* Right Column (Content + Footer) */}
					<div className="flex-1 flex flex-col min-w-0">
						{/* Center Content */}
						<div className="flex-1 overflow-y-auto">
							<div className="max-w-2xl mx-auto px-6 py-8">{children}</div>
						</div>

						{/* Footer */}
						<div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111]">
							{footer}
						</div>
					</div>
				</div>
			</div>
		</EditorContext.Provider>
	);
}

export default EditorLayout;
