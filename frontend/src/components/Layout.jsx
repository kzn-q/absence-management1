import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ProfileModal from './ProfileModal'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/', label: 'Dashboard', exact: true, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> },
  { to: '/absences', label: 'Absences', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round"/><path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { to: '/users', label: 'Utilisateurs', adminOnly: true, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round"/></svg> },
  { to: '/modules', label: 'Modules', adminOnly: true, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/></svg> },
]

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Déconnexion réussie')
    navigate('/login')
  }

  const photoSrc = user?.photo ? `http://localhost:5000${user.photo}` : null
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase()

  return (
    <div className="flex h-screen bg-obsidian-950 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-obsidian-900 border-r border-obsidian-700 flex flex-col shrink-0">
        {/* Logo */}
        <div className="p-6 border-b border-obsidian-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#6366f1,#10b981)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-4 h-4">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-white text-base leading-none">AbsenceTrack</h1>
              <p className="text-gray-500 text-xs mt-0.5">v1.0</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <p className="text-xs font-medium text-gray-600 uppercase tracking-widest px-4 mb-3">Navigation</p>
          {navItems.map(item => {
            if (item.adminOnly && !isAdmin) return null
            return (
              <NavLink key={item.to} to={item.to} end={item.exact}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* User card */}
        <div className="p-4 border-t border-obsidian-700">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-obsidian-800">
            {/* Avatar — clickable to open profile */}
            <button onClick={() => setProfileOpen(true)} className="relative group shrink-0">
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/10">
                {photoSrc ? (
                  <img src={photoSrc} alt="profil" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm font-black"
                    style={{ background: 'linear-gradient(135deg,#6366f1,#10b981)', fontFamily: 'Syne, sans-serif' }}>
                    {initials}
                  </div>
                )}
              </div>
              {/* camera overlay */}
              <div className="absolute inset-0 rounded-xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-3 h-3">
                  <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" strokeLinecap="round"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
            </button>

            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setProfileOpen(true)}>
              <p className="text-white text-sm font-medium truncate hover:text-indigo-300 transition-colors">
                {user?.prenom} {user?.nom}
              </p>
              <span className={`text-xs ${user?.role === 'admin' ? 'text-amber-400' : user?.role === 'professeur' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                {user?.role}
              </span>
            </div>

            <button onClick={handleLogout} className="text-gray-500 hover:text-rose-400 transition-colors" title="Déconnexion">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto bg-obsidian-950 bg-mesh">
        <div className="p-8 animate-fade-in">
          <Outlet />
        </div>
      </main>

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  )
}
