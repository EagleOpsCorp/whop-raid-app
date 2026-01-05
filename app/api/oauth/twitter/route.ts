import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";

// Twitter OAuth 2.0 Configuration
const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID;
const TWITTER_CALLBACK_URL = process.env.NEXT_PUBLIC_APP_URL
	? `${process.env.NEXT_PUBLIC_APP_URL}/api/oauth/twitter/callback`
	: "http://localhost:3000/api/oauth/twitter/callback";

// Generate code verifier and challenge for PKCE
function generatePKCE() {
	const codeVerifier = crypto.randomBytes(32).toString("base64url");
	const codeChallenge = crypto
		.createHash("sha256")
		.update(codeVerifier)
		.digest("base64url");
	return { codeVerifier, codeChallenge };
}

// GET /api/oauth/twitter - Initiate OAuth flow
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

		if (!TWITTER_CLIENT_ID) {
			return NextResponse.json(
				{ error: "Twitter OAuth is not configured" },
				{ status: 500 },
			);
		}

		// Generate PKCE values
		const { codeVerifier, codeChallenge } = generatePKCE();

		// Generate state for CSRF protection
		const state = crypto.randomBytes(16).toString("hex");

		// Store state and code verifier in cookies
		const cookieStore = await cookies();
		cookieStore.set("twitter_oauth_state", state, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			maxAge: 600, // 10 minutes
		});
		cookieStore.set("twitter_code_verifier", codeVerifier, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			maxAge: 600,
		});
		cookieStore.set(
			"twitter_oauth_context",
			JSON.stringify({ experienceId, userId, returnUrl }),
			{
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: 600,
			},
		);

		// Scopes needed for verification
		const scopes = [
			"tweet.read",
			"users.read",
			"follows.read",
			"like.read",
		].join("%20");

		// Build authorization URL
		const authUrl = new URL("https://twitter.com/i/oauth2/authorize");
		authUrl.searchParams.set("response_type", "code");
		authUrl.searchParams.set("client_id", TWITTER_CLIENT_ID);
		authUrl.searchParams.set("redirect_uri", TWITTER_CALLBACK_URL);
		authUrl.searchParams.set("scope", scopes);
		authUrl.searchParams.set("state", state);
		authUrl.searchParams.set("code_challenge", codeChallenge);
		authUrl.searchParams.set("code_challenge_method", "S256");

		return NextResponse.redirect(authUrl.toString());
	} catch (error) {
		console.error("Twitter OAuth initiation error:", error);
		return NextResponse.json(
			{ error: "Failed to initiate OAuth" },
			{ status: 500 },
		);
	}
}
