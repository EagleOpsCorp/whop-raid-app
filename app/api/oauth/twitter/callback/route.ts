import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { UserSettings } from "@/lib/models";

const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID;
const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET;
const TWITTER_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/twitter/callback`
	: "http://localhost:3000/api/oauth/twitter/callback";

interface TwitterTokenResponse {
	access_token: string;
	refresh_token?: string;
	expires_in: number;
	token_type: string;
	scope: string;
}

interface TwitterUserResponse {
	data: {
		id: string;
		name: string;
		username: string;
		profile_image_url?: string;
	};
}

// GET /api/oauth/twitter/callback - Handle OAuth callback
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const code = searchParams.get("code");
		const state = searchParams.get("state");
		const error = searchParams.get("error");

		// Handle OAuth errors
		if (error) {
			console.error("Twitter OAuth error:", error);
			return NextResponse.redirect(
				new URL(`/oauth-error?provider=twitter&error=${error}`, request.url),
			);
		}

		if (!code || !state) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=twitter&error=missing_params",
					request.url,
				),
			);
		}

		// Verify state
		const cookieStore = await cookies();
		const storedState = cookieStore.get("twitter_oauth_state")?.value;
		const codeVerifier = cookieStore.get("twitter_code_verifier")?.value;
		const contextStr = cookieStore.get("twitter_oauth_context")?.value;

		if (!storedState || state !== storedState) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=twitter&error=invalid_state",
					request.url,
				),
			);
		}

		if (!codeVerifier || !contextStr) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=twitter&error=missing_context",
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
			"https://api.twitter.com/2/oauth2/token",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Authorization: `Basic ${Buffer.from(`${TWITTER_CLIENT_ID}:${TWITTER_CLIENT_SECRET}`).toString("base64")}`,
				},
				body: new URLSearchParams({
					code,
					grant_type: "authorization_code",
					client_id: TWITTER_CLIENT_ID || "",
					redirect_uri: TWITTER_CALLBACK_URL,
					code_verifier: codeVerifier,
				}),
			},
		);

		if (!tokenResponse.ok) {
			const errorData = await tokenResponse.text();
			console.error("Twitter token exchange error:", errorData);
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=twitter&error=token_exchange",
					request.url,
				),
			);
		}

		const tokenData: TwitterTokenResponse = await tokenResponse.json();

		// Get user info
		const userResponse = await fetch("https://api.twitter.com/2/users/me", {
			headers: {
				Authorization: `Bearer ${tokenData.access_token}`,
			},
		});

		if (!userResponse.ok) {
			console.error("Twitter user fetch error:", await userResponse.text());
			return NextResponse.redirect(
				new URL("/oauth-error?provider=twitter&error=user_fetch", request.url),
			);
		}

		const userData: TwitterUserResponse = await userResponse.json();

		// Store linked account in user settings
		await connectToDatabase();
		await UserSettings.findOneAndUpdate(
			{
				experienceId: context.experienceId,
				userId: context.userId,
			},
			{
				$set: {
					"linkedAccounts.twitter": {
						username: userData.data.username,
						userId: userData.data.id,
						accessToken: tokenData.access_token,
						refreshToken: tokenData.refresh_token,
						linkedAt: Date.now(),
					},
				},
			},
			{ upsert: true },
		);

		// Clear cookies
		cookieStore.delete("twitter_oauth_state");
		cookieStore.delete("twitter_code_verifier");
		cookieStore.delete("twitter_oauth_context");

		// Redirect back to app
		const returnUrl =
			context.returnUrl ||
			`/experiences/${context.experienceId}/member?linked=twitter`;
		return NextResponse.redirect(new URL(returnUrl, request.url));
	} catch (error) {
		console.error("Twitter OAuth callback error:", error);
		return NextResponse.redirect(
			new URL("/oauth-error?provider=twitter&error=unknown", request.url),
		);
	}
}
