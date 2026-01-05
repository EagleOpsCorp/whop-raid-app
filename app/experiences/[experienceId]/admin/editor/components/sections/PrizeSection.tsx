"use client";

import { useState, useEffect } from "react";
import { Text } from "frosted-ui";
import { useEditorContext } from "../../EditorContext";
import { LottieUrlPlayer } from "@/app/components/LottieUrlPlayer";
import {
	Gift20,
	DollarCircle20,
	Trophy20,
	ExclamationCircle16,
	Wallet20,
} from "@frosted-ui/icons";

interface PrizeSectionProps {
	companyId: string;
}

export function PrizeSection({ companyId }: PrizeSectionProps) {
	const { formState, setFormState } = useEditorContext();
	const [ledgerBalance, setLedgerBalance] = useState<{ amount: number; currency: string } | null>(null);
	const [isLoadingLedger, setIsLoadingLedger] = useState(false);

	useEffect(() => {
		if (formState.prizeType === "money" && !ledgerBalance && !isLoadingLedger) {
			const fetchLedger = async () => {
				setIsLoadingLedger(true);
				try {
					const response = await fetch(`/api/company/ledger?companyId=${companyId}`);
					if (response.ok) {
						const data = await response.json();
						setLedgerBalance({ amount: data.balance, currency: data.currency });
					} else {
						console.error("Failed to fetch ledger:", await response.text());
					}
				} catch (error) {
					console.error("Error fetching ledger:", error);
				} finally {
					setIsLoadingLedger(false);
				}
			};
			fetchLedger();
		}
	}, [formState.prizeType, companyId, ledgerBalance, isLoadingLedger, setFormState]);

	useEffect(() => {
		if (ledgerBalance && formState.ledgerBalance?.amount !== ledgerBalance.amount) {
			setFormState((prev) => ({
				...prev,
				ledgerBalance,
			}));
		}
	}, [ledgerBalance, setFormState, formState.ledgerBalance]);

	const handleChange = (field: keyof typeof formState, value: string | number) => {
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
						<div className="absolute inset-0 bg-amber-500/20 rounded-xl blur-lg animate-pulse" />
						<div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
							<Gift20 className="w-6 h-6 text-amber-400" />
						</div>
					</div>
					<div>
						<Text size="5" weight="bold" className="text-gray-900 dark:text-white block">
							Prize Details
						</Text>
						<Text size="2" className="text-gray-500 dark:text-gray-400">
							Define the rewards for your winners
						</Text>
					</div>
				</div>
			</div>

			{/* Prize Type Selector */}
			<div className="flex p-1.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl">
				<button
					onClick={() => {
						handleChange("prizeType", "custom");
						handleChange("prizeImageUrl", "/coin.json");
						handleChange("imageUrl", "/coin.json");
					}}
					className={`group flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all duration-200 ${
						formState.prizeType === "custom"
							? "bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-gray-900 dark:text-white shadow-lg shadow-amber-500/10"
							: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-900/5 dark:hover:bg-white/5"
					}`}
				>
					<Gift20 className={`w-5 h-5 ${formState.prizeType === "custom" ? "text-amber-500 dark:text-amber-400" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300"}`} />
					<Text size="2" weight="medium">Custom Prize</Text>
				</button>
				<button
					onClick={() => {
						handleChange("prizeType", "money");
						handleChange("prizeImageUrl", "/coin.json");
						handleChange("imageUrl", "/coin.json");
					}}
					className={`group flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all duration-200 ${
						formState.prizeType === "money"
							? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 text-gray-900 dark:text-white shadow-lg shadow-emerald-500/10"
							: "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-900/5 dark:hover:bg-white/5"
					}`}
				>
					<DollarCircle20 className={`w-5 h-5 ${formState.prizeType === "money" ? "text-emerald-500 dark:text-emerald-400" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300"}`} />
					<Text size="2" weight="medium">Money Prize</Text>
				</button>
			</div>

			{/* Form Fields */}
			{formState.prizeType === "custom" ? (
				<div className="space-y-6">
					{/* Prize Name */}
					<div className="group">
						<label
							htmlFor="prize"
							className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
						>
							<Gift20 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
							Prize Name
							<span className="text-red-500 dark:text-red-400">*</span>
						</label>
						<input
							type="text"
							id="prize"
							value={formState.prize}
							onChange={(e) => handleChange("prize", e.target.value)}
							placeholder="e.g., PlayStation 5 Pro Console"
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200"
						/>
					</div>

					{/* Prize Description */}
					<div className="group">
						<label
							htmlFor="prizeDescription"
							className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
						>
							Prize Description
						</label>
						<textarea
							id="prizeDescription"
							value={formState.prizeDescription}
							onChange={(e) => handleChange("prizeDescription", e.target.value)}
							placeholder="Describe the prize in detail..."
							rows={3}
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200 resize-none"
						/>
					</div>

					{/* Value and Winners Row */}
					<div className="grid grid-cols-2 gap-4">
						{/* Prize Value */}
						<div className="group">
							<label
								htmlFor="prizeValue"
								className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
							>
								<DollarCircle20 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
								Estimated Value
							</label>
							<div className="relative">
								<span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
								<input
									type="text"
									id="prizeValue"
									value={formState.prizeValue}
									onChange={(e) => handleChange("prizeValue", e.target.value)}
									placeholder="0.00"
									className="w-full pl-8 pr-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200"
								/>
							</div>
						</div>

						{/* Number of Winners */}
						<div className="group">
							<label
								htmlFor="numberOfWinners"
								className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
							>
								<Trophy20 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
								Winners
							</label>
							<input
								type="number"
								id="numberOfWinners"
								min={1}
								max={100}
								value={formState.numberOfWinners}
								onChange={(e) => handleChange("numberOfWinners", Number(e.target.value))}
								className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-amber-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200"
							/>
						</div>
					</div>
				</div>
			) : (
				<div className="space-y-6">
					{/* Money Config */}
					<div className="group">
						<label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
							<DollarCircle20 className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
							Prize Amount
						</label>
						<div className="relative">
							<span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
								{ledgerBalance?.currency === "usd" ? "$" : ledgerBalance?.currency || "$"}
							</span>
							<input
								type="number"
								min="0"
								step="0.01"
								value={formState.prizeAmount || ""}
								onChange={(e) => {
									const val = parseFloat(e.target.value);
									handleChange("prizeAmount", val);
									handleChange("prize", val > 0 ? `$${val} Cash Prize` : "Cash Prize");
								}}
								placeholder="0.00"
								className="w-full pl-8 pr-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200"
							/>
						</div>
					</div>

					{/* Ledger Status */}
					<div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20">
						<div className="flex items-center justify-between mb-2">
							<div className="flex items-center gap-2">
								<Wallet20 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
								<Text size="2" weight="medium" className="text-gray-700 dark:text-gray-300">
									Company Wallet Balance
								</Text>
							</div>
							{isLoadingLedger ? (
								<div className="flex items-center gap-2">
									<div className="w-4 h-4 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
									<Text size="1" className="text-gray-500">Loading...</Text>
								</div>
							) : (
								<Text size="3" weight="bold" className="text-emerald-600 dark:text-emerald-400">
									{ledgerBalance
										? `${ledgerBalance.currency.toUpperCase()} ${ledgerBalance.amount.toFixed(2)}`
										: "N/A"}
								</Text>
							)}
						</div>
						<Text size="1" className="text-gray-500">
							Funds will be transferred from your Whop company ledger to the winner automatically (coming soon).
						</Text>
					</div>

					{/* Number of Winners */}
					<div className="group">
						<label
							htmlFor="numberOfWinners"
							className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3"
						>
							<Trophy20 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
							Number of Winners
						</label>
						<input
							type="number"
							id="numberOfWinners"
							min={1}
							max={100}
							value={formState.numberOfWinners}
							onChange={(e) => handleChange("numberOfWinners", Number(e.target.value))}
							className="w-full px-4 py-3.5 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-amber-500/50 focus:bg-white dark:focus:bg-gray-800/80 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200"
						/>
					</div>

					{/* Insufficient Funds Warning */}
					{ledgerBalance && (formState.prizeAmount || 0) * formState.numberOfWinners > ledgerBalance.amount && (
						<div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 animate-fade-in">
							<ExclamationCircle16 className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
							<div>
								<Text size="2" weight="medium" className="text-red-600 dark:text-red-300 block">
									Insufficient Funds
								</Text>
								<Text size="1" className="text-red-500/80 dark:text-red-400/80 mt-1">
									Total prize cost ({ledgerBalance.currency.toUpperCase()} {((formState.prizeAmount || 0) * formState.numberOfWinners).toFixed(2)}) exceeds your wallet balance.
								</Text>
							</div>
						</div>
					)}
				</div>
			)}

			{/* Prize Preview */}
			{formState.prize && (
				<div className="p-4 rounded-xl bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 animate-fade-in">
					<Text size="1" weight="medium" className="text-gray-500 dark:text-gray-400 mb-3 block">
						Prize Preview
					</Text>
					<div className="flex items-start gap-4">
						<LottieUrlPlayer
							src="/coin.json"
							className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-900"
						/>
						<div className="flex-1">
							<Text size="3" weight="bold" className="text-gray-900 dark:text-white block">
								{formState.prize}
							</Text>
							{formState.prizeValue && (
								<Text size="2" className="text-emerald-600 dark:text-emerald-400 mt-1 block">
									Value: ${formState.prizeValue}
								</Text>
							)}
							<Text size="2" className="text-gray-500 mt-1">
								{formState.numberOfWinners} winner{formState.numberOfWinners !== 1 ? "s" : ""}
							</Text>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default PrizeSection;
