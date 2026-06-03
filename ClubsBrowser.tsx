'use client';
import { useGameStore } from '../store/gameStore';
import { formatMoney, getRatingColor } from '../lib/gameData';

export default function Dashboard() {
  const { agent, players, clubs, offers, advanceWeek, setActiveTab } = useGameStore();

  const clients = players.filter(p => agent.clients.includes(p.id));
  const pendingOffers = offers.filter(o => o.status === 'pending');
  const recentNotes = agent.notifications?.slice(0, 4) ?? [];

  const weekInSeason = ((agent.week - 1) % 38) + 1;

  return (
    <div className="space-y-6">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Balance" value={formatMoney(agent.money)} icon="💰" color="emerald" />
        <StatCard label="Weekly Income" value={formatMoney(agent.weeklyIncome)} icon="📈" color="blue" />
        <StatCard label="Clients" value={`${agent.clients.length}/${agent.maxClients}`} icon="🤝" color="purple" />
        <StatCard label="Reputation" value={`${agent.reputation}%`} icon="⭐" color="amber" />
      </div>

      {/* Season Info + XP */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-white">Season {agent.season}</h3>
            <span className="text-sm text-gray-400">Week {weekInSeason}/38</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 mb-4">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${(weekInSeason / 38) * 100}%` }}
            />
          </div>
          <button
            onClick={advanceWeek}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            ⏭ Advance Week
          </button>
        </div>

        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-bold text-white">Level {agent.level}</h3>
            <span className="text-sm text-gray-400">{agent.xp}/{agent.xpToNext} XP</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
            <div
              className="bg-yellow-500 h-2 rounded-full transition-all"
              style={{ width: `${(agent.xp / agent.xpToNext) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="text-gray-400">Total Earned: <span className="text-white">{formatMoney(agent.totalEarned)}</span></div>
            <div className="text-gray-400">Deals: <span className="text-white">{agent.completedDeals}</span></div>
          </div>
        </div>
      </div>

      {/* Clients Quick View */}
      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-white text-lg">My Clients</h3>
          <button onClick={() => setActiveTab('clients')} className="text-sm text-green-400 hover:text-green-300">View All →</button>
        </div>
        {clients.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <div className="text-3xl mb-2">🤝</div>
            <p>No clients yet. Visit the Market to sign players!</p>
            <button onClick={() => setActiveTab('market')} className="mt-3 text-green-400 hover:underline text-sm">Browse Players →</button>
          </div>
        ) : (
          <div className="space-y-2">
            {clients.slice(0, 4).map(p => {
              const club = clubs.find(c => c.id === p.club);
              return (
                <div key={p.id} className="flex items-center justify-between bg-gray-700/50 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gray-600 flex items-center justify-center font-bold text-sm"
                      style={{ color: getRatingColor(p.rating) }}>
                      {p.rating}
                    </div>
                    <div>
                      <div className="text-white font-medium text-sm">{p.name}</div>
                      <div className="text-gray-400 text-xs">{p.position} · {club?.name ?? 'Free Agent'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 text-sm font-medium">+{formatMoney(Math.round(p.wage * p.agentFee / 100))}/wk</div>
                    <div className="text-gray-500 text-xs">{p.stats.goals}G {p.stats.assists}A</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Notifications */}
      <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
        <h3 className="font-bold text-white text-lg mb-4">Recent Activity</h3>
        {recentNotes.length === 0 ? (
          <p className="text-gray-500 text-sm">No notifications yet.</p>
        ) : (
          <div className="space-y-2">
            {recentNotes.map(n => (
              <div key={n.id} className={`flex items-start gap-3 p-3 rounded-lg text-sm ${
                n.type === 'success' ? 'bg-green-900/30 text-green-300' :
                n.type === 'warning' ? 'bg-yellow-900/30 text-yellow-300' :
                n.type === 'danger' ? 'bg-red-900/30 text-red-300' :
                'bg-gray-700/50 text-gray-300'
              }`}>
                <span className="flex-1">{n.message}</span>
                <span className="text-xs opacity-50 shrink-0">Wk {n.week}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'from-emerald-900/40 to-emerald-800/20 border-emerald-700/50 text-emerald-400',
    blue: 'from-blue-900/40 to-blue-800/20 border-blue-700/50 text-blue-400',
    purple: 'from-purple-900/40 to-purple-800/20 border-purple-700/50 text-purple-400',
    amber: 'from-amber-900/40 to-amber-800/20 border-amber-700/50 text-amber-400',
  };
  return (
    <div className={`bg-gradient-to-br ${colorMap[color]} border rounded-xl p-4`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-xl font-bold ${colorMap[color].split(' ').pop()}`}>{value}</div>
      <div className="text-gray-400 text-xs mt-1">{label}</div>
    </div>
  );
}
