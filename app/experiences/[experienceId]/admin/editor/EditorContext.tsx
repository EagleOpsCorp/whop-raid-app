"use client";

import { createContext, useContext } from "react";

// Editor step types
export type EditorStep = "setup" | "entries" | "prize" | "design";

// Ordered list of steps for navigation
export const EDITOR_STEPS: EditorStep[] = [
	"setup",
	"entries",
	"prize",
	"design",
];

// Draft task type for local state before saving
export interface DraftTask {
	id: string; // Temporary ID for local state
	title: string;
	type: string;
	config: {
		url?: string;
		username?: string;
		secretCode?: string;
	};
	entries: number;
	isRequired: boolean;
	order: number;
}

// Form state for the giveaway
export interface GiveawayFormState {
	title: string;
	description: string;
	imageUrl: string;
	prize: string;
	prizeType: "custom" | "money";
	prizeAmount: number;
	prizeDescription: string;
	prizeValue: string;
	prizeImageUrl: string;
	numberOfWinners: number;
	startDate: string;
	endDate: string;
	timezone: string;
	// Ledger balance for validation
	ledgerBalance?: {
		amount: number;
		currency: string;
	};
	// Draft tasks stored locally until giveaway is saved
	draftTasks: DraftTask[];
}

// Step validation result
export interface StepValidation {
	isValid: boolean;
	errors: string[];
}

// Editor context
export interface EditorContextType {
	currentStep: EditorStep;
	setCurrentStep: (step: EditorStep) => void;
	formState: GiveawayFormState;
	setFormState: (
		state: GiveawayFormState | ((prev: GiveawayFormState) => GiveawayFormState),
	) => void;
	giveawayId: string | null;
	isEditing: boolean;
	isDirty: boolean;
	setIsDirty: (dirty: boolean) => void;
	// Step navigation helpers
	canNavigateToStep: (step: EditorStep) => boolean;
	getStepValidation: (step: EditorStep) => StepValidation;
	getHighestAccessibleStep: () => number;
	// Draft task helpers
	addDraftTask: (task: Omit<DraftTask, "id" | "order">) => void;
	updateDraftTask: (id: string, updates: Partial<DraftTask>) => void;
	removeDraftTask: (id: string) => void;
	reorderDraftTasks: (taskIds: string[]) => void;
}

export const EditorContext = createContext<EditorContextType | null>(null);

export function useEditorContext() {
	const context = useContext(EditorContext);
	if (!context) {
		throw new Error("useEditorContext must be used within EditorProvider");
	}
	return context;
}

export const defaultFormState: GiveawayFormState = {
	title: "",
	description: "",
	imageUrl: "/coin.json",
	prize: "",
	prizeType: "custom",
	prizeAmount: 0,
	prizeDescription: "",
	prizeValue: "",
	prizeImageUrl: "/coin.json",
	numberOfWinners: 1,
	startDate: new Date().toISOString().slice(0, 16),
	endDate: (() => {
		const date = new Date();
		date.setDate(date.getDate() + 7);
		return date.toISOString().slice(0, 16);
	})(),
	timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	draftTasks: [],
};

// Generate unique ID for draft tasks
export function generateTaskId(): string {
	return `draft_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
