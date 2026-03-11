import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import api from '../api/axios'

const ROLES = ['etudiant', 'professeur', 'admin']
const roleColors = { admin: 'badge-amber', professeur: 'badge-blue', etudiant: 'badge-green' }

function Modal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(initial || {
    nom: '', prenom: '', email: '', password: '', role: 'etudiant', filiere: '', numero_etudiant: ''
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card w-full max-w-lg p-6 animate-slide-up">
        <h3 className="font-display font-bold text-xl text-white mb-6">
          {initial?._id ? 'Modifier utilisateur' : 'Nouvel utilisateur'}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Nom</label>
            <input className="input-field" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} placeholder="Doe" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Prénom</label>
            <input className="input-field" value={form.prenom} onChange={e => setForm({...form, prenom: e.target.value})} placeholder="John" />
          </div>
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1.5 block">Email</label>
            <input className="input-field" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="john@example.com" />
          </div>
          {!initial?._id && (
            <div className="col-span-2">
              <label className="text-xs text-gray-400 mb-1.5 block">Mot de passe</label>
              <input className="input-field" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" />
            </div>
          )}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Rôle</label>
            <select className="input-field" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Filière</label>
            <input className="input-field" value={form.filiere} onChange={e => setForm({...form, filiere: e.target.value})} placeholder="Informatique" />
          </div>
          {form.role === 'etudiant' && (
            <div className="col-span-2">
              <label className="text-xs text-gray-400 mb-1.5 block">N° étudiant</label>
              <input className="input-field" value={form.numero_etudiant} onChange={e => setForm({...form, numero_etudiant: e.target.value})} placeholder="STU-2024-001" />
            </div>
          )}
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

export default function Users() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [modal, setModal] = useState(false)
  const [editUser, setEditUser] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['users', search, roleFilter],
    queryFn: () => api.get('/users', { params: { search, role: roleFilter || undefined } }).then(r => r.data)
  })

  const createMut = useMutation({
    mutationFn: (data) => api.post('/users', data),
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('Utilisateur créé'); setModal(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur')
  })

  const updateMut = useMutation({
    mutationFn: ({ id, ...data }) => api.put(`/users/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('Utilisateur mis à jour'); setModal(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur')
  })

  const deleteMut = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => { qc.invalidateQueries(['users']); toast.success('Utilisateur supprimé') }
  })

  const handleSave = (form) => {
    if (editUser?._id) updateMut.mutate({ id: editUser._id, ...form })
    else createMut.mutate(form)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Utilisateurs</h1>
          <p className="text-gray-500 text-sm mt-0.5">{data?.total || 0} utilisateurs enregistrés</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => { setEditUser(null); setModal(true) }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Ajouter
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input
            className="input-field pl-10"
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field w-44" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">Tous les rôles</option>
          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-obsidian-700">
                {['Utilisateur', 'Email', 'Rôle', 'Filière', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-4 text-gray-500 text-xs uppercase tracking-wider font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-600">Chargement...</td></tr>
              ) : data?.data?.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-600">Aucun utilisateur trouvé</td></tr>
              ) : data?.data?.map(user => (
                <tr key={user._id} className="table-row">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-obsidian-700 flex items-center justify-center font-display font-bold text-gray-300">
                        {user.nom?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-medium">{user.prenom} {user.nom}</p>
                        {user.numero_etudiant && <p className="text-gray-600 text-xs font-mono">{user.numero_etudiant}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={roleColors[user.role]}>{user.role}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{user.filiere || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setEditUser(user); setModal(true) }}
                        className="p-2 rounded-lg text-gray-500 hover:text-sapphire-400 hover:bg-sapphire-500/10 transition-all"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        onClick={() => { if (confirm('Supprimer cet utilisateur ?')) deleteMut.mutate(user._id) }}
                        className="p-2 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} onSave={handleSave} initial={editUser} />
    </div>
  )
}
