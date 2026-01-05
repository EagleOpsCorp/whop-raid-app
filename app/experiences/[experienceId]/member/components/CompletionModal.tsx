"use client";

import { useState, useEffect } from "react";
import { useCompleteTask, useUserSettings } from "@/hooks/useDatabase";
import { Button } from "frosted-ui";
import toast from "react-hot-toast";
import {
	TASK_TYPES,
	type TaskType,
	type VerificationMethod,
	type Platform,
} from "@/lib/taskTypes";
import { TaskIcon } from "@/app/components/giveaway/TaskIcon";
import { EntryBadge } from "@/app/components/giveaway/EntryBadge";
import Lottie from "lottie-react";
import successAnimation from "@/public/success.json";
import Confetti from "react-confetti";

interface CompletionModalProps {
	open: boolean;
	onClose: () => void;
	task: {
		_id: string;
		title: string;
		type: string;
		config: {
			url?: string;
			username?: string;
			secretCode?: string;
			manualVerification?: boolean;
		};
		entries: number;
	};
	giveawayId: string;
	userId: string;
	experienceId: string;
}

export function CompletionModal({
	open,
	onClose,
	task,
	giveawayId,
	userId,
	experienceId,
}: CompletionModalProps) {
	const completeTaskMutation = useCompleteTask();
	const { data: userSettings } = useUserSettings(experienceId, userId);
	const [step, setStep] = useState<
		"action" | "confirm" | "link_account" | "verifying"
	>("action");
	const [secretCode, setSecretCode] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isCompleted, setIsCompleted] = useState(false);
	const [status, setStatus] = useState<
		"approved" | "pending" | "rejected" | null
	>(null);
	const [showConfetti, setShowConfetti] = useState(false);
	const [proofUrl, setProofUrl] = useState<string>("");
	const [verificationError, setVerificationError] = useState<string | null>(
		null,
	);

	const taskConfig = TASK_TYPES[task.type as TaskType];
	const actionUrl = taskConfig?.getActionUrl(task.config);
	const isSecretCode = task.type === "secret_code";
	const verificationMethod: VerificationMethod =
		taskConfig?.verificationMethod || "honor";
	const supportsAutoVerification =
		taskConfig?.supportsAutoVerification ?? false;
	const platform: Platform = taskConfig?.platform || "web";

	// Check if user has linked the required platform account
	const linkedAccount = userSettings?.linkedAccounts?.[
		platform as "twitter" | "instagram" | "tiktok"
	] as { username: string; userId: string } | undefined;
	const hasLinkedAccount = !!linkedAccount?.username;

	// Determine if this task needs manual verification (either configured or by task type)
	const isManualVerification =
		verificationMethod === "manual" ||
		task.config.manualVerification ||
		task.type === "app_review" ||
		task.type === "spotify_presave";

	// Reset state when modal opens/closes
	useEffect(() => {
		if (open) {
			setVerificationError(null);
			setStep("action");
		}
	}, [open]);

	// Initiate OAuth flow to link account
	const handleLinkAccount = () => {
		const returnUrl = window.location.href;
		const oauthUrl = `/api/oauth/${platform}?experienceId=${experienceId}&userId=${userId}&returnUrl=${encodeURIComponent(returnUrl)}`;
		window.location.href = oauthUrl;
	};

	const handleOpenLink = () => {
		if (actionUrl) {
			window.open(actionUrl, "_blank");
			// For auto-verification tasks, check if account is linked first
			if (supportsAutoVerification && verificationMethod === "oauth_auto") {
				if (!hasLinkedAccount) {
					setStep("link_account");
				} else {
					setStep("confirm");
				}
			} else {
				setStep("confirm");
			}
		}
	};

	// Verify task completion via API (for oauth_auto tasks)
	const verifyTaskCompletion = async (): Promise<{
		verified: boolean;
		error?: string;
	}> => {
		if (verificationMethod !== "oauth_auto" || !supportsAutoVerification) {
			return { verified: true };
		}

		if (!hasLinkedAccount) {
			return { verified: false, error: "Account not linked" };
		}

		try {
			// Only Twitter has auto-verification API implemented
			if (platform !== "twitter") {
				return { verified: true }; // Fall back to honor system for other platforms
			}

			const res = await fetch("/api/verify/twitter", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					experienceId,
					userId,
					taskType: task.type,
					targetUsername: task.config.username,
					targetTweetUrl: task.config.url,
				}),
			});

			const data = await res.json();

			if (data.requiresAuth) {
				return { verified: false, error: "Please link your Twitter account" };
			}

			return { verified: data.verified, error: data.error };
		} catch (error) {
			console.error("Verification error:", error);
			return { verified: false, error: "Verification failed" };
		}
	};

	const handleComplete = async () => {
		setIsSubmitting(true);
		setVerificationError(null);

		try {
			// For auto-verification tasks, verify first
			if (supportsAutoVerification && verificationMethod === "oauth_auto") {
				setStep("verifying");
				const verificationResult = await verifyTaskCompletion();

				if (!verificationResult.verified) {
					setVerificationError(
						verificationResult.error || "Could not verify task completion",
					);
					setStep("confirm");
					setIsSubmitting(false);
					return;
				}
			}

			const result = await completeTaskMutation.mutateAsync({
				giveawayId,
				taskId: task._id,
				userId,
				experienceId,
				proofUrl: proofUrl || undefined,
				secretCode: isSecretCode ? secretCode : undefined,
			});

			setStatus(result.status as "approved" | "pending" | "rejected");
			setIsCompleted(true);

			if (result.status === "approved") {
				setShowConfetti(true);
				toast.success(`+${task.entries} entries earned!`);
			} else {
				toast.success("Entry submitted for review!");
			}

			// Close after animation or delay
			setTimeout(() => {
				setShowConfetti(false);
				onClose();
				// Reset for next time
				setStep("action");
				setSecretCode("");
				setProofUrl("");
				setIsCompleted(false);
				setStatus(null);
				setVerificationError(null);
			}, 3000);
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to complete task",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleClose = () => {
		setStep("action");
		setSecretCode("");
		onClose();
	};

	if (!open) return null;

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
			<div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full">
				<div className="p-6">
					{/* Header */}
					<div className="flex items-center gap-3 mb-4">
						<TaskIcon type={task.type} />
						<div className="flex-1">
							<h3 className="font-semibold">{task.title}</h3>
							<p className="text-sm text-gray-500">{taskConfig?.description}</p>
						</div>
						<EntryBadge entries={task.entries} />
					</div>

					{/* Secret Code Input */}
					{isSecretCode && (
						<div className="mb-4">
							<label
								htmlFor="secret-code-input"
								className="block text-sm font-medium mb-2"
							>
								Enter the secret code
							</label>
							<input
								id="secret-code-input"
								type="text"
								value={secretCode}
								onChange={(e) => setSecretCode(e.target.value)}
								placeholder="Enter code..."
								className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-lg font-mono"
							/>
						</div>
					)}

					{/* Action Step */}
					{!isSecretCode && step === "action" && (
						<div className="space-y-4">
							<p className="text-sm text-gray-600 dark:text-gray-400">
								Complete this task to earn {task.entries}{" "}
								{task.entries === 1 ? "entry" : "entries"}.
							</p>

							{/* Show linked account badge if connected */}
							{hasLinkedAccount &&
								supportsAutoVerification &&
								verificationMethod === "oauth_auto" && (
									<div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
										<svg
											className="w-4 h-4"
											fill="currentColor"
											viewBox="0 0 20 20"
										>
											<title>Verified</title>
											<path
												fillRule="evenodd"
												d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
												clipRule="evenodd"
											/>
										</svg>
										<span>
											Connected as @{linkedAccount?.username} - Auto-verify
											enabled
										</span>
									</div>
								)}

							{actionUrl && (
								<Button
									variant="solid"
									color="blue"
									size="3"
									className="w-full"
									onClick={handleOpenLink}
								>
									<svg
										className="w-4 h-4 mr-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<title>Open external link</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
										/>
									</svg>
									Open Link
								</Button>
							)}

							<p className="text-xs text-gray-500 text-center">
								A new tab will open. Complete the action, then come back to
								confirm.
							</p>
						</div>
					)}

					{/* Link Account Step (for oauth_auto verification) */}
					{!isSecretCode && step === "link_account" && (
						<div className="space-y-4">
							<div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
								<svg
									className="w-10 h-10 mx-auto text-blue-500 mb-3"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Link account</title>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
									/>
								</svg>
								<p className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">
									Connect Your{" "}
									{platform.charAt(0).toUpperCase() + platform.slice(1)} Account
								</p>
								<p className="text-xs text-blue-700 dark:text-blue-400">
									Link your account to automatically verify task completion
								</p>
							</div>

							<Button
								variant="solid"
								color="blue"
								size="3"
								className="w-full"
								onClick={handleLinkAccount}
							>
								Connect {platform.charAt(0).toUpperCase() + platform.slice(1)}
							</Button>

							<button
								type="button"
								onClick={() => setStep("confirm")}
								className="w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
							>
								Skip verification (honor system)
							</button>
						</div>
					)}

					{/* Verifying Step */}
					{!isSecretCode && step === "verifying" && (
						<div className="py-8 text-center">
							<div className="w-12 h-12 mx-auto mb-4 border-4 border-blue-200 dark:border-blue-800 border-t-blue-500 rounded-full animate-spin" />
							<p className="text-sm font-medium text-gray-900 dark:text-white">
								Verifying your task completion...
							</p>
							<p className="text-xs text-gray-500 mt-1">
								Checking with{" "}
								{platform.charAt(0).toUpperCase() + platform.slice(1)} API
							</p>
						</div>
					)}

					{/* Manual Verification - File Upload */}
					{isManualVerification && !isCompleted && step === "confirm" && (
						<div className="space-y-4 mb-4">
							<div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
								<p className="text-sm text-blue-800 dark:text-blue-300 mb-2 font-medium">
									Proof Required
								</p>
								<p className="text-xs text-blue-700 dark:text-blue-400 mb-3">
									Please upload a screenshot proving you completed this task.
								</p>

								{proofUrl ? (
									<div className="relative w-full h-32 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={proofUrl}
											alt="Proof"
											className="w-full h-full object-cover"
										/>
										<button
											type="button"
											onClick={() => {
												setProofUrl("");
											}}
											className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
										>
											<svg
												className="w-4 h-4"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<title>Remove</title>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M6 18L18 6M6 6l12 12"
												/>
											</svg>
										</button>
									</div>
								) : (
									<label className="flex flex-col items-center justify-center w-full h-32 border-2 border-blue-300 dark:border-blue-700 border-dashed rounded-lg cursor-pointer bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100 dark:hover:bg-blue-900/20 transition-colors">
										<div className="flex flex-col items-center justify-center pt-5 pb-6">
											<svg
												className="w-8 h-8 mb-2 text-blue-500"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<title>Upload</title>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
												/>
											</svg>
											<p className="text-sm text-blue-600 dark:text-blue-400">
												Click to upload screenshot
											</p>
											<p className="text-xs text-gray-400 mt-1">Max 500KB</p>
										</div>
										<input
											type="file"
											className="hidden"
											accept="image/*"
											onChange={(e) => {
												const file = e.target.files?.[0];
												if (file) {
													if (file.size > 500 * 1024) {
														toast.error(
															"File details is too large. Max 500KB.",
														);
														return;
													}
													const reader = new FileReader();
													reader.onloadend = () => {
														setProofUrl(reader.result as string);
													};
													reader.readAsDataURL(file);
												}
											}}
										/>
									</label>
								)}
							</div>
						</div>
					)}

					{/* Confirm Step */}
					{!isSecretCode && step === "confirm" && (
						<div className="space-y-4">
							{/* Verification Error */}
							{verificationError && (
								<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-center">
									<svg
										className="w-8 h-8 mx-auto text-red-500 mb-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<title>Error</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
									<p className="text-sm font-medium text-red-700 dark:text-red-300">
										Verification Failed
									</p>
									<p className="text-xs text-red-600 dark:text-red-400 mt-1">
										{verificationError}
									</p>
									<p className="text-xs text-gray-500 mt-2">
										Make sure you completed the task and try again, or continue
										with honor system.
									</p>
								</div>
							)}

							{!isManualVerification && !verificationError && (
								<div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
									<svg
										className="w-8 h-8 mx-auto text-green-600 dark:text-green-400 mb-2"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<title>Confirm completion</title>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
									<p className="text-sm text-green-700 dark:text-green-300">
										Did you complete the task?
									</p>
								</div>
							)}

							<Button
								variant="solid"
								color={verificationError ? "orange" : "green"}
								size="3"
								className="w-full"
								onClick={handleComplete}
								disabled={isSubmitting || (isManualVerification && !proofUrl)}
							>
								{isSubmitting
									? "Confirming..."
									: verificationError
										? "Try Again"
										: isManualVerification
											? "Submit Proof"
											: "Yes, I completed it!"}
							</Button>

							<button
								type="button"
								onClick={() => {
									setStep("action");
									setProofUrl("");
									setVerificationError(null);
								}}
								className="w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
							>
								No, take me back
							</button>
						</div>
					)}

					{/* Secret Code Submit */}

					{/* Secret Code Submit */}
					{isSecretCode && !isCompleted && (
						<Button
							variant="solid"
							color="green"
							size="3"
							className="w-full"
							onClick={handleComplete}
							disabled={isSubmitting || !secretCode.trim()}
						>
							{isSubmitting ? "Checking..." : "Submit Code"}
						</Button>
					)}

					{/* Completion Animation */}
					{isCompleted && (
						<div className="py-4 flex flex-col items-center justify-center">
							{status === "approved" ? (
								<>
									<div className="w-32 h-32">
										<Lottie animationData={successAnimation} loop={false} />
									</div>
									<p className="mt-2 text-lg font-bold text-green-600 dark:text-green-400">
										Entries Earned!
									</p>
								</>
							) : (
								<div className="text-center">
									<div className="w-16 h-16 mx-auto mb-4 bg-yellow-100 dark:bg-yellow-900/40 rounded-full flex items-center justify-center">
										<svg
											className="w-8 h-8 text-yellow-600 dark:text-yellow-400"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<title>Pending review</title>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
											/>
										</svg>
									</div>
									<p className="text-lg font-bold text-gray-900 dark:text-white mb-1">
										Under Review
									</p>
									<p className="text-sm text-gray-500 dark:text-gray-400">
										Your proof has been submitted and will be reviewed shortly.
									</p>
								</div>
							)}
						</div>
					)}
				</div>

				{/* Confetti */}
				{showConfetti && (
					<div className="fixed inset-0 pointer-events-none z-[60]">
						<Confetti
							width={window.innerWidth}
							height={window.innerHeight}
							recycle={false}
							numberOfPieces={200}
						/>
					</div>
				)}

				{/* Footer */}
				<div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
					<button
						type="button"
						onClick={handleClose}
						className="w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	);
}

export default CompletionModal;
