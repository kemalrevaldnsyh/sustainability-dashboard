'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else { router.push('/dashboard'); router.refresh() }
  }

  return (
    <div style={{minHeight:'100vh',background:'#F5F3F2',display:'flex',flexDirection:'column'}}>
      <nav style={{background:'white',borderBottom:'1px solid rgba(139,26,26,0.08)',padding:'0 40px',height:60,display:'flex',alignItems:'center',boxShadow:'0 1px 8px rgba(0,0,0,0.06)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:34,height:34,background:'#8B1A1A',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}>
            <span style={{color:'white',fontWeight:700,fontSize:16}}>S</span>
          </div>
          <div>
            <div style={{fontWeight:700,fontSize:15,color:'#1A0A0A'}}>SLMS Portal</div>
            <div style={{fontSize:10,color:'#9C8080',textTransform:'uppercase',letterSpacing:1}}>Sustainability Management</div>
          </div>
        </div>
      </nav>

      <div style={{background:'linear-gradient(135deg, #1A0808 0%, #2D0D0D 30%, #6B1515 70%, #8B2020 100%)',padding:'72px 80px',flex:1,display:'flex',alignItems:'center',gap:80}}>
        <div style={{flex:1,maxWidth:480}}>
          <div style={{fontSize:11,fontWeight:600,letterSpacing:2,textTransform:'uppercase',color:'rgba(255,255,255,0.5)',marginBottom:16}}>Internal Portal</div>
          <h1 style={{fontFamily:'Playfair Display, serif',fontSize:48,color:'white',lineHeight:1.15,fontWeight:700,marginBottom:16}}>
            Sustainability<br /><span style={{color:'#E05050'}}>Management</span><br />System
          </h1>
          <p style={{fontSize:15,color:'rgba(255,255,255,0.5)',lineHeight:1.7,fontWeight:300}}>
            Access mill data, traceability records, and grievance management for internal monitoring and auditing.
          </p>
        </div>

        <div style={{background:'white',borderRadius:16,padding:'36px 40px',width:380,boxShadow:'0 24px 64px rgba(0,0,0,0.3)',flexShrink:0}}>
          <h2 style={{fontFamily:'Playfair Display, serif',fontSize:24,color:'#1A0A0A',marginBottom:6,fontWeight:600}}>Sign In</h2>
          <p style={{fontSize:13,color:'#9C8080',marginBottom:28}}>Internal access only</p>
          <form onSubmit={handleLogin}>
            <div style={{marginBottom:16}}>
              <label style={{display:'block',fontSize:11,fontWeight:600,letterSpacing:0.8,textTransform:'uppercase',color:'#7C6565',marginBottom:6}}>Email</label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@company.com"
                style={{width:'100%',padding:'10px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:14,outline:'none'}} />
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:'block',fontSize:11,fontWeight:600,letterSpacing:0.8,textTransform:'uppercase',color:'#7C6565',marginBottom:6}}>Password</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"
                style={{width:'100%',padding:'10px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:14,outline:'none'}} />
            </div>
            {error && <div style={{background:'#FEF2F2',border:'1px solid #FECACA',color:'#B91C1C',padding:'10px 14px',borderRadius:8,fontSize:13,marginBottom:16}}>{error}</div>}
            <button type="submit" disabled={loading}
              style={{width:'100%',padding:'12px',background:loading?'#9C8080':'#8B1A1A',color:'white',border:'none',borderRadius:8,fontSize:14,fontWeight:600,cursor:loading?'not-allowed':'pointer'}}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
