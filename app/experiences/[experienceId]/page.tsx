import { whopSdk } from "@/lib/whop-sdk"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ experienceId: string }>
}) {
  const headersList = await headers()
  const { experienceId } = await params
  const { userId } = await whopSdk.verifyUserToken(headersList)

  const result = await whopSdk.access.checkIfUserHasAccessToExperience({
    userId,
    experienceId,
  })

  if (!result.hasAccess || result.accessLevel === 'no_access') {
    redirect('/discover')
  }

  if (result.accessLevel === 'admin') {
    // All admin access control is now handled in AdminWrapper
    // This includes company-wide premium access and paywall logic
    redirect(`/experiences/${experienceId}/admin`)
  }

  redirect(`/experiences/${experienceId}/member`)
}
