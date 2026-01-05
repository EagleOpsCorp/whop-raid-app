import { NextRequest } from 'next/server'
import { whopSdk } from '@/lib/whop-sdk'

export async function POST(req: NextRequest) {
  try {
    // Check if it's JSON or FormData
    const contentType = req.headers.get('content-type')
    let planId = ''
    let productId = ''
    let experienceId = ''
    
    console.log("💳 CHECKOUT API CALLED:")
    console.log("  - Content-Type:", contentType)
    console.log("  - Environment variables:")
    console.log("    - NEXT_PUBLIC_WHOP_PLAN_ID:", process.env.NEXT_PUBLIC_WHOP_PLAN_ID)
    console.log("    - NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID:", process.env.NEXT_PUBLIC_WHOP_PREMIUM_PRODUCT_ID)
    
    if (contentType?.includes('application/json')) {
      // Handle JSON body (from UpgradeModal)
      const body = await req.json()
      console.log("  - JSON Body:", body)
      productId = body.productId || ''
      planId = body.planId || body.productId || '' // Use productId as planId if planId not provided
      experienceId = body.experienceId || ''
    } else {
      // Handle FormData (from PaywallBlock)
      const form = await req.formData()
      console.log("  - FormData entries:", Array.from(form.entries()))
      planId = String(form.get('planId') || '')
      experienceId = String(form.get('experienceId') || '')
    }
    
    console.log("  - Final planId:", planId)
    console.log("  - ProductId (if provided):", productId)
    console.log("  - ExperienceId (if provided):", experienceId)
    
    if (!planId) {
      console.log("  ❌ Missing planId")
      return new Response('Missing planId', { status: 400 })
    }

    // Get company ID from experience if experienceId is provided
    let companyId = ''
    if (experienceId) {
      try {
        const experience = await whopSdk.experiences.getExperience({ experienceId })
        companyId = experience.company.id
        console.log("  - Company ID from experience:", companyId)
      } catch (error) {
        console.error("  ❌ Failed to get company ID from experience:", error)
      }
    }

    // Create a checkout session for the plan with metadata
    console.log("  🔄 Creating checkout session with planId:", planId)
	 // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const checkoutData: any = { planId }
    
    // Add metadata if we have the required data
    if (experienceId || companyId) {
      checkoutData.metadata = {
        experienceId,
        companyId,
        product: 'admin_access'
      }
      console.log("  - Adding metadata to checkout:", checkoutData.metadata)
    }
	 // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const session = await whopSdk.payments.createCheckoutSession(checkoutData)
    console.log("  - Checkout session result:", session)
	 
	 // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const redirectUrl = (session as any)?.url ?? (session as any)?.checkoutUrl
    console.log("  - Redirect URL:", redirectUrl)
    
    if (!redirectUrl) {
      console.log("  ❌ Failed to get redirect URL from session")
      return new Response('Failed to create checkout session', { status: 500 })
    }
    
    console.log("  ✅ Redirecting to:", redirectUrl)
    return Response.redirect(redirectUrl, 302)
  } catch (error) {
    console.error("💳 CHECKOUT API ERROR:", error)
    return new Response('Internal server error', { status: 500 })
  }
}


