import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { UserSettings } from "@/lib/models";

const INSTAGRAM_CLIENT_ID = process.env.INSTAGRAM_CLIENT_ID;
const INSTAGRAM_CLIENT_SECRET = process.env.INSTAGRAM_CLIENT_SECRET;
const INSTAGRAM_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/instagram/callback`
	: "http://localhost:3000/api/oauth/instagram/callback";

interface InstagramTokenResponse {
	access_token: string;
	user_id: number;
}

interface InstagramUserResponse {
	id: string;
	username: string;
}

// GET /api/oauth/instagram/callback - Handle OAuth callback
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const code = searchParams.get("code");
		const state = searchParams.get("state");
		const error = searchParams.get("error");

		// Handle OAuth errors
		if (error) {
			console.error("Instagram OAuth error:", error);
			return NextResponse.redirect(
				new URL(`/oauth-error?provider=instagram&error=${error}`, request.url),
			);
		}

		if (!code || !state) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=instagram&error=missing_params",
					request.url,
				),
			);
		}

		// Verify state
		const cookieStore = await cookies();
		const storedState = cookieStore.get("instagram_oauth_state")?.value;
		const contextStr = cookieStore.get("instagram_oauth_context")?.value;

		if (!storedState || state !== storedState) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=instagram&error=invalid_state",
					request.url,
				),
			);
		}

		if (!contextStr) {
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=instagram&error=missing_context",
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
			"https://api.instagram.com/oauth/access_token",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
				},
				body: new URLSearchParams({
					client_id: INSTAGRAM_CLIENT_ID || "",
					client_secret: INSTAGRAM_CLIENT_SECRET || "",
					grant_type: "authorization_code",
					redirect_uri: INSTAGRAM_CALLBACK_URL,
					code,
				}),
			},
		);

		if (!tokenResponse.ok) {
			const errorData = await tokenResponse.text();
			console.error("Instagram token exchange error:", errorData);
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=instagram&error=token_exchange",
					request.url,
				),
			);
		}

		const tokenData: InstagramTokenResponse = await tokenResponse.json();

		// Get user info using the access token
		const userResponse = await fetch(
			`https://graph.instagram.com/me?fields=id,username&access_token=${tokenData.access_token}`,
		);

		if (!userResponse.ok) {
			console.error("Instagram user fetch error:", await userResponse.text());
			return NextResponse.redirect(
				new URL(
					"/oauth-error?provider=instagram&error=user_fetch",
					request.url,
				),
			);
		}

		const userData: InstagramUserResponse = await userResponse.json();

		// Store linked account in user settings
		await connectToDatabase();
		await UserSettings.findOneAndUpdate(
			{
				experienceId: context.experienceId,
				userId: context.userId,
			},
			{
				$set: {
					"linkedAccounts.instagram": {
						username: userData.username,
						userId: userData.id,
						accessToken: tokenData.access_token,
						linkedAt: Date.now(),
					},
				},
			},
			{ upsert: true },
		);

		// Clear cookies
		cookieStore.delete("instagram_oauth_state");
		cookieStore.delete("instagram_oauth_context");

		// Redirect back to app
		const returnUrl =
			context.returnUrl ||
			`/experiences/${context.experienceId}/member?linked=instagram`;
		return NextResponse.redirect(new URL(returnUrl, request.url));
	} catch (error) {
		console.error("Instagram OAuth callback error:", error);
		return NextResponse.redirect(
			new URL("/oauth-error?provider=instagram&error=unknown", request.url),
		);
	}
}
