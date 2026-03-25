'use client'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase'

const menuItems = [
  { label: 'Dashboard',            href: '/dashboard',   icon: '▦' },
  { label: 'Mill Onboarding',      href: '/mills',       icon: '🏭' },
  { label: 'TTM / TTP',            href: '/ttp',         icon: '🌿' },
  { label: 'Grievance',            href: '/grievances',  icon: '📋' },
  { label: 'Certifications',       href: '/certifications', icon: '✅', soon: true },
  { label: 'BL Monitoring',        href: '/bl-monitoring',  icon: '🔍', soon: true },
]

export default function Sidebar({ userEmail, role }: { userEmail: string; role: string }) {
  const router = useRouter()
  const pathname = usePathname()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside style={{width:240,background:'#1A0808',minHeight:'100vh',display:'flex',flexDirection:'column',flexShrink:0}}>
      {/* Logo */}
      <div style={{padding:'20px 20px 16px',borderBottom:'1px solid rgba(255,255,255,0.07)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:34,height:34,background:'#8B1A1A',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}>
            <span style={{color:'white',fontWeight:700,fontSize:16}}>S</span>
          </div>
          <div>
            <div style={{fontWeight:700,fontSize:14,color:'white'}}>SLMS Portal</div>
            <div style={{fontSize:10,color:'rgba(255,255,255,0.4)',textTransform:'uppercase',letterSpacing:1}}>Sustainability</div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div style={{padding:'14px 20px',borderBottom:'1px solid rgba(255,255,255,0.07)'}}>
        <div style={{fontSize:11,color:'rgba(255,255,255,0.4)',marginBottom:4}}>Signed in as</div>
        <div style={{fontSize:13,color:'rgba(255,255,255,0.85)',fontWeight:500,wordBreak:'break-all'}}>{userEmail}</div>
        <span style={{display:'inline-block',marginTop:6,padding:'2px 8px',background: role==='admin'?'#8B1A1A':'rgba(255,255,255,0.1)',borderRadius:20,fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'white'}}>
          {role}
        </span>
      </div>

      {/* Nav */}
      <nav style={{flex:1,padding:'12px 12px'}}>
        <div style={{fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:1,color:'rgba(255,255,255,0.3)',padding:'4px 8px',marginBottom:4}}>Main Menu</div>
        {menuItems.map(item => {
          const active = pathname === item.href
          return (
            <button key={item.href}
              onClick={() => !item.soon && router.push(item.href)}
              style={{
                width:'100%',display:'flex',alignItems:'center',gap:10,padding:'9px 12px',
                background: active ? 'rgba(139,26,26,0.5)' : 'transparent',
                border: active ? '1px solid rgba(139,26,26,0.6)' : '1px solid transparent',
                borderRadius:8,cursor:item.soon?'not-allowed':'pointer',
                marginBottom:2,textAlign:'left',transition:'all 0.15s',
                opacity: item.soon ? 0.4 : 1,
              }}
              onMouseEnter={e => { if(!active && !item.soon) (e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.06)' }}
              onMouseLeave={e => { if(!active) (e.currentTarget as HTMLElement).style.background='transparent' }}
            >
              <span style={{fontSize:14}}>{item.icon}</span>
              <span style={{fontSize:13,fontWeight:active?600:400,color:active?'white':'rgba(255,255,255,0.7)',flex:1}}>{item.label}</span>
              {item.soon && <span style={{fontSize:9,color:'rgba(255,255,255,0.3)',textTransform:'uppercase'}}>Soon</span>}
            </button>
          )
        })}
      </nav>

      {/* Logout */}
      <div style={{padding:'12px 12px',borderTop:'1px solid rgba(255,255,255,0.07)'}}>
        <button onClick={handleLogout}
          style={{width:'100%',padding:'9px 12px',background:'transparent',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,color:'rgba(255,255,255,0.6)',fontSize:13,cursor:'pointer',display:'flex',alignItems:'center',gap:8}}
          onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.06)'}}
          onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent'}}
        >
          <span>↩</span> Sign out
        </button>
      </div>
    </aside>
  )
}
