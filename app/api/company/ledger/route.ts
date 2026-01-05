import { NextRequest, NextResponse } from "next/server";
import { Whop } from "@whop/sdk";

export async function GET(req: NextRequest) {
	const searchParams = req.nextUrl.searchParams;
	const companyId = searchParams.get("companyId");

	if (!companyId) {
		return NextResponse.json({ error: "Missing companyId" }, { status: 400 });
	}

	const apiKey = process.env.WHOP_API_KEY;
	if (!apiKey) {
		console.error("WHOP_API_KEY is not set in Next.js environment");
		return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
	}

	try {
		const client = new Whop({ apiKey });
		
		// Based on the SDK docs, retrieve accepts an ID, company ID, or user ID.
		const ledger = await client.ledgerAccounts.retrieve(companyId);

		if (ledger) {
			const usdBalance = ledger.balances.find((b) => b.currency === "usd");
			const primaryBalance = usdBalance || ledger.balances[0];

			if (primaryBalance) {
				return NextResponse.json({
					id: ledger.id,
					balance: primaryBalance.balance,
					currency: primaryBalance.currency,
				});
			}
		}

		return NextResponse.json({ error: "No balance found" }, { status: 404 });
	} catch (error) {
		console.error("Failed to fetch ledger:", error);
		// Return 500 but with specific message if needed, or generic
		return NextResponse.json(
			{ error: error instanceof Error ? error.message : "Failed to fetch ledger" },
			{ status: 500 }
		);
	}
}
