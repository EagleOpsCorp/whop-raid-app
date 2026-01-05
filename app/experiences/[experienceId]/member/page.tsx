import { whopSdk } from "@/lib/whop-sdk"
import { headers } from "next/headers"
import MemberClientWrapper from "./MemberClientWrapper"

export default async function MemberPage({
  params,
}: {
  params: Promise<{ experienceId: string }>
}) {
  const headersList = await headers()
  const { experienceId } = await params

  let userId: string | null = null
  let companyData: {
    id: string
    title: string
    logo?: { sourceUrl?: string | null } | null
  } | null = null

  try {
    // Extract the user ID from the verified auth JWT token in headers
    const tokenData = await whopSdk.verifyUserToken(headersList)
    userId = tokenData.userId

    // Get the experience to retrieve company information
    const experience = await whopSdk.experiences.getExperience({ experienceId })

    if (experience.company) {
      companyData = {
        id: experience.company.id,
        title: experience.company.title,
        logo: experience.company.logo
      }
    }
  } catch (error) {
    console.error("Error loading user/company data:", error)
  }

  return (
    <MemberClientWrapper
      experienceId={experienceId}
      companyId={companyData?.id || ""}
      companyName={companyData?.title}
      userId={userId || undefined}
      companyLogo={companyData?.logo?.sourceUrl || undefined}
    />
  )
}