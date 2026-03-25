import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase-server'
import Sidebar from '@/components/layout/Sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerSupabase()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', session.user.id)
    .single()

  return (
    <div style={{display:'flex',minHeight:'100vh',background:'#F5F3F2'}}>
      <Sidebar userEmail={session.user.email!} role={profile?.role ?? 'user'} />
      <main style={{flex:1,overflow:'auto'}}>
        {children}
      </main>
    </div>
  )
}
