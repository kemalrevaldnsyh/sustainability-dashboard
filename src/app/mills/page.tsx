'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import type { Mill } from '@/lib/types'

const PAGE_SIZE = 20

export default function MillsPage() {
  const [data, setData] = useState<Mill[]>([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All'|'NBL'|'Non-NBL'>('All')
  const [role, setRole] = useState<string>('user')
  const [showModal, setShowModal] = useState(false)
  const [editRow, setEditRow] = useState<Mill|null>(null)
  const [deleteId, setDeleteId] = useState<string|null>(null)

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
    const to = from + PAGE_SIZE - 1

    let query = supabase.from('mills')
      .select('id,mill_name,company_name,group_name,trader_name,province,supplier_level,supplier_status,buyer_no_buy_list,total_score,certification,recommendation_level,created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (search) query = query.ilike('mill_name', `%${search}%`)
    if (filter === 'NBL') query = query.eq('buyer_no_buy_list', 'Yes')
    if (filter === 'Non-NBL') query = query.neq('buyer_no_buy_list', 'Yes')

    const { data, count, error } = await query
    if (!error) { setData(data ?? []); setCount(count ?? 0) }
    setLoading(false)
  }, [page, search, filter])

  useEffect(() => { fetchData() }, [fetchData])

  const totalPages = Math.ceil(count / PAGE_SIZE)
  const isAdmin = role === 'admin'

  async function handleDelete() {
    if (!deleteId) return
    const supabase = createClient()
    await supabase.from('mills').delete().eq('id', deleteId)
    setDeleteId(null)
    fetchData()
  }

  async function handleSave(formData: Record<string, string>) {
    const supabase = createClient()
    if (editRow) {
      await supabase.from('mills').update(formData).eq('id', editRow.id)
    } else {
      await supabase.from('mills').insert(formData)
    }
    setShowModal(false); setEditRow(null); fetchData()
  }

  return (
    <div style={{padding:'36px 40px'}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display, serif',fontSize:32,color:'#4A1C1C',marginBottom:6}}>Mill Onboarding Profile</h1>
          <p style={{fontSize:14,color:'#7C6565'}}>{count.toLocaleString()} mills total</p>
        </div>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          {['All','NBL','Non-NBL'].map(f => (
            <button key={f} onClick={() => { setFilter(f as any); setPage(1) }}
              style={{padding:'6px 16px',borderRadius:20,border: filter===f?'1.5px solid #8B1A1A':'1px solid rgba(139,26,26,0.2)',background:filter===f?'#8B1A1A':'white',color:filter===f?'white':'#4A3535',fontSize:13,fontWeight:500,cursor:'pointer'}}>
              {f}
            </button>
          ))}
          {isAdmin && (
            <button onClick={() => { setEditRow(null); setShowModal(true) }}
              style={{padding:'8px 20px',background:'#8B1A1A',color:'white',border:'none',borderRadius:8,fontSize:13,fontWeight:600,cursor:'pointer',marginLeft:8}}>
              + Add Mill
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div style={{marginBottom:20}}>
        <input value={search} onChange={e=>{ setSearch(e.target.value); setPage(1) }}
          placeholder="Search by mill name..."
          style={{width:320,padding:'9px 14px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:14,outline:'none'}} />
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
                  {['#','Mill Name','Company','Province','Level','Status','NBL','Score','Rec. Level',isAdmin?'Actions':''].filter(Boolean).map(h => (
                    <th key={h} style={{textAlign:'left',padding:'10px 14px',fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565',whiteSpace:'nowrap'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={9} style={{textAlign:'center',padding:40,color:'#9C8080',fontSize:14}}>No data found</td></tr>
                ) : data.map((m, i) => (
                  <tr key={m.id} style={{borderBottom:'1px solid rgba(139,26,26,0.05)'}}
                    onMouseEnter={e=>(e.currentTarget as HTMLElement).style.background='#FDFAF9'}
                    onMouseLeave={e=>(e.currentTarget as HTMLElement).style.background='white'}>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#9C8080'}}>{(page-1)*PAGE_SIZE+i+1}</td>
                    <td style={{padding:'10px 14px',fontSize:14,fontWeight:500,color:'#1A0A0A',maxWidth:200}}>{m.mill_name}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{m.company_name ?? '—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535'}}>{m.province ?? '—'}</td>
                    <td style={{padding:'10px 14px'}}>
                      {m.supplier_level ? <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:'rgba(139,26,26,0.08)',color:'#8B1A1A'}}>{m.supplier_level}</span> : '—'}
                    </td>
                    <td style={{padding:'10px 14px'}}>
                      {m.supplier_status ? <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:m.supplier_status==='Active'?'#DCFCE7':'#FEF2F2',color:m.supplier_status==='Active'?'#166534':'#991B1B'}}>{m.supplier_status}</span> : '—'}
                    </td>
                    <td style={{padding:'10px 14px'}}>
                      {m.buyer_no_buy_list === 'Yes' ? <span style={{padding:'2px 8px',borderRadius:20,fontSize:11,fontWeight:600,background:'#FEF2F2',color:'#991B1B'}}>NBL</span> : <span style={{color:'#9C8080',fontSize:13}}>—</span>}
                    </td>
                    <td style={{padding:'10px 14px',fontSize:13,fontWeight:600,color:'#4A3535'}}>{m.total_score ?? '—'}</td>
                    <td style={{padding:'10px 14px',fontSize:13,color:'#4A3535'}}>{m.recommendation_level ?? '—'}</td>
                    {isAdmin && (
                      <td style={{padding:'10px 14px'}}>
                        <div style={{display:'flex',gap:6}}>
                          <button onClick={() => { setEditRow(m); setShowModal(true) }}
                            style={{padding:'4px 10px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:6,background:'white',color:'#8B1A1A',fontSize:12,cursor:'pointer',fontWeight:500}}>Edit</button>
                          <button onClick={() => setDeleteId(m.id)}
                            style={{padding:'4px 10px',border:'1px solid #FECACA',borderRadius:6,background:'#FEF2F2',color:'#B91C1C',fontSize:12,cursor:'pointer',fontWeight:500}}>Del</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{padding:'14px 20px',borderTop:'1px solid rgba(139,26,26,0.08)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div style={{fontSize:13,color:'#7C6565'}}>
              Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE,count)} of {count.toLocaleString()}
            </div>
            <div style={{display:'flex',gap:6}}>
              <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}
                style={{padding:'5px 14px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:6,background:'white',color:page===1?'#C0A0A0':'#4A3535',cursor:page===1?'not-allowed':'pointer',fontSize:13}}>← Prev</button>
              <span style={{padding:'5px 14px',fontSize:13,color:'#4A3535'}}>Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
                style={{padding:'5px 14px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:6,background:'white',color:page===totalPages?'#C0A0A0':'#4A3535',cursor:page===totalPages?'not-allowed':'pointer',fontSize:13}}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {deleteId && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
          <div style={{background:'white',borderRadius:16,padding:32,width:400,boxShadow:'0 24px 64px rgba(0,0,0,0.3)'}}>
            <h3 style={{fontSize:18,fontWeight:600,color:'#1A0A0A',marginBottom:10}}>Delete Mill?</h3>
            <p style={{fontSize:14,color:'#7C6565',marginBottom:24}}>This action cannot be undone. The record will be permanently removed.</p>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button onClick={() => setDeleteId(null)} style={{padding:'9px 20px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:8,background:'white',color:'#4A3535',fontSize:14,cursor:'pointer'}}>Cancel</button>
              <button onClick={handleDelete} style={{padding:'9px 20px',border:'none',borderRadius:8,background:'#B91C1C',color:'white',fontSize:14,fontWeight:600,cursor:'pointer'}}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && <MillModal row={editRow} onSave={handleSave} onClose={() => { setShowModal(false); setEditRow(null) }} />}
    </div>
  )
}

function MillModal({ row, onSave, onClose }: { row: Mill|null; onSave: (d:Record<string,string>)=>void; onClose:()=>void }) {
  const fields = ['mill_name','company_name','group_name','trader_name','province','supplier_level','supplier_status','buyer_no_buy_list','certification','recommendation_level']
  const [form, setForm] = useState<Record<string,string>>(
    Object.fromEntries(fields.map(f => [f, row ? (row as any)[f] ?? '' : '']))
  )
  return (
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100}}>
      <div style={{background:'white',borderRadius:16,padding:32,width:560,boxShadow:'0 24px 64px rgba(0,0,0,0.3)',maxHeight:'90vh',overflowY:'auto'}}>
        <h3 style={{fontSize:20,fontWeight:600,color:'#1A0A0A',marginBottom:20,fontFamily:'Playfair Display, serif'}}>{row?'Edit Mill':'Add Mill'}</h3>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginBottom:24}}>
          {fields.map(f => (
            <div key={f} style={{display:'flex',flexDirection:'column',gap:6}}>
              <label style={{fontSize:11,fontWeight:600,textTransform:'uppercase',letterSpacing:0.8,color:'#7C6565'}}>{f.replace(/_/g,' ')}</label>
              <input value={form[f]} onChange={e=>setForm(p=>({...p,[f]:e.target.value}))}
                style={{padding:'9px 12px',border:'1.5px solid rgba(139,26,26,0.15)',borderRadius:8,fontSize:13,outline:'none'}} />
            </div>
          ))}
        </div>
        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button onClick={onClose} style={{padding:'9px 20px',border:'1px solid rgba(139,26,26,0.2)',borderRadius:8,background:'white',color:'#4A3535',fontSize:14,cursor:'pointer'}}>Cancel</button>
          <button onClick={() => onSave(form)} style={{padding:'9px 20px',border:'none',borderRadius:8,background:'#8B1A1A',color:'white',fontSize:14,fontWeight:600,cursor:'pointer'}}>Save</button>
        </div>
      </div>
    </div>
  )
}
