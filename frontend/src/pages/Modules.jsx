import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import api from '../api/axios'

function Modal({ open, onClose, onSave, initial, professors }) {
  const [form, setForm] = useState(initial || {
    nom: '', code: '', description: '', semestre: 1, volume_horaire: 30, filiere: '', professeur: ''
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card w-full max-w-lg p-6 animate-slide-up">
        <h3 className="font-display font-bold text-xl text-white mb-6">
          {initial?._id ? 'Modifier module' : 'Nouveau module'}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1.5 block">Nom du module</label>
            <input className="input-field" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} placeholder="Algorithmique avancée" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Code</label>
            <input className="input-field font-mono" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} placeholder="ALGO301" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Filière</label>
            <input className="input-field" value={form.filiere} onChange={e => setForm({...form, filiere: e.target.value})} placeholder="Informatique" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Semestre</label>
            <input className="input-field" type="number" min="1" max="10" value={form.semestre} onChange={e => setForm({...form, semestre: +e.target.value})} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Volume horaire (h)</label>
            <input className="input-field" type="number" value={form.volume_horaire} onChange={e => setForm({...form, volume_horaire: +e.target.value})} />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1.5 block">Professeur</label>
            <select className="input-field" value={form.professeur} onChange={e => setForm({...form, professeur: e.target.value})}>
              <option value="">— Sélectionner —</option>
              {professors?.map(p => (
                <option key={p._id} value={p._id}>{p.prenom} {p.nom}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1.5 block">Description</label>
            <textarea className="input-field resize-none" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description du module..." />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-ghost flex-1" onClick={onClose}>Annuler</button>
          <button className="btn-primary flex-1" onClick={() => onSave(form)}>
            {initial?._id ? 'Enregistrer' : 'Créer'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Modules() {
  const qc = useQueryClient()
  const [modal, setModal] = useState(false)
  const [editModule, setEditModule] = useState(null)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['modules', search],
    queryFn: () => api.get('/modules', { params: { search: search || undefined } }).then(r => r.data)
  })

  const { data: profData } = useQuery({
    queryKey: ['profs'],
    queryFn: () => api.get('/users', { params: { role: 'professeur' } }).then(r => r.data)
  })

  const createMut = useMutation({
    mutationFn: (data) => api.post('/modules', data),
    onSuccess: () => { qc.invalidateQueries(['modules']); toast.success('Module créé'); setModal(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur')
  })

  const updateMut = useMutation({
    mutationFn: ({ id, ...data }) => api.put(`/modules/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['modules']); toast.success('Module mis à jour'); setModal(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur')
  })

  const deleteMut = useMutation({
    mutationFn: (id) => api.delete(`/modules/${id}`),
    onSuccess: () => { qc.invalidateQueries(['modules']); toast.success('Module supprimé') }
  })

  const handleSave = (form) => {
    if (editModule?._id) updateMut.mutate({ id: editModule._id, ...form })
    else createMut.mutate(form)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Modules</h1>
          <p className="text-gray-500 text-sm mt-0.5">{data?.count || 0} modules actifs</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setEditModule(null); setModal(true) }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Nouveau module
        </button>
      </div>

      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" />
        </svg>
        <input className="input-field pl-10" placeholder="Rechercher un module..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-3 text-center py-12 text-gray-600">Chargement...</div>
        ) : data?.data?.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-gray-600">Aucun module trouvé</div>
        ) : data?.data?.map(mod => (
          <div key={mod._id} className="card p-5 hover:border-obsidian-600 transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-sapphire-500/10 border border-sapphire-500/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5 text-sapphire-400">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => { setEditModule(mod); setModal(true) }}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-sapphire-400 hover:bg-sapphire-500/10 transition-all"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" />
                  </svg>
                </button>
                <button
                  onClick={() => { if (confirm('Supprimer ce module ?')) deleteMut.mutate(mod._id) }}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M4 7h16" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>
            <h3 className="font-display font-semibold text-white">{mod.nom}</h3>
            <p className="text-gray-600 text-xs mt-1 font-mono">{mod.code}</p>
            {mod.description && <p className="text-gray-500 text-sm mt-2 line-clamp-2">{mod.description}</p>}
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-obsidian-700">
              <span className="badge-blue">S{mod.semestre}</span>
              <span className="text-gray-600 text-xs">{mod.volume_horaire}h</span>
              {mod.professeur && (
                <span className="text-gray-500 text-xs ml-auto">{mod.professeur.prenom} {mod.professeur.nom}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} onSave={handleSave} initial={editModule} professors={profData?.data} />
    </div>
  )
}
