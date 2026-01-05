import mongoose, { Schema, type Document, type Model } from "mongoose";

// ============== UserSettings ==============
export interface ILinkedAccount {
	username: string;
	userId: string;
	linkedAt: number;
	accessToken?: string;
	refreshToken?: string;
}

export interface ILinkedAccounts {
	twitter?: ILinkedAccount;
	instagram?: ILinkedAccount;
	tiktok?: ILinkedAccount;
}

export interface IUserSettings extends Document {
	experienceId: string;
	userId: string;
	userName?: string;
	userUsername?: string;
	profilePictureUrl?: string;
	lastProfileFetchAt?: number;
	onboardingCompleted: boolean;
	hasBeenPremium?: boolean;
	linkedAccounts?: ILinkedAccounts;
	createdAt: Date;
	updatedAt: Date;
}

const LinkedAccountSchema = new Schema<ILinkedAccount>(
	{
		username: { type: String, required: true },
		userId: { type: String, required: true },
		linkedAt: { type: Number, required: true },
		accessToken: { type: String },
		refreshToken: { type: String },
	},
	{ _id: false },
);

const UserSettingsSchema = new Schema<IUserSettings>(
	{
		experienceId: { type: String, required: true, index: true },
		userId: { type: String, required: true, index: true },
		userName: { type: String },
		userUsername: { type: String },
		profilePictureUrl: { type: String },
		lastProfileFetchAt: { type: Number },
		onboardingCompleted: { type: Boolean, required: true, default: false },
		hasBeenPremium: { type: Boolean },
		linkedAccounts: {
			twitter: LinkedAccountSchema,
			instagram: LinkedAccountSchema,
			tiktok: LinkedAccountSchema,
		},
	},
	{ timestamps: true },
);

UserSettingsSchema.index({ experienceId: 1, userId: 1 }, { unique: true });

// ============== Companies ==============
export interface ICompany extends Document {
	companyId: string;
	isPremium: boolean;
	subscriptionId?: string;
	subscribedAt?: number;
	expiresAt?: number;
	activeSubscriptionIds?: string[];
	createdAt: Date;
	updatedAt: Date;
}

const CompanySchema = new Schema<ICompany>(
	{
		companyId: { type: String, required: true, unique: true, index: true },
		isPremium: { type: Boolean, required: true, default: false },
		subscriptionId: { type: String },
		subscribedAt: { type: Number },
		expiresAt: { type: Number },
		activeSubscriptionIds: [{ type: String }],
	},
	{ timestamps: true },
);

// ============== Experiences ==============
export interface IExperience extends Document {
	experienceId: string;
	companyId: string;
	name?: string;
	createdAt: Date;
	updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
	{
		experienceId: { type: String, required: true, unique: true, index: true },
		companyId: { type: String, required: true, index: true },
		name: { type: String },
	},
	{ timestamps: true },
);

// ============== Giveaways ==============
export type GiveawayStatus = "draft" | "active" | "ended" | "cancelled";
export type PrizeType = "custom" | "money";

export interface IGiveaway extends Document {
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
	winnerId?: string; // Deprecated
	winnerSelectedAt?: number;
	createdBy: string;
	createdAt: Date;
	updatedAt: Date;
}

const GiveawaySchema = new Schema<IGiveaway>(
	{
		experienceId: { type: String, required: true, index: true },
		companyId: { type: String, required: true },
		title: { type: String, required: true },
		description: { type: String },
		imageUrl: { type: String },
		prize: { type: String, required: true },
		prizeType: { type: String, enum: ["custom", "money"] },
		prizeAmount: { type: Number },
		endDate: { type: Number, required: true },
		status: {
			type: String,
			enum: ["draft", "active", "ended", "cancelled"],
			required: true,
			default: "draft",
		},
		numberOfWinners: { type: Number, default: 1 },
		winnerIds: [{ type: String }],
		winnerId: { type: String }, // Deprecated
		winnerSelectedAt: { type: Number },
		createdBy: { type: String, required: true },
	},
	{ timestamps: true },
);

GiveawaySchema.index({ experienceId: 1, status: 1 });

// ============== Tasks ==============
export interface ITaskConfig {
	url?: string;
	username?: string;
	secretCode?: string;
	manualVerification?: boolean;
}

export interface ITask extends Document {
	giveawayId: mongoose.Types.ObjectId;
	experienceId: string;
	title: string;
	description?: string;
	type: string;
	config: ITaskConfig;
	entries: number;
	order: number;
	isRequired: boolean;
	isEnabled: boolean;
	createdAt: Date;
	updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
	{
		giveawayId: {
			type: Schema.Types.ObjectId,
			ref: "Giveaway",
			required: true,
			index: true,
		},
		experienceId: { type: String, required: true },
		title: { type: String, required: true },
		description: { type: String },
		type: { type: String, required: true },
		config: {
			url: { type: String },
			username: { type: String },
			secretCode: { type: String },
			manualVerification: { type: Boolean },
		},
		entries: { type: Number, required: true, default: 1 },
		order: { type: Number, required: true },
		isRequired: { type: Boolean, required: true, default: false },
		isEnabled: { type: Boolean, required: true, default: true },
	},
	{ timestamps: true },
);

// ============== Entries ==============
export type EntryStatus = "approved" | "pending" | "rejected";

export interface IEntry extends Document {
	giveawayId: mongoose.Types.ObjectId;
	taskId: mongoose.Types.ObjectId;
	userId: string;
	experienceId: string;
	status: EntryStatus;
	proofUrl?: string;
	completedAt: number;
	createdAt: Date;
	updatedAt: Date;
}

const EntrySchema = new Schema<IEntry>(
	{
		giveawayId: {
			type: Schema.Types.ObjectId,
			ref: "Giveaway",
			required: true,
			index: true,
		},
		taskId: {
			type: Schema.Types.ObjectId,
			ref: "Task",
			required: true,
		},
		userId: { type: String, required: true },
		experienceId: { type: String, required: true },
		status: {
			type: String,
			enum: ["approved", "pending", "rejected"],
			required: true,
			default: "pending",
		},
		proofUrl: { type: String },
		completedAt: { type: Number, required: true },
	},
	{ timestamps: true },
);

EntrySchema.index({ giveawayId: 1, userId: 1 });
EntrySchema.index({ taskId: 1, userId: 1 });

// ============== Winners ==============
export interface IWinner extends Document {
	giveawayId: mongoose.Types.ObjectId;
	experienceId: string;
	userId: string;
	totalEntries: number;
	selectedAt: number;
	participantCount: number;
	totalEntriesPool: number;
	createdAt: Date;
	updatedAt: Date;
}

const WinnerSchema = new Schema<IWinner>(
	{
		giveawayId: {
			type: Schema.Types.ObjectId,
			ref: "Giveaway",
			required: true,
			index: true,
		},
		experienceId: { type: String, required: true },
		userId: { type: String, required: true },
		totalEntries: { type: Number, required: true },
		selectedAt: { type: Number, required: true },
		participantCount: { type: Number, required: true },
		totalEntriesPool: { type: Number, required: true },
	},
	{ timestamps: true },
);

// ============== Analytics ==============
export interface IAnalytics extends Document {
	giveawayId: mongoose.Types.ObjectId;
	experienceId: string;
	date: string; // ISO date YYYY-MM-DD
	views: number;
	uniqueVisitors: number;
	entries: number;
	createdAt: Date;
	updatedAt: Date;
}

const AnalyticsSchema = new Schema<IAnalytics>(
	{
		giveawayId: {
			type: Schema.Types.ObjectId,
			ref: "Giveaway",
			required: true,
			index: true,
		},
		experienceId: { type: String, required: true },
		date: { type: String, required: true },
		views: { type: Number, required: true, default: 0 },
		uniqueVisitors: { type: Number, required: true, default: 0 },
		entries: { type: Number, required: true, default: 0 },
	},
	{ timestamps: true },
);

AnalyticsSchema.index({ giveawayId: 1, date: 1 }, { unique: true });

// ============== Model Exports ==============
// Use existing models if they exist (for hot reloading in development)
export const UserSettings: Model<IUserSettings> =
	mongoose.models.UserSettings ||
	mongoose.model<IUserSettings>("UserSettings", UserSettingsSchema);

export const Company: Model<ICompany> =
	mongoose.models.Company || mongoose.model<ICompany>("Company", CompanySchema);

export const Experience: Model<IExperience> =
	mongoose.models.Experience ||
	mongoose.model<IExperience>("Experience", ExperienceSchema);

export const Giveaway: Model<IGiveaway> =
	mongoose.models.Giveaway ||
	mongoose.model<IGiveaway>("Giveaway", GiveawaySchema);

export const Task: Model<ITask> =
	mongoose.models.Task || mongoose.model<ITask>("Task", TaskSchema);

export const Entry: Model<IEntry> =
	mongoose.models.Entry || mongoose.model<IEntry>("Entry", EntrySchema);

export const Winner: Model<IWinner> =
	mongoose.models.Winner || mongoose.model<IWinner>("Winner", WinnerSchema);

export const Analytics: Model<IAnalytics> =
	mongoose.models.Analytics ||
	mongoose.model<IAnalytics>("Analytics", AnalyticsSchema);
