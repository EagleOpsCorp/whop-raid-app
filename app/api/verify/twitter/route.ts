import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { UserSettings } from "@/lib/models";

interface TwitterLinkedAccount {
	username: string;
	userId: string;
	accessToken: string;
	refreshToken?: string;
	linkedAt: number;
}

// Verify Twitter tasks
// POST /api/verify/twitter
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { experienceId, userId, taskType, targetUsername, targetTweetUrl } =
			body;

		if (!experienceId || !userId || !taskType) {
			return NextResponse.json(
				{ error: "experienceId, userId, and taskType are required" },
				{ status: 400 },
			);
		}

		// Get user's linked Twitter account
		await connectToDatabase();
		const userSettings = await UserSettings.findOne({
			experienceId,
			userId,
		}).lean();

		const twitterAccount = userSettings?.linkedAccounts?.twitter as
			| TwitterLinkedAccount
			| undefined;

		if (!twitterAccount?.accessToken) {
			return NextResponse.json({
				verified: false,
				error: "Twitter account not linked",
				requiresAuth: true,
			});
		}

		// Verify based on task type
		let verified = false;
		let error: string | undefined;

		switch (taskType) {
			case "twitter_follow": {
				if (!targetUsername) {
					return NextResponse.json(
						{ error: "targetUsername is required for follow verification" },
						{ status: 400 },
					);
				}
				const followResult = await verifyFollow(
					twitterAccount.accessToken,
					twitterAccount.userId,
					targetUsername,
				);
				verified = followResult.verified;
				error = followResult.error;
				break;
			}

			case "twitter_repost": {
				if (!targetTweetUrl) {
					return NextResponse.json(
						{ error: "targetTweetUrl is required for repost verification" },
						{ status: 400 },
					);
				}
				const repostResult = await verifyRepost(
					twitterAccount.accessToken,
					twitterAccount.userId,
					targetTweetUrl,
				);
				verified = repostResult.verified;
				error = repostResult.error;
				break;
			}

			case "twitter_view":
				// Views cannot be verified via API - mark as honor system
				verified = true;
				break;

			case "twitter_post":
				// Would need to search user's tweets for hashtag
				// This is complex and rate-limited, so often done manually
				verified = false;
				error = "Manual verification required";
				break;

			default:
				return NextResponse.json(
					{ error: `Unknown task type: ${taskType}` },
					{ status: 400 },
				);
		}

		return NextResponse.json({
			verified,
			error,
			linkedAccount: {
				username: twitterAccount.username,
				odUserId: twitterAccount.userId,
			},
		});
	} catch (err) {
		console.error("Twitter verification error:", err);
		return NextResponse.json({ error: "Verification failed" }, { status: 500 });
	}
}

// Verify if user follows a specific account
async function verifyFollow(
	accessToken: string,
	odUserId: string,
	targetUsername: string,
): Promise<{ verified: boolean; error?: string }> {
	try {
		// First, get the target user's ID
		const targetUserResponse = await fetch(
			`https://api.twitter.com/2/users/by/username/${targetUsername}`,
			{
				headers: { Authorization: `Bearer ${accessToken}` },
			},
		);

		if (!targetUserResponse.ok) {
			if (targetUserResponse.status === 429) {
				return { verified: false, error: "Rate limited, try again later" };
			}
			return { verified: false, error: "Could not find target user" };
		}

		const targetUserData = await targetUserResponse.json();
		const targetUserId = targetUserData.data?.id;

		if (!targetUserId) {
			return { verified: false, error: "Target user not found" };
		}

		// Check if user follows target (using v2 API)
		const followingResponse = await fetch(
			`https://api.twitter.com/2/users/${odUserId}/following?user.fields=id&max_results=1000`,
			{
				headers: { Authorization: `Bearer ${accessToken}` },
			},
		);

		if (!followingResponse.ok) {
			if (followingResponse.status === 429) {
				return { verified: false, error: "Rate limited, try again later" };
			}
			return { verified: false, error: "Could not verify follow" };
		}

		const followingData = await followingResponse.json();
		const following = followingData.data || [];
		const isFollowing = following.some(
			(user: { id: string }) => user.id === targetUserId,
		);

		return { verified: isFollowing };
	} catch (err) {
		console.error("Follow verification error:", err);
		return { verified: false, error: "Verification failed" };
	}
}

// Verify if user reposted/retweeted a specific tweet
async function verifyRepost(
	accessToken: string,
	odUserId: string,
	tweetUrl: string,
): Promise<{ verified: boolean; error?: string }> {
	try {
		// Extract tweet ID from URL
		const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
		if (!tweetIdMatch) {
			return { verified: false, error: "Invalid tweet URL" };
		}
		const tweetId = tweetIdMatch[1];

		// Get users who retweeted this tweet
		const retweetersResponse = await fetch(
			`https://api.twitter.com/2/tweets/${tweetId}/retweeted_by`,
			{
				headers: { Authorization: `Bearer ${accessToken}` },
			},
		);

		if (!retweetersResponse.ok) {
			if (retweetersResponse.status === 429) {
				return { verified: false, error: "Rate limited, try again later" };
			}
			return { verified: false, error: "Could not verify repost" };
		}

		const retweetersData = await retweetersResponse.json();
		const retweeters = retweetersData.data || [];
		const hasRetweeted = retweeters.some(
			(user: { id: string }) => user.id === odUserId,
		);

		return { verified: hasRetweeted };
	} catch (err) {
		console.error("Repost verification error:", err);
		return { verified: false, error: "Verification failed" };
	}
}

// Verify if user liked a specific tweet
async function verifyLike(
	accessToken: string,
	odUserId: string,
	tweetUrl: string,
): Promise<{ verified: boolean; error?: string }> {
	try {
		// Extract tweet ID from URL
		const tweetIdMatch = tweetUrl.match(/status\/(\d+)/);
		if (!tweetIdMatch) {
			return { verified: false, error: "Invalid tweet URL" };
		}
		const tweetId = tweetIdMatch[1];

		// Get user's liked tweets (limited to recent ones)
		const likesResponse = await fetch(
			`https://api.twitter.com/2/users/${odUserId}/liked_tweets?max_results=100`,
			{
				headers: { Authorization: `Bearer ${accessToken}` },
			},
		);

		if (!likesResponse.ok) {
			if (likesResponse.status === 429) {
				return { verified: false, error: "Rate limited, try again later" };
			}
			return { verified: false, error: "Could not verify like" };
		}

		const likesData = await likesResponse.json();
		const likedTweets = likesData.data || [];
		const hasLiked = likedTweets.some(
			(tweet: { id: string }) => tweet.id === tweetId,
		);

		return { verified: hasLiked };
	} catch (err) {
		console.error("Like verification error:", err);
		return { verified: false, error: "Verification failed" };
	}
}
