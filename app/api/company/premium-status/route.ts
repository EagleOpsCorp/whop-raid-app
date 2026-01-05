import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { whopSdk } from "@/lib/whop-sdk";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { Company } from "@/lib/models";

export async function POST(request: NextRequest) {
	try {
		// Verify Whop token
		const headersList = await headers();
		const { userId } = await whopSdk.verifyUserToken(headersList);

		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const body = await request.json();
		const { experienceId } = body;

		if (!experienceId) {
			return NextResponse.json(
				{ error: "experienceId required" },
				{ status: 400 },
			);
		}

		// Get user's access to experience
		try {
			const { accessLevel } =
				await whopSdk.access.checkIfUserHasAccessToExperience({
					experienceId,
					userId,
				});

			if (!accessLevel) {
				return NextResponse.json({
					hasPremiumAccess: false,
					reason: "No access to experience",
				});
			}

			// Get experience details to find company
			const experience = await whopSdk.experiences.getExperience({
				experienceId,
			});

			if (!experience?.company?.id) {
				return NextResponse.json({
					hasPremiumAccess: false,
					reason: "Company not found for experience",
				});
			}

			await connectToDatabase();
			const company = await Company.findOne({
				companyId: experience.company.id,
			}).lean();

			const isPremium = company?.isPremium ?? false;
			const hasPremiumAccess = Boolean(accessLevel) && isPremium;
			let reason: string | undefined;
			if (!accessLevel) {
				reason = "No access to experience";
			} else if (!isPremium) {
				reason = "Company is not premium";
			}

			return NextResponse.json({
				companyId: experience.company.id,
				companyName: experience.company.title,
				isPremium,
				hasPremiumAccess,
				expiresAt: company?.expiresAt ?? null,
				subscriptionId: company?.subscriptionId,
				activeSubscriptionIds: company?.activeSubscriptionIds ?? [],
				reason,
			});
		} catch (error) {
			console.error("Error checking company premium status:", error);
			return NextResponse.json(
				{
					hasPremiumAccess: false,
					reason: "Error checking premium status",
				},
				{ status: 500 },
			);
		}
	} catch (error) {
		console.error("Company premium status API error:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 },
		);
	}
}
