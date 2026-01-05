import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Experience } from "@/lib/models";

// GET /api/db/experiences?experienceId=xxx or ?companyId=xxx
export async function GET(request: NextRequest) {
	try {
		await connectToDatabase();
		const { searchParams } = new URL(request.url);
		const experienceId = searchParams.get("experienceId");
		const companyId = searchParams.get("companyId");
		const list = searchParams.get("list");

		if (list === "true") {
			const experiences = await Experience.find().lean();
			return NextResponse.json({ experiences });
		}

		if (experienceId) {
			const experience = await Experience.findOne({ experienceId }).lean();
			return NextResponse.json({ experience });
		}

		if (companyId) {
			const experiences = await Experience.find({ companyId }).lean();
			return NextResponse.json({ experiences });
		}

		return NextResponse.json(
			{ error: "experienceId or companyId is required" },
			{ status: 400 },
		);
	} catch (error) {
		console.error("Error fetching experience:", error);
		return NextResponse.json(
			{ error: "Failed to fetch experience" },
			{ status: 500 },
		);
	}
}

// POST /api/db/experiences - Upsert experience
export async function POST(request: NextRequest) {
	try {
		await connectToDatabase();
		const body = await request.json();
		const { experienceId, companyId, name } = body;

		if (!experienceId || !companyId) {
			return NextResponse.json(
				{ error: "experienceId and companyId are required" },
				{ status: 400 },
			);
		}

		const experience = await Experience.findOneAndUpdate(
			{ experienceId },
			{
				$set: {
					experienceId,
					companyId,
					...(name !== undefined && { name }),
				},
			},
			{ upsert: true, new: true },
		).lean();

		return NextResponse.json({ experience });
	} catch (error) {
		console.error("Error upserting experience:", error);
		return NextResponse.json(
			{ error: "Failed to upsert experience" },
			{ status: 500 },
		);
	}
}
