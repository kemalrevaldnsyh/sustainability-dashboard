import { createServerSupabase } from '@/lib/supabase-server'

export default async function DashboardPage() {
  const supabase = createServerSupabase()

  const [millsRes, ttpRes, grvRes] = await Promise.all([
    supabase.from('mills').select('id', { count: 'exact', head: true }),
    supabase.from('ttp').select('id', { count: 'exact', head: true }),
    supabase.from('grievances').select('id', { count: 'exact', head: true }),
  ])

  const [openGrvRes, recentMillsRes] = await Promise.all([
    supabase.from('grievances').select('id', { count: 'exact', head: true }).eq('grievance_status', 'Open'),
    supabase.from('mills').select('mill_name, supplier_status, supplier_level, province').order('created_at', { ascending: false }).limit(5),
  ])

  const stats = [
    { label: 'Total Mills',        value: millsRes.count ?? 0,     color: '#8B1A1A', bg: '#F0E9E9' },
    { label: 'TTP Records',        value: ttpRes.count ?? 0,       color: '#1A4A1A', bg: '#E9F0E9' },
    { label: 'Grievances',         value: grvRes.count ?? 0,       color: '#4A3A1A', bg: '#F0EDE9' },
    { label: 'Open Grievances',    value: openGrvRes.count ?? 0,   color: '#B91C1C', bg: '#FEF2F2' },
  ]

  return (
    <div style={{padding:'36px 40px'}}>
      <div style={{marginBottom:32}}>
        <h1 style={{fontFamily:'Playfair Display, serif',fontSize:32,color:'#4A1C1C',marginBottom:6}}>Dashboard</h1>
        <p style={{fontSize:14,color:'#7C6565'}}>Overview of SLMS Sustainability Portal data</p>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:32}}>
        {stats.map(s => (
          <div key={s.label} style={{background:'white',borderRadius:12,padding:'20px 24px',border:`1px solid ${s.bg}`,boxShadow:'0 1px 4px rgba(0,0,0,0.04)'}}>
            <div style={{fontSize:12,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565',marginBottom:8}}>{s.label}</div>
            <div style={{fontSize:32,fontWeight:700,color:s.color}}>{s.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* Recent mills */}
      <div style={{background:'white',borderRadius:12,padding:'24px',border:'1px solid rgba(139,26,26,0.08)',boxShadow:'0 1px 4px rgba(0,0,0,0.04)'}}>
        <h3 style={{fontSize:16,fontWeight:600,color:'#1A0A0A',marginBottom:16}}>Recent Mills</h3>
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid rgba(139,26,26,0.1)'}}>
              {['Mill Name','Province','Supplier Level','Status'].map(h => (
                <th key={h} style={{textAlign:'left',padding:'8px 12px',fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565'}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(recentMillsRes.data ?? []).map((m, i) => (
              <tr key={i} style={{borderBottom:'1px solid rgba(139,26,26,0.05)'}}>
                <td style={{padding:'10px 12px',fontSize:14,fontWeight:500,color:'#1A0A0A'}}>{m.mill_name}</td>
                <td style={{padding:'10px 12px',fontSize:13,color:'#4A3535'}}>{m.province ?? '—'}</td>
                <td style={{padding:'10px 12px'}}>
                  <span style={{padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background:'rgba(139,26,26,0.08)',color:'#8B1A1A'}}>{m.supplier_level ?? '—'}</span>
                </td>
                <td style={{padding:'10px 12px'}}>
                  <span style={{padding:'2px 10px',borderRadius:20,fontSize:11,fontWeight:600,background: m.supplier_status==='Active'?'#DCFCE7':'#FEF2F2',color: m.supplier_status==='Active'?'#166534':'#991B1B'}}>{m.supplier_status ?? '—'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
