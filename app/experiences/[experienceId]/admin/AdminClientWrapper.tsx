"use client";

import { useState } from "react";
import { useCurrentGiveaway } from "@/hooks/useDatabase";
import ExperienceInitializer from "@/app/components/ExperienceInitializer";
import { GiveawayView } from "../member/components/GiveawayView";
import { EditorPage } from "./editor/EditorPage";
import { GiveawayManager } from "./components/GiveawayManager";
import { EntriesManager } from "./components/EntriesManager";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { Button, Text } from "frosted-ui";
import {
	Rocket24,
	User20,
	Clock20,
	Checklist20,
	Gift20,
	ShieldCheckmark20,
	Dice20,
	BarChart20,
	Pencil16,
	ArrowRight16,
	CheckmarkCircleFilled16,
	SparkleMultiple20,
} from "@frosted-ui/icons";
import {
	LayoutDashboard,
	Users,
	CheckCircle2,
	PenTool,
	Eye,
	Menu,
	X,
} from "lucide-react";

interface AdminClientWrapperProps {
	experienceId: string;
	companyId: string;
	companyTitle?: string;
	companyLogo?: string;
	userId: string;
	isAdmin: boolean;
}

type AdminView = "analytics" | "manage" | "entries";
type AppMode = "member" | "admin" | "editor";

export default function AdminClientWrapper({
	experienceId,
	companyId,
	companyTitle,
	companyLogo,
	userId,
	isAdmin,
}: AdminClientWrapperProps) {
	// State for high-level mode (Member View vs Admin Dashboard vs Editor)
	const [appMode, setAppMode] = useState<AppMode>(isAdmin ? "admin" : "member");

	// State for Admin Dashboard View
	const [adminView, setAdminView] = useState<AdminView>("analytics");

	// Mobile sidebar toggle
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);

	// Editor Mode (Full Screen)
	if (appMode === "editor") {
		return (
			<ExperienceInitializer
				experienceId={experienceId}
				companyId={companyId}
				companyName={companyTitle}
			>
				<div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900">
					<EditorPage
						experienceId={experienceId}
						companyId={companyId}
						userId={userId}
						onExit={() => setAppMode("admin")}
					/>
				</div>
			</ExperienceInitializer>
		);
	}

	// Member Viewing Mode
	if (appMode === "member" || !isAdmin) {
		return (
			<ExperienceInitializer
				experienceId={experienceId}
				companyId={companyId}
				companyName={companyTitle}
			>
				<div className="relative w-full min-h-screen">
					{/* Floating Admin Button */}
					{isAdmin && (
						<div className="absolute top-4 right-4 z-40">
							<Button
								variant="solid"
								color="gray"
								className="shadow-lg backdrop-blur-md bg-white/80 dark:bg-black/80"
								onClick={() => setAppMode("admin")}
							>
								<LayoutDashboard className="w-4 h-4 mr-2" />
								Admin Dashboard
							</Button>
						</div>
					)}
					<div className="max-w-4xl mx-auto px-4 py-8">
						<GiveawayView experienceId={experienceId} userId={userId} />
					</div>
				</div>
			</ExperienceInitializer>
		);
	}

	// Admin Dashboard Layout
	return (
		<ExperienceInitializer
			experienceId={experienceId}
			companyId={companyId}
			companyName={companyTitle}
		>
			<div className="flex h-screen bg-gray-50 dark:bg-[#111] text-gray-900 dark:text-gray-100 overflow-hidden">
				{/* Sidebar (Desktop) */}
				<aside className="hidden md:flex w-64 flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-transparent">
					<div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
						{companyLogo ? (
							/* eslint-disable-next-line @next/next/no-img-element */
							<img
								src={companyLogo}
								alt="Logo"
								className="w-8 h-8 rounded-md"
							/>
						) : (
							<div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold">
								A
							</div>
						)}
						<span className="font-semibold text-sm truncate">
							{companyTitle || "Admin Panel"}
						</span>
					</div>

					<nav className="flex-1 p-4 space-y-1 overflow-y-auto">
						<SidebarItem
							icon={<LayoutDashboard size={18} />}
							label="Overview"
							active={adminView === "analytics"}
							onClick={() => setAdminView("analytics")}
						/>
						<SidebarItem
							icon={<Users size={18} />}
							label="Manage Raid"
							active={adminView === "manage"}
							onClick={() => setAdminView("manage")}
						/>
						<SidebarItem
							icon={<CheckCircle2 size={18} />}
							label="Verifications"
							active={adminView === "entries"}
							onClick={() => setAdminView("entries")}
						/>

						<div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
							<p className="px-3 text-xs font-medium text-gray-400 uppercase mb-2">
								Actions
							</p>
							<button
								type="button"
								onClick={() => setAppMode("editor")}
								className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
							>
								<PenTool size={18} />
								Launch Editor
							</button>
							<button
								type="button"
								onClick={() => setAppMode("member")}
								className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
							>
								<Eye size={18} />
								View as Member
							</button>
						</div>
					</nav>
				</aside>

				{/* Mobile Header & Content */}
				<div className="flex-1 flex flex-col min-w-0 overflow-hidden">
					{/* Mobile Top Bar */}
					<div className="md:hidden flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111]">
						<span className="font-semibold">Admin Panel</span>
						<button
							type="button"
							onClick={() => setIsSidebarOpen(!isSidebarOpen)}
							className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
						>
							{isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
						</button>
					</div>

					{/* Mobile Menu Dropdown (Basic) */}
					{isSidebarOpen && (
						<div className="md:hidden absolute inset-x-0 top-16 z-50 bg-white dark:bg-[#111] border-b border-gray-200 dark:border-gray-800 shadow-xl p-4 space-y-2">
							<MobileNavItem
								label="Overview"
								active={adminView === "analytics"}
								onClick={() => {
									setAdminView("analytics");
									setIsSidebarOpen(false);
								}}
							/>
							<MobileNavItem
								label="Manage Raid"
								active={adminView === "manage"}
								onClick={() => {
									setAdminView("manage");
									setIsSidebarOpen(false);
								}}
							/>
							<MobileNavItem
								label="Verifications"
								active={adminView === "entries"}
								onClick={() => {
									setAdminView("entries");
									setIsSidebarOpen(false);
								}}
							/>
							<div className="border-t border-gray-100 dark:border-gray-800 pt-2 mt-2">
								<button
									type="button"
									onClick={() => setAppMode("editor")}
									className="block w-full text-left py-2 text-sm font-medium"
								>
									Launch Editor
								</button>
								<button
									type="button"
									onClick={() => setAppMode("member")}
									className="block w-full text-left py-2 text-sm font-medium"
								>
									View as Member
								</button>
							</div>
						</div>
					)}

					{/* Main Content Area */}
					<main className="flex-1 overflow-y-auto p-6 md:p-8">
						<div className="max-w-5xl mx-auto">
							<header className="mb-8">
								<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
									{adminView === "analytics" && "Dashboard Overview"}
									{adminView === "manage" && "Manage Raid"}
									{adminView === "entries" && "Pending Verifications"}
								</h1>
								<p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
									{adminView === "analytics" &&
										"Track performance and engagement metrics."}
									{adminView === "manage" &&
										"Manage tasks, view participants, and select winners."}
									{adminView === "entries" &&
										"Review and approve manual task proofs."}
								</p>
							</header>

							<div className="min-h-[400px]">
								{adminView === "analytics" && (
									<AnalyticsWrapper
										experienceId={experienceId}
										onLaunchEditor={() => setAppMode("editor")}
									/>
								)}
								{adminView === "manage" && (
									<GiveawayManager
										experienceId={experienceId}
										companyId={companyId}
										userId={userId}
										onLaunchEditor={() => setAppMode("editor")}
									/>
								)}
								{adminView === "entries" && (
									<EntriesManager experienceId={experienceId} />
								)}
							</div>
						</div>
					</main>
				</div>
			</div>
		</ExperienceInitializer>
	);
}

// Helper Components

function SidebarItem({
	icon,
	label,
	active,
	onClick,
}: {
	icon: React.ReactNode;
	label: string;
	active: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
				active
					? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
					: "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
			}`}
		>
			<span
				className={
					active ? "text-blue-600 dark:text-blue-400" : "text-gray-500"
				}
			>
				{icon}
			</span>
			{label}
		</button>
	);
}

function MobileNavItem({
	label,
	active,
	onClick,
}: { label: string; active: boolean; onClick: () => void }) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium ${
				active
					? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
					: "text-gray-600 dark:text-gray-400"
			}`}
		>
			{label}
		</button>
	);
}

// ============================================================================
// EMPTY STATE COMPONENTS - Command Center Aesthetic
// ============================================================================

// Holographic Stat Card
function HoloStatCard({
	label,
	icon,
	delay = 0,
}: { label: string; icon: React.ReactNode; delay?: number }) {
	return (
		<div
			className="group relative"
			style={{ animationDelay: `${delay}ms` }}
		>
			{/* Outer glow on hover */}
			<div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

			<div className="relative h-full p-4 rounded-xl bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-900/80 dark:to-gray-800/40 backdrop-blur-xl border border-white/60 dark:border-gray-700/50 overflow-hidden transition-all duration-300 group-hover:scale-[1.02] group-hover:border-cyan-500/30">
				{/* Animated scan line */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute inset-0 bg-gradient-to-b from-cyan-400/5 via-transparent to-transparent translate-y-full group-hover:translate-y-[-100%] transition-transform duration-1000" />
				</div>

				{/* Shimmer effect */}
				<div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />

				{/* Grid pattern */}
				<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:8px_8px]" />

				<div className="relative flex items-center justify-between gap-3">
					<div className="space-y-2">
						<span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.15em]">
							{label}
						</span>
						<div className="flex items-baseline gap-1">
							<div className="h-6 w-10 bg-gradient-to-r from-gray-200 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded animate-pulse" />
							<div className="h-3 w-3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
						</div>
					</div>
					<div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center text-gray-400 dark:text-gray-500 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors duration-300 group-hover:scale-110">
						{icon}
					</div>
				</div>
			</div>
		</div>
	);
}

// Feature Module Card
function FeatureModule({
	icon,
	title,
	description,
	accentColor,
	delay = 0,
}: {
	icon: React.ReactNode;
	title: string;
	description: string;
	accentColor: "cyan" | "emerald" | "violet" | "amber";
	delay?: number;
}) {
	const colors = {
		cyan: {
			bg: "from-cyan-500/10 to-cyan-500/5 dark:from-cyan-500/20 dark:to-cyan-500/5",
			border: "border-cyan-500/20 group-hover:border-cyan-500/40",
			icon: "from-cyan-500 to-cyan-600",
			glow: "bg-cyan-500/20",
			text: "text-cyan-600 dark:text-cyan-400",
		},
		emerald: {
			bg: "from-emerald-500/10 to-emerald-500/5 dark:from-emerald-500/20 dark:to-emerald-500/5",
			border: "border-emerald-500/20 group-hover:border-emerald-500/40",
			icon: "from-emerald-500 to-emerald-600",
			glow: "bg-emerald-500/20",
			text: "text-emerald-600 dark:text-emerald-400",
		},
		violet: {
			bg: "from-violet-500/10 to-violet-500/5 dark:from-violet-500/20 dark:to-violet-500/5",
			border: "border-violet-500/20 group-hover:border-violet-500/40",
			icon: "from-violet-500 to-violet-600",
			glow: "bg-violet-500/20",
			text: "text-violet-600 dark:text-violet-400",
		},
		amber: {
			bg: "from-amber-500/10 to-amber-500/5 dark:from-amber-500/20 dark:to-amber-500/5",
			border: "border-amber-500/20 group-hover:border-amber-500/40",
			icon: "from-amber-500 to-amber-600",
			glow: "bg-amber-500/20",
			text: "text-amber-600 dark:text-amber-400",
		},
	};

	const c = colors[accentColor];

	return (
		<div
			className="group relative animate-fade-in-up"
			style={{ animationDelay: `${delay}ms` }}
		>
			<div className={`relative h-full p-5 rounded-2xl bg-gradient-to-br ${c.bg} border ${c.border} backdrop-blur-sm transition-all duration-300 overflow-hidden`}>
				{/* Hover glow - only visible on hover */}
				<div className={`absolute -top-8 -right-8 w-24 h-24 ${c.glow} rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

				<div className="relative">
					{/* Icon */}
					<div className={`relative w-11 h-11 rounded-xl bg-gradient-to-br ${c.icon} flex items-center justify-center mb-4 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
						<div className="text-white">{icon}</div>
						<div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-white/20 to-transparent" />
					</div>

					{/* Content */}
					<Text weight="bold" size="2" className="text-gray-900 dark:text-white mb-1.5 block">
						{title}
					</Text>
					<Text size="1" className="text-gray-500 dark:text-gray-400 leading-relaxed">
						{description}
					</Text>
				</div>
			</div>
		</div>
	);
}

// Main Empty State Component
function EmptyRaidState({ onLaunchEditor }: { onLaunchEditor: () => void }) {
	const [isHovered, setIsHovered] = useState(false);

	return (
		<div className="space-y-6 animate-fade-in">
			{/* Stats Grid - Holographic Style */}
			<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
				<HoloStatCard
					label="Participants"
					icon={<User20 />}
					delay={0}
				/>
				<HoloStatCard
					label="Entries"
					icon={<Gift20 />}
					delay={50}
				/>
				<HoloStatCard
					label="Tasks"
					icon={<Checklist20 />}
					delay={100}
				/>
				<HoloStatCard
					label="Time Left"
					icon={<Clock20 />}
					delay={150}
				/>
			</div>

			{/* Hero Launch Section */}
			<div
				className="relative overflow-hidden rounded-2xl"
				onMouseEnter={() => setIsHovered(true)}
				onMouseLeave={() => setIsHovered(false)}
			>
				{/* Layered background */}
				<div className="absolute inset-0">
					{/* Base gradient */}
					<div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-cyan-50/30 to-blue-50 dark:from-slate-900 dark:via-cyan-950/30 dark:to-blue-950/50" />

					{/* Animated orbs */}
					<div className={`absolute -top-32 -left-32 w-80 h-80 bg-cyan-400/20 dark:bg-cyan-500/10 rounded-full blur-[80px] transition-all duration-1000 ${isHovered ? "scale-125 translate-x-8" : "scale-100"}`} />
					<div className={`absolute -bottom-32 -right-32 w-80 h-80 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-[80px] transition-all duration-1000 ${isHovered ? "scale-125 -translate-x-8" : "scale-100"}`} />
					<div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-400/10 dark:bg-violet-500/5 rounded-full blur-[60px] transition-all duration-1000 ${isHovered ? "scale-150" : "scale-100"}`} />

					{/* Grid overlay */}
					<div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:24px_24px] dark:bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)]" />

					{/* Floating particles */}
					<div className="absolute top-1/4 left-1/5 w-1.5 h-1.5 bg-cyan-400/40 rounded-full animate-float-slow" />
					<div className="absolute top-1/3 right-1/4 w-2 h-2 bg-blue-400/30 rounded-full animate-float-medium" />
					<div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-violet-400/50 rounded-full animate-float-fast" />
					<div className="absolute top-2/3 right-1/3 w-1.5 h-1.5 bg-cyan-400/30 rounded-full animate-float-medium" />
				</div>

				{/* Border */}
				<div className="absolute inset-0 rounded-2xl border border-white/60 dark:border-gray-700/50" />

				{/* Content */}
				<div className="relative px-6 py-10 md:px-10 md:py-14">
					<div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
						{/* Rocket Launch Module */}
						<div className="relative flex-shrink-0">
							{/* Launch pad rings */}
							<div className={`absolute inset-0 w-36 h-36 -m-10 rounded-full transition-all duration-700 ${isHovered ? "scale-110" : "scale-100"}`}>
								<div className="absolute inset-0 border border-cyan-500/20 rounded-full animate-ping-slow" />
								<div className={`absolute inset-2 border-2 border-dashed border-cyan-500/30 rounded-full transition-transform duration-700 ${isHovered ? "rotate-180" : "rotate-0"}`} />
								<div className="absolute inset-4 border border-cyan-500/10 rounded-full" />
							</div>

							{/* Glow effect */}
							<div className={`absolute inset-0 w-20 h-20 -m-2 bg-gradient-to-br from-cyan-500/30 to-blue-500/30 rounded-2xl blur-xl transition-all duration-500 ${isHovered ? "scale-125 opacity-100" : "scale-100 opacity-60"}`} />

							{/* Rocket container */}
							<div
								className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-violet-500 flex items-center justify-center shadow-2xl shadow-cyan-500/30 transition-all duration-500 ${isHovered ? "scale-110 -translate-y-2 shadow-cyan-500/50" : "scale-100 translate-y-0"}`}
							>
								<Rocket24 className={`text-white transition-transform duration-500 ${isHovered ? "-rotate-45 scale-110" : "rotate-0 scale-100"}`} />
								<div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/30 to-transparent" />

								{/* Launch exhaust effect */}
								<div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-8 bg-gradient-to-t from-orange-500/0 via-orange-400/60 to-yellow-200/80 rounded-full blur-sm transition-all duration-300 ${isHovered ? "opacity-100 scale-y-150" : "opacity-0 scale-y-100"}`} />
							</div>

						</div>

						{/* Text Content */}
						<div className="flex-1 text-center lg:text-left">
							{/* Status badge */}
							<div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4">
								<SparkleMultiple20 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
								<span className="text-xs font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wide">Raid Control</span>
							</div>

							{/* Headline */}
							<h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight">
								Launch Your First Raid
							</h2>

							{/* Description */}
							<p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md text-sm md:text-base leading-relaxed">
								Open the editor to configure tasks, set up prizes, and engage your community with interactive giveaways.
							</p>

							{/* CTA */}
							<div className="flex flex-col sm:flex-row items-center gap-4">
								<Button
									onClick={onLaunchEditor}
									size="3"
									color="cyan"
									className="w-full sm:w-auto px-6 shadow-xl shadow-cyan-500/25 hover:shadow-2xl hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
								>
									<Pencil16 className={`mr-2 transition-transform duration-300 ${isHovered ? "rotate-12" : ""}`} />
									<span className="font-semibold">Open Editor</span>
									<ArrowRight16 className={`ml-2 transition-all duration-300 ${isHovered ? "translate-x-1" : ""}`} />
								</Button>

								<div className="flex items-center gap-4 text-sm">
									<span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
										<CheckmarkCircleFilled16 className="text-green-500" />
										Free
									</span>
									<span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
										<CheckmarkCircleFilled16 className="text-green-500" />
										No code
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Features Grid */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
				<FeatureModule
					icon={<Checklist20 />}
					title="Custom Tasks"
					description="Follow, repost, visit, and secret code tasks for any platform like Twitter, Instagram, TikTok, etc."
					accentColor="cyan"
					delay={0}
				/>
				<FeatureModule
					icon={<ShieldCheckmark20 />}
					title="Auto Verification"
					description="Auto Verification of tasks for platforms like Twitter, Instagram, TikTok, etc."
					accentColor="emerald"
					delay={50}
				/>
				<FeatureModule
					icon={<Dice20 />}
					title="Fair Selection"
					description="Weighted random selection based on entries earned."
					accentColor="violet"
					delay={100}
				/>
				<FeatureModule
					icon={<BarChart20 />}
					title="Rich Analytics"
					description="Track participation, completions, and engagement."
					accentColor="amber"
					delay={150}
				/>
			</div>
		</div>
	);
}

// Analytics Wrapper
function AnalyticsWrapper({
	experienceId,
	onLaunchEditor,
}: { experienceId: string; onLaunchEditor: () => void }) {
	const { data: giveaway, isFetching } = useCurrentGiveaway(experienceId);

	if (isFetching && !giveaway)
		return (
			<div className="flex items-center justify-center py-16">
				<div className="flex flex-col items-center gap-3">
					<div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
					<span className="text-sm text-gray-500">Loading analytics...</span>
				</div>
			</div>
		);

	if (!giveaway) return <EmptyRaidState onLaunchEditor={onLaunchEditor} />;

	return <AnalyticsDashboard giveawayId={giveaway._id} />;
}
