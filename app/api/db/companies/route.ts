import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Company } from "@/lib/models";

// GET /api/db/companies?companyId=xxx
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const companyId = searchParams.get("companyId");

		if (!companyId) {
			return NextResponse.json(
				{ error: "companyId is required" },
				{ status: 400 },
			);
		}

		const company = await Company.findOne({ companyId }).lean();
		return NextResponse.json({ company });
	} catch (error) {
		console.error("Error fetching company:", error);
		return NextResponse.json(
			{ error: "Failed to fetch company" },
			{ status: 500 },
		);
	}
}

// POST /api/db/companies - Upsert company
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const {
			companyId,
			isPremium,
			subscriptionId,
			subscribedAt,
			expiresAt,
			activeSubscriptionIds,
		} = body;

		if (!companyId) {
			return NextResponse.json(
				{ error: "companyId is required" },
				{ status: 400 },
			);
		}

		const company = await Company.findOneAndUpdate(
			{ companyId },
			{
				$set: {
					companyId,
					isPremium: isPremium ?? false,
					...(subscriptionId !== undefined && { subscriptionId }),
					...(subscribedAt !== undefined && { subscribedAt }),
					...(expiresAt !== undefined && { expiresAt }),
					...(activeSubscriptionIds !== undefined && { activeSubscriptionIds }),
				},
			},
			{ upsert: true, new: true },
		).lean();

		return NextResponse.json({ company });
	} catch (error) {
		console.error("Error upserting company:", error);
		return NextResponse.json(
			{ error: "Failed to upsert company" },
			{ status: 500 },
		);
	}
}

// PATCH /api/db/companies - Update premium status
export async function PATCH(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const {
			companyId,
			isPremium,
			subscriptionId,
			subscribedAt,
			expiresAt,
			activeSubscriptionIds,
		} = body;

		if (!companyId) {
			return NextResponse.json(
				{ error: "companyId is required" },
				{ status: 400 },
			);
		}

		const updateData: Record<string, unknown> = { isPremium };
		if (subscriptionId !== undefined)
			updateData.subscriptionId = subscriptionId;
		if (subscribedAt !== undefined) updateData.subscribedAt = subscribedAt;
		if (expiresAt !== undefined) updateData.expiresAt = expiresAt;
		if (activeSubscriptionIds !== undefined)
			updateData.activeSubscriptionIds = activeSubscriptionIds;

		const company = await Company.findOneAndUpdate(
			{ companyId },
			{ $set: updateData },
			{ upsert: true, new: true },
		).lean();

		// Also update hasBeenPremium on user settings if becoming premium
		if (isPremium) {
			const { Experience, UserSettings } = await import("@/lib/models");
			const experiences = await Experience.find({ companyId }).lean();
			for (const exp of experiences) {
				await UserSettings.updateMany(
					{ experienceId: exp.experienceId },
					{ $set: { hasBeenPremium: true } },
				);
			}
		}

		return NextResponse.json({ company });
	} catch (error) {
		console.error("Error updating company premium status:", error);
		return NextResponse.json(
			{ error: "Failed to update premium status" },
			{ status: 500 },
		);
	}
}
