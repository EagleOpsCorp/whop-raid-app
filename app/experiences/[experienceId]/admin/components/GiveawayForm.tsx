"use client";

import { useState } from "react";
import { useCreateGiveaway, useUpdateGiveaway } from "@/hooks/useDatabase";
import { Button } from "frosted-ui";
import toast from "react-hot-toast";
import { ImageUploader } from "@/app/components/ImageUploader";

interface GiveawayFormProps {
	experienceId: string;
	companyId: string;
	userId: string;
	existingGiveaway?: {
		_id: string;
		title: string;
		description?: string;
		imageUrl?: string;
		prize: string;
		endDate: number;
		status: string;
	};
	onSuccess: () => void;
	onCancel: () => void;
}

export function GiveawayForm({
	experienceId,
	companyId,
	userId,
	existingGiveaway,
	onSuccess,
	onCancel,
}: GiveawayFormProps) {
	const createGiveawayMutation = useCreateGiveaway();
	const updateGiveawayMutation = useUpdateGiveaway();

	const [title, setTitle] = useState(existingGiveaway?.title ?? "");
	const [description, setDescription] = useState(
		existingGiveaway?.description ?? "",
	);
	const [imageUrl, setImageUrl] = useState(existingGiveaway?.imageUrl ?? "");
	const [prize, setPrize] = useState(existingGiveaway?.prize ?? "");
	const [endDate, setEndDate] = useState(() => {
		if (existingGiveaway?.endDate) {
			return new Date(existingGiveaway.endDate).toISOString().slice(0, 16);
		}
		// Default to 7 days from now
		const date = new Date();
		date.setDate(date.getDate() + 7);
		return date.toISOString().slice(0, 16);
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		try {
			const endDateTimestamp = new Date(endDate).getTime();

			if (existingGiveaway) {
				await updateGiveawayMutation.mutateAsync({
					id: existingGiveaway._id,
					title,
					description: description || undefined,
					imageUrl: imageUrl || undefined,
					prize,
					endDate: endDateTimestamp,
				});
				toast.success("Giveaway updated!");
			} else {
				await createGiveawayMutation.mutateAsync({
					experienceId,
					companyId,
					title,
					description: description || undefined,
					imageUrl: imageUrl || undefined,
					prize,
					endDate: endDateTimestamp,
					createdBy: userId,
				});
				toast.success("Giveaway created!");
			}
			onSuccess();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to save giveaway",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
			<div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto relative">
				<div className="p-6">
					<h2 className="text-xl font-bold mb-4">
						{existingGiveaway ? "Edit Giveaway" : "Create Giveaway"}
					</h2>
					<button
						onClick={onCancel}
						className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
						aria-label="Close modal"
					>
						<svg
							className="w-5 h-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>

					<form onSubmit={handleSubmit} className="space-y-4">
						<div>
							<label className="block text-sm font-medium mb-1">Title *</label>
							<input
								type="text"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								placeholder="Win a Brand New iPhone!"
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
								required
							/>
						</div>

						<div>
							<label className="block text-sm font-medium mb-1">
								Description
							</label>
							<textarea
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								placeholder="Enter to win by completing the tasks below..."
								rows={3}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium mb-1">Prize *</label>
							<input
								type="text"
								value={prize}
								onChange={(e) => setPrize(e.target.value)}
								placeholder="iPhone 15 Pro Max"
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
								required
							/>
						</div>

						<div>
							<label className="block text-sm font-medium mb-1">
								End Date *
							</label>
							<input
								type="datetime-local"
								value={endDate}
								onChange={(e) => setEndDate(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
								required
							/>
						</div>

						<div>
							<label className="block text-sm font-medium mb-1">
								Cover Image
							</label>
							{imageUrl ? (
								<div className="relative">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={imageUrl}
										alt="Giveaway cover"
										className="w-full h-48 object-cover rounded-lg"
									/>
									<button
										type="button"
										onClick={() => setImageUrl("")}
										className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
									>
										<svg
											className="w-4 h-4"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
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
								<ImageUploader
									onImageUploaded={(markdown: string) => {
										// Extract URL from markdown: ![filename](url)
										const match = markdown.match(/\!\[.*\]\((.*)\)/);
										if (match?.[1]) {
											setImageUrl(match[1]);
										}
									}}
								/>
							)}
						</div>

						<div className="flex gap-3 pt-4">
							<Button
								type="button"
								variant="soft"
								color="gray"
								onClick={onCancel}
								className="flex-1"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant="solid"
								color="blue"
								disabled={isSubmitting || !title || !prize}
								className="flex-1"
							>
								{isSubmitting
									? "Saving..."
									: existingGiveaway
										? "Save Changes"
										: "Create Giveaway"}
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}

export default GiveawayForm;
