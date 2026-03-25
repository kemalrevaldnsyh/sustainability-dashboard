'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Grievance } from '@/lib/types'

const PAGE_SIZE = 20

const riskColors: Record<string,{bg:string,color:string}> = {
  High:   { bg:'#FEF2F2', color:'#991B1B' },
  Medium: { bg:'#FFFBEB', color:'#92400E' },
  Low:    { bg:'#F0FDF4', color:'#166534' },
}
const statusColors: Record<string,{bg:string,color:string}> = {
  Open:         { bg:'#EFF6FF', color:'#1D4ED8' },
  'In Progress':{ bg:'#FFFBEB', color:'#92400E' },
  Closed:       { bg:'#F0FDF4', color:'#166534' },
  'On Hold':    { bg:'#F3F4F6', color:'#374151' },
}

export default function GrievancesPage() {
  const [data, setData] = useState<Grievance[]>([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [riskFilter, setRiskFilter] = useState('All')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [role, setRole] = useState('user')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('profiles').select('role').eq('id', user.id).single().then(({ data }) => setRole(data?.role ?? 'user'))
    })
  }, [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    const from = (page - 1) * PAGE_SIZE
    let query = supabase.from('grievances')
      .select('id,grievance_id,date_received,complainant,grievance_category,subject,grievance_subject_group,risk_classification,grievance_status,date_closed,created_at', { count: 'exact' })
      .order('date_received', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)

    if (search) query = query.or(`subject.ilike.%${search}%,complainant.ilike.%${search}%,grievance_id.ilike.%${search}%`)
    if (statusFilter !== 'All') query = query.eq('grievance_status', statusFilter)
    if (riskFilter !== 'All') query = query.eq('risk_classification', riskFilter)
    if (fromDate) query = query.gte('date_received', fromDate)
    if (toDate) query = query.lte('date_received', toDate)

    const { data, count, error } = await query
    if (!error) { setData(data ?? []); setCount(count ?? 0) }
    setLoading(false)
  }, [page, search, statusFilter, riskFilter, fromDate, toDate])

  useEffect(() => { fetchData() }, [fetchData])

  async function exportCSV() {
    const supabase = createClient()
    const { data } = await supabase.from('grievances').select('*').order('date_received', { ascending: false }).limit(5000)
    if (!data) return
    const cols = Object.keys(data[0] || {}).filter(k => k !== 'id')
    const csv = '\uFEFF' + [cols, ...data.map(d => cols.map(c => `"${((d as any)[c]||'').toString().replace(/"/g,'""')}"`))].map(r=>r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `grievances_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const totalPages = Math.ceil(count / PAGE_SIZE)
  const isAdmin = role === 'admin'

  return (
    <div style={{padding:'36px 40px'}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display, serif',fontSize:32,color:'#4A1C1C',marginBottom:6}}>Grievance Management</h1>
          <p style={{fontSize:14,color:'#7C6565'}}>{count.toLocaleString()} records total</p>
        </div>
        <div style={{display:'flex',gap:10}}>
          <button onClick={exportCSV} style={{padding:'8px 18px',border:'1.5px solid rgba(139,26,26,0.3)',borderRadius:8,background:'white',color:'#8B1A1A',fontSize:13,fontWeight:500,cursor:'pointer'}}>↓ Export CSV</button>
          {isAdmin && <button style={{padding:'8px 18px',background:'#8B1A1A',color:'white',border:'none',borderRadius:8,fontSize:13,fontWeight:600,cursor:'pointer'}}>+ Add Grievance</button>}
        </div>
      </div>

      {/* Filters */}
      <div style={{display:'flex',gap:12,marginBottom:20,flexWrap:'wrap',alignItems:'center'}}>
        <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search by ID, subject, complainant..."
          style={{width:280,padding:'8px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none'}} />
        <select value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(1)}}
          style={{padding:'8px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none',background:'white',color:'#4A3535'}}>
          {['All','Open','In Progress','Closed','On Hold'].map(s=><option key={s}>{s}</option>)}
        </select>
        <select value={riskFilter} onChange={e=>{setRiskFilter(e.target.value);setPage(1)}}
          style={{padding:'8px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none',background:'white',color:'#4A3535'}}>
          {['All','High','Medium','Low'].map(s=><option key={s}>{s}</option>)}
        </select>
        <input type="date" value={fromDate} onChange={e=>{setFromDate(e.target.value);setPage(1)}}
          style={{padding:'8px 12px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none'}} />
        <span style={{fontSize:13,color:'#9C8080'}}>to</span>
        <input type="date" value={toDate} onChange={e=>{setToDate(e.target.value);setPage(1)}}
          style={{padding:'8px 12px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none'}} />
      </div>

      {/* Table */}
      <div style={{background:'white',borderRadius:12,border:'1px solid rgba(139,26,26,0.08)',boxShadow:'0 1px 4px rgba(0,0,0,0.04)',overflow:'hidden'}}>
        {loading ? (
          <div style={{padding:60,textAlign:'center',color:'#9C8080',fontSize:14}}>Loading...</div>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead>
                <tr style={{background:'#F9F5F5',borderBottom:'1px solid rgba(139,26,26,0.1)'}}>
                  {['ID','Date Received','Complainant','Category','Subject','Risk','Status','Date Closed'].map(h=>(
                    <th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565',whiteSpace:'nowrap'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.length===0 ? (
                  <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'#9C8080',fontSize:14}}>No grievances found</td></tr>
                ) : data.map(g => (
                  <tr key={g.id} style={{borderBottom:'1px solid rgba(139,26,26,0.05)'}}
                    onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#FDFAF9'}
                    onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
                    <td style={{padding:'10px 14px',fontSize:12,fontWeight:600,color:'#8B1A1A',fontFamily:'monospace'}}>{g.grievance_id??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535',whiteSpace:'nowrap'}}>{g.date_received??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#1A0A0A',maxWidth:140,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.complainant??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:12,color:'#4A3535'}}>{g.grievance_category??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#1A0A0A',maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{g.subject??'—'}</td>
                    <td style={{padding:'10px 14px'}}>
                      {g.risk_classification && riskColors[g.risk_classification] ? (
                        <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,...riskColors[g.risk_classification]}}>{g.risk_classification}</span>
                      ) : '—'}
                    </td>
                    <td style={{padding:'10px 14px'}}>
                      {g.grievance_status && statusColors[g.grievance_status] ? (
                        <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,...statusColors[g.grievance_status]}}>{g.grievance_status}</span>
                      ) : '—'}
                    </td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535',whiteSpace:'nowrap'}}>{g.date_closed??'—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div style={{padding:'14px 20px',borderTop:'1px solid rgba(139,26,26,0.08)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div style={{fontSize:13,color:'#7C6565'}}>Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE,count)} of {count.toLocaleString()}</div>
            <div style={{display:'flex',gap:6}}>
              <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
                style={{padding:'5px 14px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:6,background:'white',color:page===1?'#C0A0A0':'#4A3535',cursor:page===1?'not-allowed':'pointer',fontSize:13}}>← Prev</button>
              <span style={{padding:'5px 14px',fontSize:13,color:'#4A3535'}}>Page {page} of {totalPages}</span>
              <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
                style={{padding:'5px 14px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:6,background:'white',color:page===totalPages?'#C0A0A0':'#4A3535',cursor:page===totalPages?'not-allowed':'pointer',fontSize:13}}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
