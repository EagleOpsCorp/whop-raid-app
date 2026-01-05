import { whopSdk } from "@/lib/whop-sdk"
import { headers } from "next/headers"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
	try {
		// Verify user authentication
		const headersList = await headers()
		const { userId } = await whopSdk.verifyUserToken(headersList)
		if (!userId) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
		}

		// Get the file from the request
		const formData = await request.formData()
		const file = formData.get("file") as File
		
		if (!file) {
			return NextResponse.json({ error: "No file provided" }, { status: 400 })
		}

		// Upload to Whop
		const response = await whopSdk.attachments.uploadAttachment({
			file: new File([file], `file-${Date.now()}-${file.name}`, {
				type: file.type,
			}),
			record: "forum_post", // Using forum_post as the record type
		})

		// The response includes the directUploadId and URL
		return NextResponse.json({
			success: true,
			attachmentId: response.directUploadId,
			url: response.attachment.source.url,
		})
	} catch (error) {
		console.error("Error uploading file:", error)
		return NextResponse.json(
			{ error: "Failed to upload file" },
			{ status: 500 }
		)
	}
}