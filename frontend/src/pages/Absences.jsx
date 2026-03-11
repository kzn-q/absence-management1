import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const fmt = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
const initForm = { etudiant: '', module: '', date: new Date().toISOString().split('T')[0], duree_heures: 2, justifiee: false, motif: '', statut: 'en_attente' }

const Badge = ({ children, color = 'blue' }) => {
  const map = {
    green: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    red:   'bg-rose-500/10 text-rose-300 border-rose-500/20',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    blue:  'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    gray:  'bg-white/5 text-gray-400 border-white/10',
  }
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${map[color]}`}>{children}</span>
}

const Pill = ({ label, active, onClick }) => (
  <button onClick={onClick}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${active ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
    style={active ? { background: 'linear-gradient(135deg,#6366f1,#10b981)', boxShadow: '0 0 20px rgba(99,102,241,0.2)' } : {}}>
    {label}
  </button>
)

function AbsenceModal({ open, onClose, onSave, students, modules }) {
  const [form, setForm] = useState({ ...initForm })
  const up = (k, v) => setForm(f => ({ ...f, [k]: v }))
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-3xl border border-white/[0.08] p-7 shadow-2xl" style={{ background: '#0d0f14', animation: 'modalIn .3s ease' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-black text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Nouvelle absence</h3>
            <p className="text-gray-600 text-sm mt-0.5">Enregistrer une absence étudiant</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all">✕</button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-600 uppercase tracking-widest mb-2 block">Étudiant</label>
            <select className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" value={form.etudiant} onChange={e => up('etudiant', e.target.value)}>
              <option value="">— Sélectionner un étudiant —</option>
              {students?.map(s => <option key={s._id} value={s._id}>{s.prenom} {s.nom}{s.numero_etudiant ? ` · ${s.numero_etudiant}` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 uppercase tracking-widest mb-2 block">Module</label>
            <select className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" value={form.module} onChange={e => up('module', e.target.value)}>
              <option value="">— Sélectionner un module —</option>
              {modules?.map(m => <option key={m._id} value={m._id}>{m.nom} ({m.code})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-widest mb-2 block">Date</label>
              <input type="date" className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" value={form.date} onChange={e => up('date', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-widest mb-2 block">Durée (h)</label>
              <input type="number" min="1" max="8" className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" value={form.duree_heures} onChange={e => up('duree_heures', +e.target.value)} />
            </div>
          </div>
          <div onClick={() => up('justifiee', !form.justifiee)}
            className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all duration-200 select-none ${form.justifiee ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'}`}>
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.justifiee ? 'bg-emerald-500 border-emerald-500' : 'border-white/20'}`}>
              {form.justifiee && <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </div>
            <div>
              <p className="text-white text-sm font-medium">Absence justifiée</p>
              <p className="text-gray-600 text-xs">Le motif sera enregistré</p>
            </div>
          </div>
          {form.justifiee && (
            <div>
              <label className="text-xs text-gray-600 uppercase tracking-widest mb-2 block">Motif</label>
              <textarea rows={3} className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors resize-none placeholder-gray-700" placeholder="Raison de l'absence..." value={form.motif} onChange={e => up('motif', e.target.value)} />
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-gray-500 hover:text-white text-sm font-medium transition-all">Annuler</button>
          <button onClick={() => onSave(form)} disabled={!form.etudiant || !form.module}
            className="flex-[2] py-3 rounded-xl text-white text-sm font-bold disabled:opacity-30 transition-all"
            style={{ fontFamily: 'Syne, sans-serif', background: 'linear-gradient(135deg,#6366f1,#10b981)', boxShadow: '0 0 20px rgba(99,102,241,0.2)' }}>
            Enregistrer l'absence
          </button>
        </div>
      </div>
    </div>
  )
}

function JustifyModal({ absence, onClose, onSave }) {
  const [motif, setMotif] = useState(absence?.motif || '')
  if (!absence) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl border border-emerald-500/20 p-7" style={{ background: '#0d0f14', animation: 'modalIn .3s ease' }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth={2} className="w-5 h-5">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-black text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Justifier</h3>
            <p className="text-gray-600 text-xs">{absence.etudiant?.prenom} {absence.etudiant?.nom} · {absence.module?.code}</p>
          </div>
        </div>
        <textarea rows={4} value={motif} onChange={e => setMotif(e.target.value)}
          className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors resize-none placeholder-gray-700 mb-4"
          placeholder="Motif de justification..." />
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-gray-500 text-sm hover:text-white transition-all">Annuler</button>
          <button onClick={() => onSave(motif)} className="flex-[2] py-3 rounded-xl text-white text-sm font-bold" style={{ background: 'linear-gradient(135deg,#10b981,#059669)', fontFamily: 'Syne, sans-serif' }}>
            Valider la justification
          </button>
        </div>
      </div>
    </div>
  )
}

function EditModal({ absence, onClose, onSave }) {
  const [form, setForm] = useState(absence ? { date: absence.date?.split('T')[0] || '', duree_heures: absence.duree_heures || 2, justifiee: absence.justifiee || false, motif: absence.motif || '', statut: absence.statut || 'en_attente' } : {})
  if (!absence) return null
  const up = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl border border-white/[0.08] p-7" style={{ background: '#0d0f14', animation: 'modalIn .3s ease' }}>
        <h3 className="text-xl font-black text-white mb-5" style={{ fontFamily: 'Syne, sans-serif' }}>Modifier l'absence</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1.5 block">Date</label>
              <input type="date" value={form.date} onChange={e => up('date', e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1.5 block">Durée (h)</label>
              <input type="number" min="1" max="8" value={form.duree_heures} onChange={e => up('duree_heures', +e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1.5 block">Statut</label>
            <select value={form.statut} onChange={e => up('statut', e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors">
              <option value="en_attente">En attente</option>
              <option value="approuvee">Approuvée</option>
              <option value="rejetee">Rejetée</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1.5 block">Motif</label>
            <textarea rows={3} value={form.motif} onChange={e => up('motif', e.target.value)} className="w-full bg-white/[0.03] border border-white/[0.08] text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors resize-none placeholder-gray-700" placeholder="Motif (optionnel)" />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-gray-500 text-sm hover:text-white transition-all">Annuler</button>
          <button onClick={() => onSave(form)} className="flex-[2] py-3 rounded-xl text-white text-sm font-bold" style={{ fontFamily: 'Syne, sans-serif', background: 'linear-gradient(135deg,#6366f1,#10b981)' }}>
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Absences() {
  const qc = useQueryClient()
  const { user, isAdmin } = useAuth()
  const canWrite = isAdmin || user?.role === 'professeur'

  const [addModal, setAddModal]     = useState(false)
  const [justifyAbs, setJustifyAbs] = useState(null)
  const [editAbs, setEditAbs]       = useState(null)
  const [filterTab, setFilterTab]   = useState('all')
  const [search, setSearch]         = useState('')
  const [dateRange, setDateRange]   = useState({ from: '', to: '' })
  const [page, setPage]             = useState(1)

  const absQuery = useQuery({
    queryKey: ['absences', filterTab, dateRange, page],
    queryFn: () => api.get('/absences', { params: {
      justifiee: filterTab === 'justified' ? true : filterTab === 'unjustified' ? false : undefined,
      dateDebut: dateRange.from || undefined,
      dateFin:   dateRange.to   || undefined,
      limit: 15, page
    }}).then(r => r.data)
  })

  const studentsQ = useQuery({
    queryKey: ['students'],
    queryFn: () => api.get('/users', { params: { role: 'etudiant' } }).then(r => r.data),
    enabled: canWrite
  })

  const modulesQ = useQuery({
    queryKey: ['modules-list'],
    queryFn: () => api.get('/modules').then(r => r.data)
  })

  const createMut = useMutation({
    mutationFn: d => api.post('/absences', d),
    onSuccess: () => { qc.invalidateQueries(['absences']); toast.success('Absence enregistrée'); setAddModal(false) },
    onError: e => toast.error(e.response?.data?.message || 'Erreur')
  })
  const updateMut = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/absences/${id}`, d),
    onSuccess: () => { qc.invalidateQueries(['absences']); toast.success('Mise à jour'); setEditAbs(null) },
    onError: e => toast.error(e.response?.data?.message || 'Erreur')
  })
  const justifyMut = useMutation({
    mutationFn: ({ id, motif }) => api.patch(`/absences/${id}/justifier`, { motif }),
    onSuccess: () => { qc.invalidateQueries(['absences']); toast.success('Absence justifiée ✓'); setJustifyAbs(null) },
    onError: e => toast.error(e.response?.data?.message || 'Erreur')
  })
  const deleteMut = useMutation({
    mutationFn: id => api.delete(`/absences/${id}`),
    onSuccess: () => { qc.invalidateQueries(['absences']); toast.success('Supprimée') }
  })

  const absences  = absQuery.data?.data || []
  const total     = absQuery.data?.total || 0
  const pages     = absQuery.data?.pages || 1

  const displayed = search
    ? absences.filter(a =>
        `${a.etudiant?.nom} ${a.etudiant?.prenom} ${a.module?.code} ${a.module?.nom}`
          .toLowerCase().includes(search.toLowerCase()))
    : absences

  return (
    <div className="space-y-6" style={{ fontFamily: 'DM Sans, sans-serif' }}>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#6366f1,#10b981)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-4 h-4">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="text-2xl font-black text-white" style={{ fontFamily: 'Syne, sans-serif' }}>Absences</h1>
          </div>
          <p className="text-gray-600 text-sm pl-12">{total} absence{total > 1 ? 's' : ''} enregistrée{total > 1 ? 's' : ''}</p>
        </div>
        {canWrite && (
          <button onClick={() => setAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all hover:scale-[1.02]"
            style={{ fontFamily: 'Syne, sans-serif', background: 'linear-gradient(135deg,#6366f1,#10b981)', boxShadow: '0 0 24px rgba(99,102,241,0.25)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4"><path d="M12 5v14M5 12h14" strokeLinecap="round" /></svg>
            Enregistrer une absence
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="rounded-2xl border border-white/[0.07] p-4 flex flex-col sm:flex-row gap-4 flex-wrap" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="flex items-center gap-1 bg-white/[0.04] rounded-xl p-1 w-fit">
          <Pill label="Toutes"         active={filterTab === 'all'}         onClick={() => { setFilterTab('all'); setPage(1) }} />
          <Pill label="Justifiées"     active={filterTab === 'justified'}   onClick={() => { setFilterTab('justified'); setPage(1) }} />
          <Pill label="Non justifiées" active={filterTab === 'unjustified'} onClick={() => { setFilterTab('unjustified'); setPage(1) }} />
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input className="w-full bg-white/[0.04] border border-white/[0.08] text-white rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors placeholder-gray-700"
            placeholder="Étudiant, module..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input type="date" className="bg-white/[0.04] border border-white/[0.08] text-gray-400 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
            value={dateRange.from} onChange={e => setDateRange(r => ({ ...r, from: e.target.value }))} />
          <span className="text-gray-700 text-xs">→</span>
          <input type="date" className="bg-white/[0.04] border border-white/[0.08] text-gray-400 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
            value={dateRange.to} onChange={e => setDateRange(r => ({ ...r, to: e.target.value }))} />
          {(dateRange.from || dateRange.to) && (
            <button onClick={() => setDateRange({ from: '', to: '' })} className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-gray-500 hover:text-white transition-all">✕</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/[0.07] overflow-hidden" style={{ background: 'rgba(255,255,255,0.015)' }}>
        {/* Header */}
        <div className="grid grid-cols-12 px-5 py-3 border-b border-white/[0.06]">
          {[['Étudiant','col-span-3'],['Module','col-span-2'],['Date','col-span-2'],['Durée','col-span-1'],['Statut','col-span-2'],['Motif','col-span-1'],['Actions','col-span-1 text-right']].map(([h,c]) => (
            <div key={h} className={`${c} text-xs uppercase tracking-widest text-gray-700 font-medium`}>{h}</div>
          ))}
        </div>

        {absQuery.isLoading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-gray-700 text-sm mt-3">Chargement...</p>
          </div>
        ) : displayed.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-gray-600">Aucune absence trouvée</p>
          </div>
        ) : displayed.map((abs) => (
          <div key={abs._id} className="grid grid-cols-12 px-5 py-4 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors items-center group">
            {/* Étudiant */}
            <div className="col-span-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                style={{ background: `hsl(${(abs.etudiant?.nom?.charCodeAt(0)||0)*13%360},40%,25%)`, color: `hsl(${(abs.etudiant?.nom?.charCodeAt(0)||0)*13%360},70%,70%)` }}>
                {abs.etudiant?.nom?.[0]?.toUpperCase()||'?'}
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{abs.etudiant?.prenom} {abs.etudiant?.nom}</p>
                {abs.etudiant?.numero_etudiant && <p className="text-gray-700 text-xs font-mono">{abs.etudiant.numero_etudiant}</p>}
              </div>
            </div>
            {/* Module */}
            <div className="col-span-2 min-w-0">
              <p className="text-gray-300 text-sm truncate">{abs.module?.nom}</p>
              <Badge color="blue">{abs.module?.code}</Badge>
            </div>
            {/* Date */}
            <div className="col-span-2 text-gray-400 text-sm">{fmt(abs.date)}</div>
            {/* Durée */}
            <div className="col-span-1"><Badge color="gray">{abs.duree_heures}h</Badge></div>
            {/* Statut */}
            <div className="col-span-2">
              {abs.justifiee ? <Badge color="green">✓ Justifiée</Badge>
                : abs.statut === 'en_attente' ? <Badge color="amber">⏳ En attente</Badge>
                : abs.statut === 'approuvee'  ? <Badge color="green">✓ Approuvée</Badge>
                : <Badge color="red">✕ Rejetée</Badge>}
            </div>
            {/* Motif */}
            <div className="col-span-1 text-gray-700 text-xs truncate" title={abs.motif}>{abs.motif || '—'}</div>
            {/* Actions */}
            <div className="col-span-1 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {canWrite && (
                <button onClick={() => setEditAbs(abs)} title="Modifier"
                  className="w-7 h-7 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 flex items-center justify-center text-indigo-400 transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" />
                  </svg>
                </button>
              )}
              {isAdmin && !abs.justifiee && (
                <button onClick={() => setJustifyAbs(abs)} title="Justifier"
                  className="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-400 transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" />
                  </svg>
                </button>
              )}
              {isAdmin && (
                <button onClick={() => { if (window.confirm('Supprimer ?')) deleteMut.mutate(abs._id) }} title="Supprimer"
                  className="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 flex items-center justify-center text-rose-400 transition-all">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M4 7h16" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-gray-700 text-sm">Page {page} sur {pages} · {total} résultats</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
              className="w-9 h-9 rounded-xl border border-white/[0.08] text-gray-500 hover:text-white hover:border-white/20 disabled:opacity-30 flex items-center justify-center transition-all">‹</button>
            {[...Array(Math.min(5,pages))].map((_,i) => {
              const n = i+1
              return (
                <button key={n} onClick={() => setPage(n)} className="w-9 h-9 rounded-xl text-sm font-bold transition-all"
                  style={page===n ? { background:'linear-gradient(135deg,#6366f1,#10b981)',color:'white' } : { color:'#6B7280' }}>
                  {n}
                </button>
              )
            })}
            <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages}
              className="w-9 h-9 rounded-xl border border-white/[0.08] text-gray-500 hover:text-white hover:border-white/20 disabled:opacity-30 flex items-center justify-center transition-all">›</button>
          </div>
        </div>
      )}

      <AbsenceModal open={addModal} onClose={() => setAddModal(false)} onSave={form => createMut.mutate(form)} students={studentsQ.data?.data} modules={modulesQ.data?.data} />
      <JustifyModal absence={justifyAbs} onClose={() => setJustifyAbs(null)} onSave={motif => justifyMut.mutate({ id: justifyAbs._id, motif })} />
      <EditModal absence={editAbs} onClose={() => setEditAbs(null)} onSave={form => updateMut.mutate({ id: editAbs._id, ...form })} />

      <style>{`
        @keyframes modalIn {
          from { opacity:0; transform:scale(.96) translateY(8px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}
