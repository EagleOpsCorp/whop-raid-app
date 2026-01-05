import { NextRequest, NextResponse } from 'next/server'
import { whopSdk } from '@/lib/whop-sdk'
import { headers } from 'next/headers'

// Define app IDs for different types
const APP_IDS = {
    forums: 'app_dYfm2IdXhDMquv',
    chats: 'app_xml5hbizmZPgUT', // Replace with actual chat app ID
    courses: 'app_0vPZThfBpAwLo', // Courses app ID
} as const

type AppType = keyof typeof APP_IDS

export async function GET(request: NextRequest) {
    try {
        // Verify Whop token
        const headersList = await headers()
        const { userId } = await whopSdk.verifyUserToken(headersList)

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get query parameters
        const type = request.nextUrl.searchParams.get('type')
        const experienceId = request.nextUrl.searchParams.get('experienceId')
        const accessPassId = request.nextUrl.searchParams.get('accessPassId')
        const appType = request.nextUrl.searchParams.get('appType') as AppType | null

        // If type is 'access-passes', return access passes for the experience
        if (type === 'access-passes') {
            if (!experienceId) {
                return NextResponse.json({ error: 'Experience ID is required' }, { status: 400 })
            }

            console.log(`[Server] Fetching access passes for experience: ${experienceId}`)

            const accessPasses = await whopSdk.experiences.listAccessPassesForExperience({
                experienceId
            })

            console.log(`[Server] Found ${accessPasses.accessPasses.length} access passes`)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            accessPasses.accessPasses.forEach((pass: any) => {
                console.log(`  - ID: ${pass.id}`)
                console.log(`    Title: ${pass.title || 'N/A'}`)
                console.log(`    Route: ${pass.route || 'N/A'}`)
                console.log(`    Visibility: ${pass.visibility}`)
            })

            return NextResponse.json({ accessPasses: accessPasses.accessPasses })
        }

        // If type is 'forums' or 'chats', return experiences for an access pass filtered by app
        if (type === 'forums' || type === 'chats') {
            if (!accessPassId) {
                return NextResponse.json({ error: 'Access Pass ID is required' }, { status: 400 })
            }

            if (!experienceId) {
                return NextResponse.json({ error: 'Experience ID is required to get company ID' }, { status: 400 })
            }

            // Get the company ID from the current experience
            const currentExperience = await whopSdk.experiences.getExperience({ experienceId })
            if (!currentExperience?.company?.id) {
                console.error('[Server] Could not retrieve company from experience:', currentExperience)
                return NextResponse.json({ error: 'Could not retrieve company ID from experience' }, { status: 500 })
            }

            const companyId = currentExperience.company.id
            const result = await whopSdk.experiences.listExperiences({ first: 50, accessPassId, companyId })
            const allExperiences = result?.experiencesV2?.nodes || []

            const appId = APP_IDS[type as AppType]
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const filtered = allExperiences.filter((exp: any) => exp?.app?.id === appId)

            if (type === 'forums') {
                return NextResponse.json({ forums: filtered, totalCount: allExperiences.length, filteredCount: filtered.length })
            }
            return NextResponse.json({ chats: filtered, totalCount: allExperiences.length, filteredCount: filtered.length })
        }

        // If type is 'experiences', return experiences for an access pass
        if (type === 'experiences') {
            if (!accessPassId) {
                return NextResponse.json({ error: 'Access Pass ID is required for experiences' }, { status: 400 })
            }

            if (!experienceId) {
                return NextResponse.json({ error: 'Experience ID is required to get company ID' }, { status: 400 })
            }

            console.log(`[Server] Fetching experiences for access pass: ${accessPassId}`)

            // Get the company ID from the current experience
            const currentExperience = await whopSdk.experiences.getExperience({
                experienceId
            })

            if (!currentExperience?.company?.id) {
                console.error('[Server] Could not retrieve company from experience:', currentExperience)
                return NextResponse.json({ error: 'Could not retrieve company ID from experience' }, { status: 500 })
            }

            const companyId = currentExperience.company.id
            console.log(`[Server] Using company ID from experience: ${companyId} (${currentExperience.company.title})`)

            const result = await whopSdk.experiences.listExperiences({
                first: 50,
                accessPassId: accessPassId,
                companyId: companyId
            })

            const allExperiences = result?.experiencesV2?.nodes || []

            // Filter by app type if specified
            let filteredExperiences = allExperiences

				console.log(`[Server] All experiences:`, allExperiences)

            if (appType && APP_IDS[appType]) {
                const appId = APP_IDS[appType]
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                filteredExperiences = allExperiences.filter((exp: any) =>
                    exp?.app?.id === appId
                )

                console.log(`[Server] Found ${allExperiences.length} total experiences, ${filteredExperiences.length} ${appType} experiences`)
                console.log(`${appType} experiences:`, filteredExperiences)

                if (filteredExperiences.length === 0) {
                    console.log(`[Server] No ${appType} app experiences found. All experiences:`)
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    allExperiences.forEach((exp: any) => {
                        console.log(`  - ${exp?.name} (App: ${exp?.app?.name}, ID: ${exp?.app?.id})`)
                    })
                }
            } else if (appType) {
                console.log(`[Server] Invalid app type: ${appType}. Valid types: ${Object.keys(APP_IDS).join(', ')}`)
            }

            return NextResponse.json({
                experiences: filteredExperiences,
                totalCount: allExperiences.length,
                filteredCount: filteredExperiences.length,
                appType: appType || 'all'
            })
        }

        // If type is 'by-app-type', return all experiences filtered by app type
        if (type === 'by-app-type') {
            if (!appType || !APP_IDS[appType]) {
                return NextResponse.json({
                    error: `Invalid app type. Valid types: ${Object.keys(APP_IDS).join(', ')}`
                }, { status: 400 })
            }

            if (!experienceId) {
                return NextResponse.json({ error: 'Experience ID is required to get company ID' }, { status: 400 })
            }

            console.log(`[Server] Fetching all ${appType} experiences`)

            // Get the company ID from the current experience
            const currentExperience = await whopSdk.experiences.getExperience({
                experienceId
            })

            if (!currentExperience?.company?.id) {
                console.error('[Server] Could not retrieve company from experience:', currentExperience)
                return NextResponse.json({ error: 'Could not retrieve company ID from experience' }, { status: 500 })
            }

            const companyId = currentExperience.company.id
            console.log(`[Server] Using company ID: ${companyId}`)

            // Fetch all experiences for the company
            const result = await whopSdk.experiences.listExperiences({
                first: 100, // Increase limit to get more experiences
                companyId: companyId
            })

            const allExperiences = result?.experiencesV2?.nodes || []
            const appId = APP_IDS[appType]

            // Filter for the specific app type
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const filteredExperiences = allExperiences.filter((exp: any) =>
                exp?.app?.id === appId
            )

            console.log(`[Server] Found ${filteredExperiences.length} ${appType} experiences out of ${allExperiences.length} total`)

            return NextResponse.json({
                experiences: filteredExperiences,
                totalCount: allExperiences.length,
                filteredCount: filteredExperiences.length,
                appType: appType,
                appId: appId
            })
        }

        // If type is 'courses', support two modes:
        // 1) Given courseExperienceId -> list courses within that experience
        // 2) Given accessPassId + experienceId -> list course experiences filtered by app
        if (type === 'courses') {
            const hasCourseExperienceId = !!request.nextUrl.searchParams.get('courseExperienceId')

            if (!hasCourseExperienceId) {
                // Mode 2: return course experiences for access pass
                if (!accessPassId) {
                    return NextResponse.json({ error: 'Access Pass ID is required for course experiences' }, { status: 400 })
                }
                if (!experienceId) {
                    return NextResponse.json({ error: 'Experience ID is required to get company ID' }, { status: 400 })
                }

                // Get company and list experiences
                const currentExperience = await whopSdk.experiences.getExperience({ experienceId })
                if (!currentExperience?.company?.id) {
                    console.error('[Server] Could not retrieve company from experience:', currentExperience)
                    return NextResponse.json({ error: 'Could not retrieve company ID from experience' }, { status: 500 })
                }
                const companyId = currentExperience.company.id
                const result = await whopSdk.experiences.listExperiences({ first: 50, accessPassId, companyId })
                const allExperiences = result?.experiencesV2?.nodes || []
                const appId = APP_IDS.courses
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const filtered = allExperiences.filter((exp: any) => exp?.app?.id === appId)
                return NextResponse.json({ courses: filtered, totalCount: allExperiences.length, filteredCount: filtered.length })
            }

            // Mode 1: list courses within a specific course experience
            const courseExperienceId = request.nextUrl.searchParams.get('courseExperienceId')

            if (!courseExperienceId) {
                return NextResponse.json({ error: 'Course Experience ID is required' }, { status: 400 })
            }

            console.log(`[Server] Fetching courses for course experience: ${courseExperienceId}`)

            try {
                const result = await whopSdk.courses.listCoursesForExperience({
                    experienceId: courseExperienceId,
                    first: 50
                })

                const courses = result?.courses?.nodes || []

                console.log(`[Server] Found ${courses.length} courses`)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                courses.forEach((course: any) => {
                    console.log(`  - ID: ${course.id}, Title: ${course.title}`)
                    console.log(`    Chapters: ${course.chapters?.length || 0}`)
                })

                return NextResponse.json({
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    courses: courses.map((course: any) => ({
                        id: course.id,
                        title: course.title,
                        description: course.description,
                        tagline: course.tagline,
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        chapters: course.chapters?.map((chapter: any) => ({
                            id: chapter.id,
                            title: chapter.title,
                            order: chapter.order,
                            lessonCount: chapter.lessons?.length || 0
                        })) || []
                    })),
                    totalCount: courses.length
                })
            } catch (error) {
                console.error('[Server] Error fetching courses:', error)
                return NextResponse.json({
                    error: 'Failed to fetch courses',
                    details: error instanceof Error ? error.message : 'Unknown error'
                }, { status: 500 })
            }
        }

        // Default behavior - get access passes for the experience
        if (!experienceId) {
            return NextResponse.json({ error: 'Experience ID is required' }, { status: 400 })
        }

        console.log(`[Server] Default request - Fetching access passes for experience: ${experienceId}`)

        const accessPasses = await whopSdk.experiences.listAccessPassesForExperience({
            experienceId
        })

        console.log(`[Server] Found ${accessPasses.accessPasses.length} access passes (default):`)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        accessPasses.accessPasses.forEach((pass: any) => {
            console.log(`  - ID: ${pass.id}, Title: ${pass.title || 'N/A'}`)
        })

        return NextResponse.json({ accessPasses: accessPasses.accessPasses })
    } catch (error) {
        console.error('Error in experiences API:', error)
        return NextResponse.json({
            error: 'Error processing request',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 })
    }
}