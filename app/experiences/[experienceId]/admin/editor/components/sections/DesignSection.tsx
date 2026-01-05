"use client";

import { Text } from "frosted-ui";
import { useEditorContext } from "../../EditorContext";
import {
	Palette20,
	Document20,
} from "@frosted-ui/icons";

export function DesignSection() {
	const { formState, setFormState } = useEditorContext();

	const handleChange = (field: keyof typeof formState, value: string) => {
		setFormState((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	return (
		<div className="space-y-8 animate-fade-in">
			{/* Section Header */}
			<div className="relative">
				<div className="flex items-center gap-4 mb-2">
					<div className="relative">
						<div className="absolute inset-0 bg-pink-500/20 rounded-xl blur-lg animate-pulse" />
						<div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30 flex items-center justify-center">
							<Palette20 className="w-6 h-6 text-pink-400" />
						</div>
					</div>
					<div>
						<Text size="5" weight="bold" className="text-gray-900 dark:text-white block">
							Design & Appearance
						</Text>
						<Text size="2" className="text-gray-500 dark:text-gray-400">
							Customize how your raid looks to participants
						</Text>
					</div>
				</div>
			</div>

			{/* Form Fields */}
			<div className="space-y-6">
				{/* Description */}
				<div className="group">
					<label
						htmlFor="description"
						className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
					>
						<Document20 className="w-4 h-4 text-pink-500 dark:text-pink-400" />
						Description
					</label>
					<div className="relative">
						<textarea
							id="description"
							value={formState.description}
							onChange={(e) => handleChange("description", e.target.value)}
							placeholder="Tell participants about this raid, what they need to do, and what they can win..."
							rows={5}
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-pink-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-pink-500/20 transition-all duration-200 resize-none"
						/>
						{/* Focus glow */}
						<div className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500/0 via-pink-500/5 to-pink-500/0 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none" />
					</div>
					<Text size="1" className="mt-2 text-gray-500">
						This appears below the title. Use it to explain the rules or build excitement.
					</Text>
				</div>
			</div>
		</div>
	);
}

export default DesignSection;
