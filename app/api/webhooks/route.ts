import { waitUntil } from "@vercel/functions";
import { makeWebhookValidator } from "@whop/api";
import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Company, Experience, UserSettings } from "@/lib/models";

const validateWebhook = makeWebhookValidator({
	webhookSecret: process.env.WHOP_WEBHOOK_SECRET ?? "fallback",
});

const parseTimestamp = (value: unknown): number | undefined => {
	if (value === null || value === undefined) return undefined;
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string") {
		const numeric = Number(value);
		if (!Number.isNaN(numeric) && Number.isFinite(numeric)) {
			return numeric;
		}
		const parsed = Date.parse(value);
		if (!Number.isNaN(parsed)) {
			return parsed;
		}
	}
	return undefined;
};

async function updateCompanyPremiumStatus(
	companyId: string,
	isPremium: boolean,
	subscriptionId?: string,
	expiresAt?: unknown,
) {
	try {
		await connectToDatabase();

		const updateData: Record<string, unknown> = { isPremium };
		if (subscriptionId !== undefined)
			updateData.subscriptionId = subscriptionId;
		if (expiresAt !== undefined)
			updateData.expiresAt = parseTimestamp(expiresAt);
		if (isPremium) updateData.subscribedAt = Date.now();

		await Company.findOneAndUpdate(
			{ companyId },
			{ $set: updateData },
			{ upsert: true },
		);

		// If becoming premium, update hasBeenPremium on user settings
		if (isPremium) {
			const experiences = await Experience.find({ companyId }).lean();
			for (const exp of experiences) {
				await UserSettings.updateMany(
					{ experienceId: exp.experienceId },
					{ $set: { hasBeenPremium: true } },
				);
			}
		}
	} catch (error) {
		console.error(`Error updating company ${companyId} premium status:`, error);
	}
}

async function checkCompanyPremiumStatus(companyId: string) {
	try {
		await connectToDatabase();
		const company = await Company.findOne({ companyId }).lean();
		return {
			isPremium: company?.isPremium ?? false,
			activeSubscriptionIds: company?.activeSubscriptionIds ?? [],
		};
	} catch (error) {
		console.error(`Error checking company ${companyId} premium status:`, error);
		return { isPremium: false, activeSubscriptionIds: [] };
	}
}

export async function POST(request: NextRequest): Promise<Response> {
	console.log("🔄 WEBHOOK RECEIVED:");
	// Validate the webhook to ensure it's from Whop
	const webhookData = await validateWebhook(request);

	console.log("🔄 WEBHOOK DATA:", webhookData);

	// Handle membership events for subscription tracking
	if (
		webhookData.action === "membership.went_valid" ||
		webhookData.action === "app_membership.went_valid"
	) {
		// User's membership became valid (payment succeeded or trial started)
		const {
			id: membershipId,
			product_id,
			user_id,
			company_buyer_id,
			metadata,
		} = webhookData.data;
		const valid_until = (webhookData.data as { valid_until?: unknown })
			.valid_until;

		console.log("🎯 WEBHOOK - MEMBERSHIP WENT VALID:");
		console.log("  - Membership ID:", membershipId);
		console.log("  - Product ID from webhook:", product_id);
		console.log("  - User ID:", user_id);
		console.log("  - Company Buyer ID:", company_buyer_id);
		console.log("  - Metadata:", metadata);
		console.log("  - Valid until:", valid_until);
		console.log(
			"  - Environment NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID:",
			process.env.NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID,
		);

		// Check if this is for our premium product
		const expectedProductId =
			process.env.NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID || "prod_R6QwZXBFkvwqX";
		console.log("  - Expected product ID:", expectedProductId);
		console.log("  - Product ID match:", product_id === expectedProductId);

		if (product_id === expectedProductId) {
			console.log(`Membership ${membershipId} went valid for user ${user_id}`);

			// Try to get company ID from metadata first, fallback to company_buyer_id
			const companyId = metadata?.companyId || company_buyer_id;
			console.log(
				"  - Company ID (from metadata or company_buyer_id):",
				companyId,
			);

			if (companyId && typeof companyId === "string") {
				waitUntil(
					(async () => {
						await updateCompanyPremiumStatus(
							companyId,
							true,
							membershipId,
							valid_until,
						);
						console.log(`Company ${companyId} marked as premium`);
					})(),
				);
			} else {
				console.log("  ❌ No company ID found in metadata or company_buyer_id");
			}
		}
	} else if (
		webhookData.action === "membership.went_invalid" ||
		webhookData.action === "app_membership.went_invalid"
	) {
		// User's membership became invalid (subscription cancelled, expired, or refunded)
		const {
			id: membershipId,
			product_id,
			user_id,
			company_buyer_id,
			metadata,
		} = webhookData.data;

		console.log("🚫 WEBHOOK - MEMBERSHIP WENT INVALID:");
		console.log("  - Membership ID:", membershipId);
		console.log("  - Product ID from webhook:", product_id);
		console.log("  - User ID:", user_id);
		console.log("  - Company Buyer ID:", company_buyer_id);
		console.log("  - Metadata:", metadata);

		// Check if this is for our premium product
		const expectedProductId =
			process.env.NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID || "prod_R6QwZXBFkvwqX";
		console.log("  - Expected product ID:", expectedProductId);
		console.log("  - Product ID match:", product_id === expectedProductId);

		if (product_id === expectedProductId) {
			console.log(
				`Membership ${membershipId} went invalid for user ${user_id}`,
			);

			// Try to get company ID from metadata first, fallback to company_buyer_id
			const companyId = metadata?.companyId || company_buyer_id;
			console.log(
				"  - Company ID (from metadata or company_buyer_id):",
				companyId,
			);

			if (companyId && typeof companyId === "string") {
				waitUntil(
					(async () => {
						// Check if there are other valid memberships for this company
						const currentStatus = await checkCompanyPremiumStatus(companyId);

						const activeSubscriptions =
							currentStatus.activeSubscriptionIds ?? [];
						if (
							activeSubscriptions.length > 0 &&
							!activeSubscriptions.includes(membershipId)
						) {
							console.log(
								`Skipping downgrade for company ${companyId} – membership ${membershipId} not in active subscription list ${JSON.stringify(activeSubscriptions)}`,
							);
							return;
						}

						await updateCompanyPremiumStatus(companyId, false, membershipId);
						console.log(`Company ${companyId} marked as non-premium`);
					})(),
				);
			} else {
				console.log("  ❌ No company ID found in metadata or company_buyer_id");
			}
		}
	}

	// Make sure to return a 2xx status code quickly. Otherwise the webhook will be retried.
	return new Response("OK", { status: 200 });
}
