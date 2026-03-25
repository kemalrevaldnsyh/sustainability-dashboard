'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'

const PAGE_SIZE = 20

export default function TTPPage() {
  const [data, setData] = useState<any[]>([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [provinceFilter, setProvinceFilter] = useState('All')
  const [provinces, setProvinces] = useState<string[]>([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    const from = (page - 1) * PAGE_SIZE
    let query = supabase.from('ttp')
      .select('id,company_code,group_name,company_name,mill_name,ffb_supplier_name,category,province,ffb_supply_to_mill_ton,pct_cpo_traceable,pct_pk_traceable,planted_area', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + PAGE_SIZE - 1)

    if (search) query = query.or(`mill_name.ilike.%${search}%,ffb_supplier_name.ilike.%${search}%,company_code.ilike.%${search}%`)
    if (provinceFilter !== 'All') query = query.eq('province', provinceFilter)

    const { data, count, error } = await query
    if (!error) { setData(data ?? []); setCount(count ?? 0) }
    setLoading(false)
  }, [page, search, provinceFilter])

  useEffect(() => {
    fetchData()
    const supabase = createClient()
    supabase.from('ttp').select('province').neq('province', null).then(({ data }) => {
      const unique = [...new Set((data ?? []).map((d:any) => d.province))].filter(Boolean).sort()
      setProvinces(unique as string[])
    })
  }, [fetchData])

  async function exportCSV() {
    const supabase = createClient()
    const { data } = await supabase.from('ttp').select('*').limit(5000)
    if (!data) return
    const cols = ['company_code','group_name','company_name','mill_name','uml_id','ffb_supplier_group_name','ffb_supplier_name','category','lat','long','village','subdistrict','district','province','concession_area','planted_area','number_of_smallholders','ffb_supply_to_mill_ton','pk_supply_to_kcp','cpo_supply_to_refinery','pct_pk_traceable','pct_cpo_traceable','msd','cpo_total_traceable','pk_total_traceable']
    const csv = '\uFEFF' + [cols, ...data.map((d:any) => cols.map(c => `"${(d[c]??'').toString().replace(/"/g,'""')}"`))].map(r=>r.join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `ttp_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const totalPages = Math.ceil(count / PAGE_SIZE)

  return (
    <div style={{padding:'36px 40px'}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display, serif',fontSize:32,color:'#4A1C1C',marginBottom:6}}>TTM / TTP</h1>
          <p style={{fontSize:14,color:'#7C6565'}}>Traceability to Plantation — {count.toLocaleString()} records</p>
        </div>
        <button onClick={exportCSV} style={{padding:'8px 18px',border:'1.5px solid rgba(139,26,26,0.3)',borderRadius:8,background:'white',color:'#8B1A1A',fontSize:13,fontWeight:500,cursor:'pointer'}}>↓ Export CSV</button>
      </div>

      <div style={{display:'flex',gap:12,marginBottom:20,flexWrap:'wrap'}}>
        <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search mill, supplier, company code..."
          style={{width:300,padding:'8px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none'}} />
        <select value={provinceFilter} onChange={e=>{setProvinceFilter(e.target.value);setPage(1)}}
          style={{padding:'8px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none',background:'white',color:'#4A3535'}}>
          <option>All</option>
          {provinces.map(p=><option key={p}>{p}</option>)}
        </select>
      </div>

      <div style={{background:'white',borderRadius:12,border:'1px solid rgba(139,26,26,0.08)',boxShadow:'0 1px 4px rgba(0,0,0,0.04)',overflow:'hidden'}}>
        {loading ? (
          <div style={{padding:60,textAlign:'center',color:'#9C8080',fontSize:14}}>Loading...</div>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead>
                <tr style={{background:'#F9F5F5',borderBottom:'1px solid rgba(139,26,26,0.1)'}}>
                  {['Company Code','Mill Name','FFB Supplier','Category','Province','FFB Supply (ton)','% CPO Trace','% PK Trace','Planted Area'].map(h=>(
                    <th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565',whiteSpace:'nowrap'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.length===0 ? (
                  <tr><td colSpan={9} style={{textAlign:'center',padding:40,color:'#9C8080',fontSize:14}}>No data found</td></tr>
                ) : data.map((d:any) => (
                  <tr key={d.id} style={{borderBottom:'1px solid rgba(139,26,26,0.05)'}}
                    onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#FDFAF9'}
                    onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
                    <td style={{padding:'10px 14px',fontSize:12,fontWeight:600,color:'#8B1A1A',fontFamily:'monospace'}}>{d.company_code??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,fontWeight:500,color:'#1A0A0A',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{d.mill_name??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{d.ffb_supplier_name??'—'}</td>
                    <td style={{padding:'10px 14px'}}>
                      {d.category ? <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:'rgba(139,26,26,0.08)',color:'#8B1A1A'}}>{d.category}</span> : '—'}
                    </td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535'}}>{d.province??'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,fontWeight:600,color:'#1A0A0A',textAlign:'right'}}>{d.ffb_supply_to_mill_ton!=null?Number(d.ffb_supply_to_mill_ton).toLocaleString():'—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,textAlign:'right'}}>
                      {d.pct_cpo_traceable!=null ? <span style={{color:d.pct_cpo_traceable>=80?'#166534':d.pct_cpo_traceable>=50?'#92400E':'#991B1B',fontWeight:600}}>{d.pct_cpo_traceable}%</span> : '—'}
                    </td>
                    <td style={{padding:'10px 14px',fontSize:13,textAlign:'right'}}>
                      {d.pct_pk_traceable!=null ? <span style={{color:d.pct_pk_traceable>=80?'#166534':d.pct_pk_traceable>=50?'#92400E':'#991B1B',fontWeight:600}}>{d.pct_pk_traceable}%</span> : '—'}
                    </td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535',textAlign:'right'}}>{d.planted_area!=null?Number(d.planted_area).toLocaleString():'—'}</td>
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
