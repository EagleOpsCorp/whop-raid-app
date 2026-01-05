// Task type definitions for giveaway entry methods

export type TaskType =
	// Twitter/X
	| "twitter_follow"
	| "twitter_repost"
	| "twitter_post"
	| "twitter_view"
	// Instagram
	| "instagram_follow"
	| "instagram_visit"
	| "instagram_view"
	| "instagram_like"
	// TikTok
	| "tiktok_follow"
	| "tiktok_view"
	| "tiktok_like"
	// Other
	| "visit_page"
	| "secret_code"
	// App & Music
	| "app_review"
	| "spotify_presave";

export type Platform =
	| "twitter"
	| "instagram"
	| "tiktok"
	| "web"
	| "app"
	| "spotify"
	| "custom";

export type VerificationMethod = "honor" | "code" | "oauth_auto" | "manual";

export interface TaskTypeConfig {
	platform: Platform;
	label: string;
	icon: string;
	description: string;
	configFields: ("url" | "username" | "secretCode")[];
	getActionUrl: (config: { url?: string; username?: string }) => string | null;
	defaultEntries: number;
	verificationMethod: VerificationMethod;
	/** Whether this task supports automatic API verification when user has linked account */
	supportsAutoVerification: boolean;
	placeholder?: string;
}

export const TASK_TYPES: Record<TaskType, TaskTypeConfig> = {
	// Twitter/X
	twitter_follow: {
		platform: "twitter",
		label: "Follow on X",
		icon: "twitter",
		description: "Follow a Twitter/X account",
		configFields: ["username"],
		getActionUrl: (config) =>
			config.username ? `https://twitter.com/${config.username}` : null,
		defaultEntries: 1,
		verificationMethod: "oauth_auto",
		supportsAutoVerification: true,
		placeholder: "username (without @)",
	},
	twitter_repost: {
		platform: "twitter",
		label: "Repost on X",
		icon: "twitter",
		description: "Repost/Retweet a post",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 2,
		verificationMethod: "oauth_auto",
		supportsAutoVerification: true,
		placeholder: "https://twitter.com/...",
	},
	twitter_post: {
		platform: "twitter",
		label: "Post on X",
		icon: "twitter",
		description: "Create a post with specific hashtag",
		configFields: ["username"], // Using username field for hashtag
		getActionUrl: (config) =>
			config.username
				? `https://twitter.com/intent/tweet?text=${encodeURIComponent(config.username)}`
				: null,
		defaultEntries: 3,
		verificationMethod: "manual",
		supportsAutoVerification: false, // Requires searching tweets, complex
		placeholder: "#hashtag or mention",
	},
	twitter_view: {
		platform: "twitter",
		label: "View X Post",
		icon: "twitter",
		description: "View a specific post",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "honor",
		supportsAutoVerification: false, // Views not trackable via API
		placeholder: "https://twitter.com/...",
	},

	// Instagram
	instagram_follow: {
		platform: "instagram",
		label: "Follow on Instagram",
		icon: "instagram",
		description: "Follow an Instagram account",
		configFields: ["username"],
		getActionUrl: (config) =>
			config.username ? `https://instagram.com/${config.username}` : null,
		defaultEntries: 1,
		verificationMethod: "manual",
		supportsAutoVerification: false, // Instagram API very limited
		placeholder: "username (without @)",
	},
	instagram_visit: {
		platform: "instagram",
		label: "Visit Instagram Profile",
		icon: "instagram",
		description: "Visit an Instagram profile",
		configFields: ["username"],
		getActionUrl: (config) =>
			config.username ? `https://instagram.com/${config.username}` : null,
		defaultEntries: 1,
		verificationMethod: "honor",
		supportsAutoVerification: false,
		placeholder: "username (without @)",
	},
	instagram_view: {
		platform: "instagram",
		label: "View Instagram Post",
		icon: "instagram",
		description: "View a specific Instagram post",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "honor",
		supportsAutoVerification: false,
		placeholder: "https://instagram.com/p/...",
	},
	instagram_like: {
		platform: "instagram",
		label: "Like Instagram Photo",
		icon: "instagram",
		description: "Like a specific photo",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "manual",
		supportsAutoVerification: false,
		placeholder: "https://instagram.com/p/...",
	},

	// TikTok
	tiktok_follow: {
		platform: "tiktok",
		label: "Follow on TikTok",
		icon: "tiktok",
		description: "Follow a TikTok account",
		configFields: ["username"],
		getActionUrl: (config) =>
			config.username ? `https://tiktok.com/@${config.username}` : null,
		defaultEntries: 1,
		verificationMethod: "manual",
		supportsAutoVerification: false, // TikTok API very limited
		placeholder: "username (without @)",
	},
	tiktok_view: {
		platform: "tiktok",
		label: "View TikTok Video",
		icon: "tiktok",
		description: "View a specific video",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "honor",
		supportsAutoVerification: false,
		placeholder: "https://tiktok.com/...",
	},
	tiktok_like: {
		platform: "tiktok",
		label: "Like TikTok Video",
		icon: "tiktok",
		description: "Like a specific video",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "manual",
		supportsAutoVerification: false,
		placeholder: "https://tiktok.com/...",
	},

	// Other
	visit_page: {
		platform: "web",
		label: "Visit a Page",
		icon: "link",
		description: "Visit a specific webpage",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 1,
		verificationMethod: "honor",
		supportsAutoVerification: false,
		placeholder: "https://example.com",
	},
	secret_code: {
		platform: "custom",
		label: "Enter Secret Code",
		icon: "key",
		description: "Enter a secret code to earn entries",
		configFields: ["secretCode"],
		getActionUrl: () => null,
		defaultEntries: 5,
		verificationMethod: "code",
		supportsAutoVerification: true, // Code is verified automatically
		placeholder: "Enter the secret code",
	},

	// App & Music
	app_review: {
		platform: "app",
		label: "Rate 5 Stars",
		icon: "star",
		description: "Leave a 5-star review on the App Store",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 5,
		verificationMethod: "manual",
		supportsAutoVerification: false,
		placeholder: "App Store URL",
	},
	spotify_presave: {
		platform: "spotify",
		label: "Pre-save on Spotify",
		icon: "music",
		description: "Pre-save our new release",
		configFields: ["url"],
		getActionUrl: (config) => config.url || null,
		defaultEntries: 3,
		verificationMethod: "honor",
		supportsAutoVerification: false,
		placeholder: "Spotify Pre-save URL",
	},
};

// Helper to get all task types grouped by platform
export function getTaskTypesByPlatform(): Record<Platform, TaskType[]> {
	const grouped: Record<Platform, TaskType[]> = {
		twitter: [],
		instagram: [],
		tiktok: [],
		web: [],
		app: [],
		spotify: [],
		custom: [],
	};

	for (const [type, config] of Object.entries(TASK_TYPES)) {
		grouped[config.platform].push(type as TaskType);
	}

	return grouped;
}

// Helper to check if a task type supports automatic verification
export function supportsAutoVerification(taskType: TaskType): boolean {
	return TASK_TYPES[taskType]?.supportsAutoVerification ?? false;
}

// Helper to get tasks that require manual verification
export function requiresManualVerification(taskType: TaskType): boolean {
	return TASK_TYPES[taskType]?.verificationMethod === "manual";
}

// Helper to get platform display info
export const PLATFORM_INFO: Record<
	Platform,
	{ label: string; color: string; bgColor: string }
> = {
	twitter: {
		label: "X (Twitter)",
		color: "text-black dark:text-white",
		bgColor: "bg-black dark:bg-white/10",
	},
	instagram: {
		label: "Instagram",
		color: "text-pink-600",
		bgColor: "bg-pink-500",
	},
	tiktok: {
		label: "TikTok",
		color: "text-black dark:text-white",
		bgColor: "bg-black dark:bg-white/10",
	},
	web: {
		label: "Website",
		color: "text-blue-600",
		bgColor: "bg-blue-100 dark:bg-blue-900/30",
	},
	custom: {
		label: "Custom",
		color: "text-green-600",
		bgColor: "bg-green-100 dark:bg-green-900/30",
	},
	app: {
		label: "App Store",
		color: "text-blue-500",
		bgColor: "bg-blue-100 dark:bg-blue-900/30",
	},
	spotify: {
		label: "Spotify",
		color: "text-green-500",
		bgColor: "bg-green-100 dark:bg-green-900/30",
	},
};
