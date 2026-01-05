import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";

// Instagram OAuth Configuration (Meta/Facebook)
const INSTAGRAM_CLIENT_ID = process.env.INSTAGRAM_CLIENT_ID;
const INSTAGRAM_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/instagram/callback`
	: "http://localhost:3000/api/oauth/instagram/callback";

// GET /api/oauth/instagram - Initiate OAuth flow
export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const experienceId = searchParams.get("experienceId");
		const userId = searchParams.get("userId");
		const returnUrl = searchParams.get("returnUrl");

		if (!experienceId || !userId) {
			return NextResponse.json(
				{ error: "experienceId and userId are required" },
				{ status: 400 },
			);
		}

		if (!INSTAGRAM_CLIENT_ID) {
			return NextResponse.json(
				{ error: "Instagram OAuth is not configured" },
				{ status: 500 },
			);
		}

		// Generate state for CSRF protection
		const state = crypto.randomBytes(16).toString("hex");

		// Store state in cookies
		const cookieStore = await cookies();
		cookieStore.set("instagram_oauth_state", state, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			maxAge: 600, // 10 minutes
		});
		cookieStore.set(
			"instagram_oauth_context",
			JSON.stringify({ experienceId, userId, returnUrl }),
			{
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: 600,
			},
		);

		// Instagram Basic Display API scopes
		// Note: For business accounts, you'd use Instagram Graph API with different scopes
		const scopes = ["user_profile", "user_media"].join(",");

		// Build authorization URL
		const authUrl = new URL("https://api.instagram.com/oauth/authorize");
		authUrl.searchParams.set("client_id", INSTAGRAM_CLIENT_ID);
		authUrl.searchParams.set("redirect_uri", INSTAGRAM_CALLBACK_URL);
		authUrl.searchParams.set("scope", scopes);
		authUrl.searchParams.set("response_type", "code");
		authUrl.searchParams.set("state", state);

		return NextResponse.redirect(authUrl.toString());
	} catch (error) {
		console.error("Instagram OAuth initiation error:", error);
		return NextResponse.json(
			{ error: "Failed to initiate OAuth" },
			{ status: 500 },
		);
	}
}
