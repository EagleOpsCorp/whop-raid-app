"use client"
import { useQuery } from '@tanstack/react-query'
import { Text, Spinner, Avatar } from 'frosted-ui'
import type { WhopUser } from '@/app/types/whop'

const API_BASE = 'https://api.whop.com/v2'

interface UserDisplayProps {
  userId: string
  field: 'username' | 'email' | 'avatar'
  fallback: string
}

export function UserDisplay({ userId, field, fallback }: UserDisplayProps) {
  const query = useQuery<WhopUser | null>({
    queryKey: ['user', userId],
    queryFn: async (): Promise<WhopUser | null> => {
      try {
        const res = await fetch(`${API_BASE}/users/${userId}`, {
          headers: {
            'Authorization': `Bearer ${process.env.NEXT_PUBLIC_WHOP_API_KEY}`,
            'Accept': 'application/json'
          }
        })
        if (!res.ok) return null
        const json = await res.json()
        return json.data as WhopUser
      } catch {
        return null
      }
    },
    staleTime: 60000, // Cache for 1 minute
    retry: false
  })

  if ('isPending' in query && query.isPending) return <Spinner size="1" />
  
  const data = query.data
  
  if (field === 'avatar') {
    const profilePicture = data?.profile_picture_url || data?.profilePicture
    const username = data?.username || fallback
    const initials = username.slice(0, 2).toUpperCase()
    
    return (
      <Avatar 
        size="2" 
        src={profilePicture || undefined} 
        fallback={initials}
      />
    )
  }
  
  const value = data?.[field]
  return <Text as="span" size="2">{value || fallback}</Text>
}