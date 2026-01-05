// Utility functions for the experiences API

export type AppType = 'forums' | 'chats' | 'courses'

export interface Experience {
    id: string
    name: string
    appId?: string
    [key: string]: unknown
}

export interface AccessPass {
    id: string
    name: string
    [key: string]: unknown
}

export interface ExperiencesResponse {
    experiences: Experience[]
    totalCount: number
    filteredCount: number
    appType: string
    appId?: string
}

export interface AccessPassesResponse {
    accessPasses: AccessPass[]
}

/**
 * Fetch access passes for a specific experience
 */
export async function fetchAccessPasses(experienceId: string): Promise<AccessPassesResponse> {
    const response = await fetch(`/api/experiences?type=access-passes&experienceId=${experienceId}`)

    if (!response.ok) {
        throw new Error(`Failed to fetch access passes: ${response.statusText}`)
    }

    return response.json()
}

/**
 * Fetch experiences for a specific access pass
 */
export async function fetchExperiencesByAccessPass(
    experienceId: string,
    accessPassId: string,
    appType?: AppType
): Promise<ExperiencesResponse> {
    const params = new URLSearchParams({
        type: 'experiences',
        experienceId,
        accessPassId,
    })

    if (appType) {
        params.append('appType', appType)
    }

    const response = await fetch(`/api/experiences?${params}`)

    if (!response.ok) {
        throw new Error(`Failed to fetch experiences: ${response.statusText}`)
    }

    return response.json()
}

/**
 * Fetch all experiences of a specific app type (forums, chats, courses)
 */
export async function fetchExperiencesByAppType(
    experienceId: string,
    appType: AppType
): Promise<ExperiencesResponse> {
    const params = new URLSearchParams({
        type: 'by-app-type',
        experienceId,
        appType,
    })

    const response = await fetch(`/api/experiences?${params}`)

    if (!response.ok) {
        throw new Error(`Failed to fetch ${appType} experiences: ${response.statusText}`)
    }

    return response.json()
}

/**
 * Example usage in a React component:
 *
 * // Get all forums experiences
 * const forumsData = await fetchExperiencesByAppType(experienceId, 'forums')
 *
 * // Get all courses experiences
 * const coursesData = await fetchExperiencesByAppType(experienceId, 'courses')
 *
 * // Get all chats experiences
 * const chatsData = await fetchExperiencesByAppType(experienceId, 'chats')
 *
 * // Get experiences for a specific access pass, filtered by app type
 * const data = await fetchExperiencesByAccessPass(experienceId, accessPassId, 'forums')
 */