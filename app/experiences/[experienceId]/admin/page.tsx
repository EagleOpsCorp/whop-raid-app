import { whopSdk } from "@/lib/whop-sdk"
import { headers } from "next/headers"
import { redirect } from 'next/navigation'
import AdminClientWrapper from "./AdminClientWrapper"

export default async function AdminPage({
  params,
}: {
  params: Promise<{ experienceId: string }>
}) {
  const headersList = await headers()
  const { experienceId } = await params

  let companyId: string | null = null
  let companyTitle: string | null = null
  let companyLogo: string | null = null
  let userId: string | null = null
  let isAdmin = false

  try {
    // Verify user token and get user ID
    const tokenData = await whopSdk.verifyUserToken(headersList)
    userId = tokenData.userId

    // Get the experience to retrieve company information
    const experience = await whopSdk.experiences.getExperience({ experienceId })

    if (experience.company) {
      companyId = experience.company.id
      companyTitle = experience.company.title
      companyLogo = experience.company.logo?.sourceUrl || null

      // Check if user is admin of the company
      const companyAccess = await whopSdk.access.checkIfUserHasAccessToCompany({
        companyId,
        userId
      })

      isAdmin = companyAccess.accessLevel === 'admin'

      if (!isAdmin) {
        redirect(`/experiences/${experienceId}/member`)
      }
    }
  } catch (error) {
    console.error("Error loading company data:", error)
    redirect(`/experiences/${experienceId}/member`)
  }

  return (
    <AdminClientWrapper
      experienceId={experienceId}
      companyId={companyId || ""}
      companyTitle={companyTitle || undefined}
      companyLogo={companyLogo || undefined}
      userId={userId || ""}
      isAdmin={isAdmin}
    />
  )
}