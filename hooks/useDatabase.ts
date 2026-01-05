import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ============== Types ==============
export interface LinkedAccount {
	username: string;
	userId: string;
	linkedAt: number;
}

export interface LinkedAccounts {
	twitter?: LinkedAccount;
	instagram?: LinkedAccount;
	tiktok?: LinkedAccount;
}

export interface UserSettings {
	_id: string;
	experienceId: string;
	userId: string;
	userName?: string;
	userUsername?: string;
	profilePictureUrl?: string;
	lastProfileFetchAt?: number;
	onboardingCompleted: boolean;
	hasBeenPremium?: boolean;
	linkedAccounts?: LinkedAccounts;
	createdAt: string;
	updatedAt: string;
}

export interface Company {
	_id: string;
	companyId: string;
	isPremium: boolean;
	subscriptionId?: string;
	subscribedAt?: number;
	expiresAt?: number;
	activeSubscriptionIds?: string[];
	createdAt: string;
	updatedAt: string;
}

export interface Experience {
	_id: string;
	experienceId: string;
	companyId: string;
	name?: string;
	createdAt: string;
	updatedAt: string;
}

export type GiveawayStatus = "draft" | "active" | "ended" | "cancelled";
export type PrizeType = "custom" | "money";

export interface Giveaway {
	_id: string;
	experienceId: string;
	companyId: string;
	title: string;
	description?: string;
	imageUrl?: string;
	prize: string;
	prizeType?: PrizeType;
	prizeAmount?: number;
	endDate: number;
	status: GiveawayStatus;
	numberOfWinners?: number;
	winnerIds?: string[];
	winnerId?: string;
	winnerSelectedAt?: number;
	createdBy: string;
	createdAt: string;
	updatedAt: string;
}

export interface TaskConfig {
	url?: string;
	username?: string;
	secretCode?: string;
	manualVerification?: boolean;
}

export interface Task {
	_id: string;
	giveawayId: string;
	experienceId: string;
	title: string;
	description?: string;
	type: string;
	config: TaskConfig;
	entries: number;
	order: number;
	isRequired: boolean;
	isEnabled: boolean;
	createdAt: string;
	updatedAt: string;
}

export type EntryStatus = "approved" | "pending" | "rejected";

export interface Entry {
	_id: string;
	giveawayId: string;
	taskId: string;
	userId: string;
	experienceId: string;
	status: EntryStatus;
	proofUrl?: string;
	completedAt: number;
	createdAt: string;
	updatedAt: string;
}

export interface Winner {
	_id: string;
	giveawayId: string;
	experienceId: string;
	userId: string;
	totalEntries: number;
	selectedAt: number;
	participantCount: number;
	totalEntriesPool: number;
	createdAt: string;
	updatedAt: string;
}

export interface GiveawayStats {
	totalEntries: number;
	participantCount: number;
}

export interface Participant {
	odUserId: string;
	totalEntries: number;
}

// ============== Experiences ==============
export function useExperience(experienceId: string | undefined) {
	return useQuery({
		queryKey: ["experience", experienceId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/experiences?experienceId=${experienceId}`,
			);
			const data = await res.json();
			return data.experience as Experience | null;
		},
		enabled: !!experienceId,
	});
}

export function useUpsertExperience() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			companyId: string;
			name?: string;
		}) => {
			const res = await fetch("/api/db/experiences", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.experience as Experience;
		},
		onSuccess: (data: Experience) => {
			queryClient.invalidateQueries({
				queryKey: ["experience", data.experienceId],
			});
		},
	});
}

// ============== Giveaways ==============
export function useGiveaway(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["giveaway", giveawayId],
		queryFn: async () => {
			const res = await fetch(`/api/db/giveaways?id=${giveawayId}`);
			const data = await res.json();
			return data.giveaway as Giveaway | null;
		},
		enabled: !!giveawayId,
	});
}

export function useCurrentGiveaway(experienceId: string | undefined) {
	return useQuery({
		queryKey: ["giveaway", "current", experienceId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/giveaways?experienceId=${experienceId}&current=true`,
			);
			const data = await res.json();
			return data.giveaway as Giveaway | null;
		},
		enabled: !!experienceId,
	});
}

export function useActiveGiveaway(experienceId: string | undefined) {
	return useQuery({
		queryKey: ["giveaway", "active", experienceId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/giveaways?experienceId=${experienceId}&active=true`,
			);
			const data = await res.json();
			return data.giveaway as Giveaway | null;
		},
		enabled: !!experienceId,
	});
}

export function useGiveawaysByExperience(experienceId: string | undefined) {
	return useQuery({
		queryKey: ["giveaways", experienceId],
		queryFn: async () => {
			const res = await fetch(`/api/db/giveaways?experienceId=${experienceId}`);
			const data = await res.json();
			return data.giveaways as Giveaway[];
		},
		enabled: !!experienceId,
	});
}

export function useCreateGiveaway() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: Partial<Giveaway>) => {
			const res = await fetch("/api/db/giveaways", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.giveaway as Giveaway;
		},
		onSuccess: (data: Giveaway) => {
			queryClient.invalidateQueries({ queryKey: ["giveaway"] });
			queryClient.invalidateQueries({
				queryKey: ["giveaways", data.experienceId],
			});
		},
	});
}

export function useUpdateGiveaway() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: { id: string } & Partial<Giveaway>) => {
			const res = await fetch("/api/db/giveaways", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.giveaway as Giveaway;
		},
		onSuccess: (data: Giveaway) => {
			queryClient.invalidateQueries({ queryKey: ["giveaway"] });
			queryClient.invalidateQueries({
				queryKey: ["giveaways", data.experienceId],
			});
		},
	});
}

export function useDeleteGiveaway() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			const res = await fetch(`/api/db/giveaways?id=${id}`, {
				method: "DELETE",
			});
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["giveaway"] });
			queryClient.invalidateQueries({ queryKey: ["giveaways"] });
		},
	});
}

// ============== Tasks ==============
export function useTasks(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["tasks", giveawayId],
		queryFn: async () => {
			const res = await fetch(`/api/db/tasks?giveawayId=${giveawayId}`);
			const data = await res.json();
			return data.tasks as Task[];
		},
		enabled: !!giveawayId,
	});
}

export function useEnabledTasks(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["tasks", giveawayId, "enabled"],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/tasks?giveawayId=${giveawayId}&enabledOnly=true`,
			);
			const data = await res.json();
			return data.tasks as Task[];
		},
		enabled: !!giveawayId,
	});
}

export function useTask(taskId: string | undefined) {
	return useQuery({
		queryKey: ["task", taskId],
		queryFn: async () => {
			const res = await fetch(`/api/db/tasks?id=${taskId}`);
			const data = await res.json();
			return data.task as Task | null;
		},
		enabled: !!taskId,
	});
}

export function useCreateTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: Partial<Task>) => {
			const res = await fetch("/api/db/tasks", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.task as Task;
		},
		onSuccess: (data: Task) => {
			queryClient.invalidateQueries({ queryKey: ["tasks", data.giveawayId] });
		},
	});
}

export function useUpdateTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: { id: string } & Partial<Task>) => {
			const res = await fetch("/api/db/tasks", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.task as Task;
		},
		onSuccess: (data: Task) => {
			queryClient.invalidateQueries({ queryKey: ["tasks", data.giveawayId] });
			queryClient.invalidateQueries({ queryKey: ["task", data._id] });
		},
	});
}

export function useToggleTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			const res = await fetch("/api/db/tasks", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id, action: "toggle" }),
			});
			const result = await res.json();
			return result.task as Task;
		},
		onSuccess: (data: Task) => {
			queryClient.invalidateQueries({ queryKey: ["tasks", data.giveawayId] });
		},
	});
}

export function useReorderTasks() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			giveawayId,
			orderedIds,
		}: { giveawayId: string; orderedIds: string[] }) => {
			const res = await fetch("/api/db/tasks", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id: "reorder", action: "reorder", orderedIds }),
			});
			return { giveawayId, ...(await res.json()) };
		},
		onSuccess: (
			_: unknown,
			variables: { giveawayId: string; orderedIds: string[] },
		) => {
			queryClient.invalidateQueries({
				queryKey: ["tasks", variables.giveawayId],
			});
		},
	});
}

export function useDeleteTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: string) => {
			const res = await fetch(`/api/db/tasks?id=${id}`, { method: "DELETE" });
			return res.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["tasks"] });
		},
	});
}

export function useSyncTasks() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			giveawayId,
			tasks,
		}: { giveawayId: string; tasks: Partial<Task>[] }) => {
			const res = await fetch("/api/db/tasks", {
				method: "PUT",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ giveawayId, tasks }),
			});
			return { giveawayId, ...(await res.json()) };
		},
		onSuccess: (
			_: unknown,
			variables: { giveawayId: string; tasks: Partial<Task>[] },
		) => {
			queryClient.invalidateQueries({
				queryKey: ["tasks", variables.giveawayId],
			});
		},
	});
}

// ============== Entries ==============
export function useEntries(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["entries", giveawayId],
		queryFn: async () => {
			const res = await fetch(`/api/db/entries?giveawayId=${giveawayId}`);
			const data = await res.json();
			return data.entries as Entry[];
		},
		enabled: !!giveawayId,
	});
}

export function useUserEntries(
	giveawayId: string | undefined,
	userId: string | undefined,
) {
	return useQuery({
		queryKey: ["entries", giveawayId, userId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?giveawayId=${giveawayId}&userId=${userId}`,
			);
			const data = await res.json();
			return data.entries as Entry[];
		},
		enabled: !!giveawayId && !!userId,
	});
}

export function useUserCompletedTaskIds(
	giveawayId: string | undefined,
	userId: string | undefined,
) {
	return useQuery({
		queryKey: ["completedTaskIds", giveawayId, userId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?giveawayId=${giveawayId}&userId=${userId}&completedTaskIds=true`,
			);
			const data = await res.json();
			return data.completedTaskIds as string[];
		},
		enabled: !!giveawayId && !!userId,
	});
}

export function useUserTotalEntries(
	giveawayId: string | undefined,
	userId: string | undefined,
) {
	return useQuery({
		queryKey: ["totalEntries", giveawayId, userId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?giveawayId=${giveawayId}&userId=${userId}&totalEntries=true`,
			);
			const data = await res.json();
			return data.totalEntries as number;
		},
		enabled: !!giveawayId && !!userId,
	});
}

export function useGiveawayStats(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["giveawayStats", giveawayId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?giveawayId=${giveawayId}&stats=true`,
			);
			const data = await res.json();
			// Return default values if stats is undefined to avoid React Query error
			return (data.stats ?? { totalEntries: 0, participantCount: 0 }) as GiveawayStats;
		},
		enabled: !!giveawayId,
	});
}

export function useParticipants(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["participants", giveawayId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?giveawayId=${giveawayId}&participants=true`,
			);
			const data = await res.json();
			// Return empty array if participants is undefined to avoid React Query error
			return (data.participants ?? []) as Participant[];
		},
		enabled: !!giveawayId,
	});
}

export function usePendingEntries(experienceId: string | undefined) {
	return useQuery({
		queryKey: ["pendingEntries", experienceId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/entries?experienceId=${experienceId}&status=pending`,
			);
			const data = await res.json();
			return data.entries as Entry[];
		},
		enabled: !!experienceId,
	});
}

export function useCompleteTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			giveawayId: string;
			taskId: string;
			userId: string;
			experienceId: string;
			proofUrl?: string;
			secretCode?: string;
		}) => {
			const res = await fetch("/api/db/entries", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			if (result.error) throw new Error(result.error);
			return result.entry as Entry;
		},
		onSuccess: (data: Entry) => {
			queryClient.invalidateQueries({ queryKey: ["entries", data.giveawayId] });
			queryClient.invalidateQueries({
				queryKey: ["completedTaskIds", data.giveawayId],
			});
			queryClient.invalidateQueries({
				queryKey: ["totalEntries", data.giveawayId],
			});
			queryClient.invalidateQueries({
				queryKey: ["giveawayStats", data.giveawayId],
			});
			queryClient.invalidateQueries({
				queryKey: ["participants", data.giveawayId],
			});
		},
	});
}

export function useUpdateEntryStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ id, status }: { id: string; status: EntryStatus }) => {
			const res = await fetch("/api/db/entries", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id, status }),
			});
			const result = await res.json();
			return result.entry as Entry;
		},
		onSuccess: (data: Entry) => {
			queryClient.invalidateQueries({ queryKey: ["entries"] });
			queryClient.invalidateQueries({ queryKey: ["pendingEntries"] });
			queryClient.invalidateQueries({
				queryKey: ["giveawayStats", data.giveawayId],
			});
		},
	});
}

// ============== Winners ==============
export function useWinners(giveawayId: string | undefined) {
	return useQuery({
		queryKey: ["winners", giveawayId],
		queryFn: async () => {
			const res = await fetch(`/api/db/winners?giveawayId=${giveawayId}`);
			const data = await res.json();
			return data.winners as Winner[];
		},
		enabled: !!giveawayId,
	});
}

interface SelectWinnerResult {
	winners: Winner[];
	giveawayId: string;
	experienceId: string;
}

export function useSelectWinner() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			giveawayId: string;
			experienceId: string;
			numberOfWinners?: number;
		}) => {
			const res = await fetch("/api/db/winners", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			if (result.error) throw new Error(result.error);
			return {
				winners: result.winners as Winner[],
				giveawayId: data.giveawayId,
				experienceId: data.experienceId,
			};
		},
		onSuccess: (data: SelectWinnerResult) => {
			queryClient.invalidateQueries({ queryKey: ["winners", data.giveawayId] });
			queryClient.invalidateQueries({ queryKey: ["giveaway"] });
			queryClient.invalidateQueries({
				queryKey: ["giveaways", data.experienceId],
			});
		},
	});
}

// ============== Companies ==============
export function useCompany(companyId: string | undefined) {
	return useQuery({
		queryKey: ["company", companyId],
		queryFn: async () => {
			const res = await fetch(`/api/db/companies?companyId=${companyId}`);
			const data = await res.json();
			return data.company as Company | null;
		},
		enabled: !!companyId,
	});
}

export function useUpsertCompany() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: Partial<Company> & { companyId: string }) => {
			const res = await fetch("/api/db/companies", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.company as Company;
		},
		onSuccess: (data: Company) => {
			queryClient.invalidateQueries({ queryKey: ["company", data.companyId] });
		},
	});
}

export function useUpdatePremiumStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (
			data: Partial<Company> & { companyId: string; isPremium: boolean },
		) => {
			const res = await fetch("/api/db/companies", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.company as Company;
		},
		onSuccess: (data: Company) => {
			queryClient.invalidateQueries({ queryKey: ["company", data.companyId] });
		},
	});
}

// ============== User Settings ==============
export function useUserSettings(
	experienceId: string | undefined,
	userId: string | undefined,
) {
	return useQuery({
		queryKey: ["userSettings", experienceId, userId],
		queryFn: async () => {
			const res = await fetch(
				`/api/db/user-settings?experienceId=${experienceId}&userId=${userId}`,
			);
			const data = await res.json();
			return data.userSettings as UserSettings | null;
		},
		enabled: !!experienceId && !!userId,
	});
}

export function useGetOrCreateUserSettings() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			userId: string;
			userName?: string;
			userUsername?: string;
			profilePictureUrl?: string;
		}) => {
			const res = await fetch("/api/db/user-settings", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(data),
			});
			const result = await res.json();
			return result.userSettings as UserSettings;
		},
		onSuccess: (data: UserSettings) => {
			queryClient.invalidateQueries({
				queryKey: ["userSettings", data.experienceId, data.userId],
			});
		},
	});
}

export function useUpdateOnboarding() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			userId: string;
			onboardingCompleted: boolean;
		}) => {
			const res = await fetch("/api/db/user-settings", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ...data, action: "updateOnboarding" }),
			});
			const result = await res.json();
			return result.userSettings as UserSettings;
		},
		onSuccess: (data: UserSettings) => {
			queryClient.invalidateQueries({
				queryKey: ["userSettings", data.experienceId, data.userId],
			});
		},
	});
}

export function useLinkAccount() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			userId: string;
			platform: "twitter" | "instagram" | "tiktok";
			username: string;
			platformUserId: string;
		}) => {
			const res = await fetch("/api/db/user-settings", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ...data, action: "linkAccount" }),
			});
			const result = await res.json();
			return result.userSettings as UserSettings;
		},
		onSuccess: (data: UserSettings) => {
			queryClient.invalidateQueries({
				queryKey: ["userSettings", data.experienceId, data.userId],
			});
		},
	});
}

export function useUnlinkAccount() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			userId: string;
			platform: "twitter" | "instagram" | "tiktok";
		}) => {
			const res = await fetch("/api/db/user-settings", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ...data, action: "unlinkAccount" }),
			});
			const result = await res.json();
			return result.userSettings as UserSettings;
		},
		onSuccess: (data: UserSettings) => {
			queryClient.invalidateQueries({
				queryKey: ["userSettings", data.experienceId, data.userId],
			});
		},
	});
}

export function useUpdateUserProfile() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (data: {
			experienceId: string;
			userId: string;
			userName?: string;
			userUsername?: string;
			profilePictureUrl?: string;
		}) => {
			const res = await fetch("/api/db/user-settings", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ...data, action: "updateProfile" }),
			});
			const result = await res.json();
			return result.userSettings as UserSettings;
		},
		onSuccess: (data: UserSettings) => {
			queryClient.invalidateQueries({
				queryKey: ["userSettings", data.experienceId, data.userId],
			});
		},
	});
}
