// Whop API Types

export interface WhopUser {
  id: string
  username: string
  email?: string
  bio?: string
  phoneVerified: boolean
  bannerImage?: string | null
  createdAt: number
  profilePicture?: string | null
  profile_picture_url?: string | null
  profilePictureUrl?: string | null
}

export interface WhopUserResponse {
  data: WhopUser
}

export interface WhopCurrentUser {
  user?: {
    id: string
    username: string
    email?: string
    bio?: string | null
    phoneVerified: boolean
    bannerImage?: string | null
    createdAt: number
    profilePicture?: string | {
      __typename?: string
      sourceUrl?: string | null
    } | null
  }
}

// TODO: Add your app-specific types here
// export interface CustomAppData {
//   id: string
//   name: string
//   // Add your fields
// }