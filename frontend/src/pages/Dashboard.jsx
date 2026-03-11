import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '../api/axios'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#F43F5E', '#8B5CF6']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-obsidian-800 border border-obsidian-600 rounded-xl px-4 py-3 text-sm shadow-card">
        <p className="text-gray-400 mb-1">{label}</p>
        <p className="text-white font-semibold">{payload[0].value} absences</p>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth()

  const { data: absenceStats } = useQuery({
    queryKey: ['absence-stats'],
    queryFn: () => api.get('/absences/stats').then(r => r.data.data),
    enabled: isAdmin
  })

  const { data: recentAbsences } = useQuery({
    queryKey: ['recent-absences'],
    queryFn: () => api.get('/absences?limit=5').then(r => r.data),
  })

  const overview = absenceStats?.overview || {}
  const parModule = absenceStats?.par_module || []

  const pieData = [
    { name: 'Justifiées', value: overview.justifiees || 0 },
    { name: 'Non justifiées', value: overview.non_justifiees || 0 },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white">
          Bonjour, <span className="text-gradient">{user?.prenom}</span> 👋
        </h1>
        <p className="text-gray-500 mt-1">Voici un aperçu de la situation aujourd'hui</p>
      </div>

      {/* Stats */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total absences"
            value={overview.total || 0}
            color="blue"
            trend={12}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" strokeLinecap="round" />
              </svg>
            }
          />
          <StatCard
            title="Justifiées"
            value={overview.justifiees || 0}
            color="green"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
                <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" strokeLinecap="round" />
              </svg>
            }
          />
          <StatCard
            title="Non justifiées"
            value={overview.non_justifiees || 0}
            color="red"
            trend={5}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" strokeLinecap="round" />
              </svg>
            }
          />
          <StatCard
            title="Heures perdues"
            value={`${overview.heures_total || 0}h`}
            subtitle="Volume horaire total"
            color="amber"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" strokeLinecap="round" />
              </svg>
            }
          />
        </div>
      )}

      {/* Charts */}
      {isAdmin && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Bar Chart */}
          <div className="card p-6 xl:col-span-2">
            <h3 className="font-display font-semibold text-white mb-6">Absences par module</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={parModule} barSize={32}>
                <XAxis
                  dataKey="code"
                  tick={{ fill: '#6B7280', fontSize: 12, fontFamily: 'DM Sans' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="total" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="card p-6">
            <h3 className="font-display font-semibold text-white mb-6">Répartition</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={index === 0 ? '#10B981' : '#F43F5E'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#161B27',
                    border: '1px solid #252E42',
                    borderRadius: '12px',
                    fontFamily: 'DM Sans'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 justify-center mt-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-gray-400 text-xs">Justifiées</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-gray-400 text-xs">Non justifiées</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent absences */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-obsidian-700 flex items-center justify-between">
          <h3 className="font-display font-semibold text-white">Absences récentes</h3>
          <a href="/absences" className="text-sapphire-400 text-sm hover:text-sapphire-300 transition-colors">Voir tout →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-obsidian-700">
                <th className="text-left px-6 py-4 text-gray-500 text-xs uppercase tracking-wider font-medium">Étudiant</th>
                <th className="text-left px-6 py-4 text-gray-500 text-xs uppercase tracking-wider font-medium">Module</th>
                <th className="text-left px-6 py-4 text-gray-500 text-xs uppercase tracking-wider font-medium">Date</th>
                <th className="text-left px-6 py-4 text-gray-500 text-xs uppercase tracking-wider font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {recentAbsences?.data?.length === 0 && (
                <tr><td colSpan={4} className="text-center py-12 text-gray-600">Aucune absence enregistrée</td></tr>
              )}
              {recentAbsences?.data?.map(abs => (
                <tr key={abs._id} className="table-row">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-obsidian-700 flex items-center justify-center text-sm font-display text-gray-400">
                        {abs.etudiant?.nom?.[0]}
                      </div>
                      <span className="text-white text-sm">{abs.etudiant?.prenom} {abs.etudiant?.nom}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="badge-blue">{abs.module?.code}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">
                    {new Date(abs.date).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4">
                    {abs.justifiee
                      ? <span className="badge-green">Justifiée</span>
                      : <span className="badge-red">Non justifiée</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
