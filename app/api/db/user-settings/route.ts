import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { UserSettings } from "@/lib/models";

// GET /api/db/user-settings?experienceId=xxx&userId=xxx
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const experienceId = searchParams.get("experienceId");
		const userId = searchParams.get("userId");

		if (!experienceId || !userId) {
			return NextResponse.json(
				{ error: "experienceId and userId are required" },
				{ status: 400 },
			);
		}

		const userSettings = await UserSettings.findOne({
			experienceId,
			userId,
		}).lean();

		return NextResponse.json({ userSettings });
	} catch (error) {
		console.error("Error fetching user settings:", error);
		return NextResponse.json(
			{ error: "Failed to fetch user settings" },
			{ status: 500 },
		);
	}
}

// POST /api/db/user-settings - Get or create user settings
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { experienceId, userId, userName, userUsername, profilePictureUrl } =
			body;

		if (!experienceId || !userId) {
			return NextResponse.json(
				{ error: "experienceId and userId are required" },
				{ status: 400 },
			);
		}

		let userSettings = await UserSettings.findOne({
			experienceId,
			userId,
		});

		if (!userSettings) {
			userSettings = new UserSettings({
				experienceId,
				userId,
				userName,
				userUsername,
				profilePictureUrl,
				onboardingCompleted: false,
			});
			await userSettings.save();
		} else {
			// Update profile info if provided
			if (userName) userSettings.userName = userName;
			if (userUsername) userSettings.userUsername = userUsername;
			if (profilePictureUrl) userSettings.profilePictureUrl = profilePictureUrl;
			userSettings.lastProfileFetchAt = Date.now();
			await userSettings.save();
		}

		return NextResponse.json({ userSettings: userSettings.toObject() });
	} catch (error) {
		console.error("Error creating/getting user settings:", error);
		return NextResponse.json(
			{ error: "Failed to create/get user settings" },
			{ status: 500 },
		);
	}
}

// PATCH /api/db/user-settings - Update user settings
export async function PATCH(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { experienceId, userId, action, ...updateData } = body;

		if (!experienceId || !userId) {
			return NextResponse.json(
				{ error: "experienceId and userId are required" },
				{ status: 400 },
			);
		}

		// Handle link account action
		if (action === "linkAccount") {
			const { platform, username, platformUserId } = updateData;
			if (!platform || !username || !platformUserId) {
				return NextResponse.json(
					{ error: "platform, username, and platformUserId are required" },
					{ status: 400 },
				);
			}

			const userSettings = await UserSettings.findOneAndUpdate(
				{ experienceId, userId },
				{
					$set: {
						[`linkedAccounts.${platform}`]: {
							username,
							userId: platformUserId,
							linkedAt: Date.now(),
						},
					},
				},
				{ new: true, upsert: true },
			).lean();

			return NextResponse.json({ userSettings });
		}

		// Handle unlink account action
		if (action === "unlinkAccount") {
			const { platform } = updateData;
			if (!platform) {
				return NextResponse.json(
					{ error: "platform is required" },
					{ status: 400 },
				);
			}

			const userSettings = await UserSettings.findOneAndUpdate(
				{ experienceId, userId },
				{ $unset: { [`linkedAccounts.${platform}`]: 1 } },
				{ new: true },
			).lean();

			return NextResponse.json({ userSettings });
		}

		// Handle update onboarding action
		if (action === "updateOnboarding") {
			const { onboardingCompleted } = updateData;
			const userSettings = await UserSettings.findOneAndUpdate(
				{ experienceId, userId },
				{ $set: { onboardingCompleted } },
				{ new: true, upsert: true },
			).lean();

			return NextResponse.json({ userSettings });
		}

		// Handle update user names
		if (action === "updateUserNames") {
			const { userName, userUsername } = updateData;
			const setData: Record<string, unknown> = {};
			if (userName !== undefined) setData.userName = userName;
			if (userUsername !== undefined) setData.userUsername = userUsername;

			const userSettings = await UserSettings.findOneAndUpdate(
				{ experienceId, userId },
				{ $set: setData },
				{ new: true },
			).lean();

			return NextResponse.json({ userSettings });
		}

		// Handle update profile
		if (action === "updateProfile") {
			const { userName, userUsername, profilePictureUrl } = updateData;
			const setData: Record<string, unknown> = {
				lastProfileFetchAt: Date.now(),
			};
			if (userName !== undefined) setData.userName = userName;
			if (userUsername !== undefined) setData.userUsername = userUsername;
			if (profilePictureUrl !== undefined)
				setData.profilePictureUrl = profilePictureUrl;

			const userSettings = await UserSettings.findOneAndUpdate(
				{ experienceId, userId },
				{ $set: setData },
				{ new: true },
			).lean();

			return NextResponse.json({ userSettings });
		}

		// Generic update
		const userSettings = await UserSettings.findOneAndUpdate(
			{ experienceId, userId },
			{ $set: updateData },
			{ new: true, upsert: true },
		).lean();

		return NextResponse.json({ userSettings });
	} catch (error) {
		console.error("Error updating user settings:", error);
		return NextResponse.json(
			{ error: "Failed to update user settings" },
			{ status: 500 },
		);
	}
}
