"use client";

import { Text } from "frosted-ui";
import { useEditorContext, type EditorStep, EDITOR_STEPS } from "../EditorContext";
import {
	Gear20,
	Checklist20,
	Gift20,
	Palette20,
	Lock16,
	CheckmarkCircleFilled16,
} from "@frosted-ui/icons";

interface StepConfig {
	id: EditorStep;
	label: string;
	description: string;
	icon: React.ReactNode;
	activeGlow: string;
}

const steps: StepConfig[] = [
	{
		id: "setup",
		label: "Setup",
		description: "Raid parameters",
		icon: <Gear20 className="w-5 h-5" />,
		activeGlow: "from-cyan-500/20 to-blue-500/20",
	},
	{
		id: "entries",
		label: "Entry Methods",
		description: "Participation tasks",
		icon: <Checklist20 className="w-5 h-5" />,
		activeGlow: "from-violet-500/20 to-purple-500/20",
	},
	{
		id: "prize",
		label: "Prize",
		description: "Victory rewards",
		icon: <Gift20 className="w-5 h-5" />,
		activeGlow: "from-amber-500/20 to-orange-500/20",
	},
	{
		id: "design",
		label: "Design",
		description: "Visual identity",
		icon: <Palette20 className="w-5 h-5" />,
		activeGlow: "from-pink-500/20 to-rose-500/20",
	},
];

export function EditorSidebar() {
	const { currentStep, setCurrentStep, canNavigateToStep } = useEditorContext();

	const currentIndex = EDITOR_STEPS.indexOf(currentStep);

	return (
		<div className="relative py-6 px-3 h-full">
			{/* Background gradient */}
			<div className="absolute inset-0 bg-gradient-to-b from-gray-100/50 dark:from-gray-900/50 to-transparent pointer-events-none" />

			{/* Progress line */}
			<div className="absolute left-[27px] top-[72px] bottom-[72px] w-px bg-gray-200 dark:bg-gray-800">
				<div
					className="absolute top-0 left-0 w-full bg-gradient-to-b from-cyan-500 to-violet-500 transition-all duration-500"
					style={{ height: `${(currentIndex / (EDITOR_STEPS.length - 1)) * 100}%` }}
				/>
			</div>

			<nav className="relative space-y-2">
				{steps.map((step, index) => {
					const isActive = step.id === currentStep;
					const isCompleted = index < currentIndex;
					const isAccessible = canNavigateToStep(step.id);
					const isLocked = !isAccessible;

					return (
						<button
							key={step.id}
							onClick={() => isAccessible && setCurrentStep(step.id)}
							disabled={isLocked}
							className={`group w-full flex items-center gap-3 px-3 py-3.5 rounded-xl text-left transition-all duration-300 ${
								isLocked
									? "opacity-40 cursor-not-allowed"
									: isActive
										? "bg-gradient-to-r " + step.activeGlow + " border border-gray-900/10 dark:border-white/10"
										: "hover:bg-gray-900/5 dark:hover:bg-white/5 cursor-pointer"
							}`}
						>
							{/* Step indicator */}
							<div className="relative flex-shrink-0">
								{/* Glow for active */}
								{isActive && (
									<div className="absolute inset-0 bg-cyan-500/30 rounded-xl blur-lg animate-pulse" />
								)}

								<div
									className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
										isLocked
											? "bg-gray-200/50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-600"
											: isActive
												? "bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25"
												: isCompleted
													? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
													: "bg-gray-200/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 group-hover:bg-gray-300/80 dark:group-hover:bg-gray-700/80 group-hover:text-gray-700 dark:group-hover:text-gray-300"
									}`}
								>
									{isLocked ? (
										<Lock16 className="w-4 h-4" />
									) : isCompleted ? (
										<CheckmarkCircleFilled16 className="w-5 h-5" />
									) : (
										step.icon
									)}
								</div>
							</div>

							{/* Label and description */}
							<div className="flex-1 min-w-0">
								<Text
									size="2"
									weight="medium"
									className={`block transition-colors duration-200 ${
										isLocked
											? "text-gray-400 dark:text-gray-600"
											: isActive
												? "text-gray-900 dark:text-white"
												: isCompleted
													? "text-emerald-600 dark:text-emerald-400"
													: "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
									}`}
								>
									{step.label}
								</Text>
								<Text
									size="1"
									className={`block truncate transition-colors duration-200 ${
										isLocked
											? "text-gray-400 dark:text-gray-700"
											: isActive
												? "text-gray-600 dark:text-gray-300"
												: "text-gray-400 dark:text-gray-600 group-hover:text-gray-500"
									}`}
								>
									{step.description}
								</Text>
							</div>

							{/* Status indicator */}
							<div className="flex-shrink-0">
								{isLocked ? (
									<div className="w-6 h-6 rounded-full bg-gray-200/50 dark:bg-gray-800/50 flex items-center justify-center">
										<Lock16 className="w-3 h-3 text-gray-400 dark:text-gray-600" />
									</div>
								) : isCompleted ? (
									<div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
										<CheckmarkCircleFilled16 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
									</div>
								) : isActive ? (
									<div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center">
										<div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-pulse" />
									</div>
								) : (
									<div className="w-6 h-6 rounded-full bg-gray-200/50 dark:bg-gray-800/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
										<Text size="1" className="text-gray-500">
											{index + 1}
										</Text>
									</div>
								)}
							</div>
						</button>
					);
				})}
			</nav>

			{/* Raid readiness indicator */}
			<div className="absolute bottom-4 left-3 right-3">
				<div className="p-3 rounded-xl bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50">
					<div className="flex items-center justify-between mb-2">
						<Text size="1" className="text-gray-500">Raid Readiness</Text>
						<Text size="1" weight="medium" className="text-cyan-600 dark:text-cyan-400">
							{Math.round(((currentIndex + 1) / EDITOR_STEPS.length) * 100)}%
						</Text>
					</div>
					<div className="h-1.5 bg-gray-200 dark:bg-gray-700/50 rounded-full overflow-hidden">
						<div
							className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full transition-all duration-500"
							style={{ width: `${((currentIndex + 1) / EDITOR_STEPS.length) * 100}%` }}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

export default EditorSidebar;
