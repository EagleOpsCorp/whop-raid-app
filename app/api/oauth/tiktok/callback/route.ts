import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { UserSettings } from "@/lib/models";

const TIKTOK_CLIENT_KEY = process.env.TIKTOK_CLIENT_KEY;
const TIKTOK_CLIENT_SECRET = process.env.TIKTOK_CLIENT_SECRET;
const TIKTOK_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/tiktok/callback`
	: "http://localhost:3000/api/oauth/tiktok/callback";

interface TikTokTokenResponse {
	access_token: string;
	refresh_token: string;
	open_id: string;
	expires_in: number;
	token_type: string;
}

interface TikTokUserResponse {
	data: {
		user: {
			open_id: string;
			union_id: string;
			avatar_url: string;
			display_name: string;
			username?: string;
		};
	};
	error: {
		code: string;
		message: string;
	};
}

// GET /api/oauth/tiktok/callback - Handle OAuth callback
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const code = searchParams.get("code");
		const state = searchParams.get("state");
		const error = searchParams.get("error");

		// Handle OAuth errors
		if (error) {
			console.error("TikTok OAuth error:", error);
			return NextResponse.redirect(
				new URL(`/oauth-error?provider=tiktok&error=${error}`, request.url),
			);
		}

		if (!code || !state) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=tiktok&error=missing_params",
					request.url,
				),
			);
		}

		// Verify state
		const cookieStore = await cookies();
		const storedState = cookieStore.get("tiktok_oauth_state")?.value;
		const contextStr = cookieStore.get("tiktok_oauth_context")?.value;

		if (!storedState || state !== storedState) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=tiktok&error=invalid_state",
					request.url,
				),
			);
		}

		if (!contextStr) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=tiktok&error=missing_context",
					request.url,
				),
			);
		}

		const context = JSON.parse(contextStr) as {
			experienceId: string;
			userId: string;
			returnUrl?: string;
		};

		// Exchange code for token
		const tokenResponse = await fetch(
			"https://open.tiktokapis.com/v2/oauth/token/",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
				},
				body: new URLSearchParams({
					client_key: TIKTOK_CLIENT_KEY || "",
					client_secret: TIKTOK_CLIENT_SECRET || "",
					code,
					grant_type: "authorization_code",
					redirect_uri: TIKTOK_CALLBACK_URL,
				}),
			},
		);

		if (!tokenResponse.ok) {
			const errorData = await tokenResponse.text();
			console.error("TikTok token exchange error:", errorData);
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=tiktok&error=token_exchange",
					request.url,
				),
			);
		}

		const tokenData: TikTokTokenResponse = await tokenResponse.json();

		// Get user info using the access token
		const userResponse = await fetch(
			"https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,username",
			{
				headers: {
					Authorization: `Bearer ${tokenData.access_token}`,
				},
			},
		);

		if (!userResponse.ok) {
			console.error("TikTok user fetch error:", await userResponse.text());
			return NextResponse.redirect(
				new URL("/oauth-error?provider=tiktok&error=user_fetch", request.url),
			);
		}

		const userData: TikTokUserResponse = await userResponse.json();

		if (userData.error?.code) {
			console.error("TikTok user data error:", userData.error);
			return NextResponse.redirect(
				new URL("/oauth-error?provider=tiktok&error=user_data", request.url),
			);
		}

		const user = userData.data.user;

		// Store linked account in user settings
		await connectToDatabase();
		await UserSettings.findOneAndUpdate(
			{
				experienceId: context.experienceId,
				userId: context.userId,
			},
			{
				$set: {
					"linkedAccounts.tiktok": {
						username: user.username || user.display_name,
						userId: user.open_id,
						accessToken: tokenData.access_token,
						refreshToken: tokenData.refresh_token,
						linkedAt: Date.now(),
					},
				},
			},
			{ upsert: true },
		);

		// Clear cookies
		cookieStore.delete("tiktok_oauth_state");
		cookieStore.delete("tiktok_oauth_context");

		// Redirect back to app
		const returnUrl =
			context.returnUrl ||
			`/experiences/${context.experienceId}/member?linked=tiktok`;
		return NextResponse.redirect(new URL(returnUrl, request.url));
	} catch (error) {
		console.error("TikTok OAuth callback error:", error);
		return NextResponse.redirect(
			new URL("/oauth-error?provider=tiktok&error=unknown", request.url),
		);
	}
}
