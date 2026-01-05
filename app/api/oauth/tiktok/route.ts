import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";

// TikTok OAuth Configuration
const TIKTOK_CLIENT_KEY = process.env.TIKTOK_CLIENT_KEY;
const TIKTOK_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/tiktok/callback`
	: "http://localhost:3000/api/oauth/tiktok/callback";

// GET /api/oauth/tiktok - Initiate OAuth flow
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

		if (!TIKTOK_CLIENT_KEY) {
			return NextResponse.json(
				{ error: "TikTok OAuth is not configured" },
				{ status: 500 },
			);
		}

		// Generate CSRF state
		const csrfState = crypto.randomBytes(16).toString("hex");

		// Store state in cookies
		const cookieStore = await cookies();
		cookieStore.set("tiktok_oauth_state", csrfState, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			maxAge: 600, // 10 minutes
		});
		cookieStore.set(
			"tiktok_oauth_context",
			JSON.stringify({ experienceId, userId, returnUrl }),
			{
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: 600,
			},
		);

		// TikTok Login Kit scopes
		const scopes = ["user.info.basic"].join(",");

		// Build authorization URL
		const authUrl = new URL("https://www.tiktok.com/v2/auth/authorize/");
		authUrl.searchParams.set("client_key", TIKTOK_CLIENT_KEY);
		authUrl.searchParams.set("redirect_uri", TIKTOK_CALLBACK_URL);
		authUrl.searchParams.set("scope", scopes);
		authUrl.searchParams.set("response_type", "code");
		authUrl.searchParams.set("state", csrfState);

		return NextResponse.redirect(authUrl.toString());
	} catch (error) {
		console.error("TikTok OAuth initiation error:", error);
		return NextResponse.json(
			{ error: "Failed to initiate OAuth" },
			{ status: 500 },
		);
	}
}
