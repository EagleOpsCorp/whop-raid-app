export default async function ExperienceLayout({
  children,
}: {
  children: React.ReactNode
  params: Promise<{ experienceId: string }>
}) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  )
}


