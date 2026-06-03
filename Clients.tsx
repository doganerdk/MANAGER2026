'use client';
import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney, getRatingColor, getPositionColor } from '../lib/gameData';
import type { Position } from '../lib/gameData';

const POSITIONS: Position[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];

export default function Market() {
  const { players, clubs, agent, signPlayer, releasePlayer, setSelectedPlayer } = useGameStore();
  const [search, setSearch] = useState('');
  const [posFilter, setPosFilter] = useState<Position | 'ALL'>('ALL');
  const [ratingMin, setRatingMin] = useState(50);
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rating'|'value'|'wage'|'age'>('rating');

  const freeAgents = players.filter(p => !p.club);
  const allPlayers = players.filter(p => {
    if (showFreeOnly && p.club) return false;
    if (posFilter !== 'ALL' && p.position !== posFilter) return false;
    if (p.rating < ratingMin) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && 
        !p.nationality.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'value') return b.value - a.value;
    if (sortBy === 'wage') return b.wage - a.wage;
    if (sortBy === 'age') return a.age - b.age;
    return 0;
  }).slice(0, 50);

  const isMyClient = (id: string) => agent.clients.includes(id);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-xl">Player Market</h2>
        <span className="text-gray-400 text-sm">{freeAgents.length} free agents available</span>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search player or nationality..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
          />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as typeof sortBy)}
            className="bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="rating">Sort: Rating</option>
            <option value="value">Sort: Value</option>
            <option value="wage">Sort: Wage</option>
            <option value="age">Sort: Age</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPosFilter('ALL')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${posFilter === 'ALL' ? 'bg-white text-gray-900' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
          >ALL</button>
          {POSITIONS.map(pos => (
            <button
              key={pos}
              onClick={() => setPosFilter(pos)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${posFilter === pos ? 'text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
              style={posFilter === pos ? { backgroundColor: getPositionColor(pos) } : {}}
            >{pos}</button>
          ))}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
            <input type="checkbox" checked={showFreeOnly} onChange={e => setShowFreeOnly(e.target.checked)} className="accent-green-500" />
            Free agents only
          </label>
          <label className="flex items-center gap-2 text-gray-300">
            Min Rating: <span className="text-white font-bold">{ratingMin}</span>
            <input type="range" min="40" max="90" value={ratingMin} onChange={e => setRatingMin(+e.target.value)} className="accent-green-500 w-24" />
          </label>
        </div>
      </div>

      {/* Player List */}
      <div className="space-y-2">
        {allPlayers.map(p => {
          const club = clubs.find(c => c.id === p.club);
          const isMine = isMyClient(p.id);
          const agentWeekly = Math.round(p.wage * (p.agentFee / 100));
          const signingCost = Math.round(p.wage * 2);

          return (
            <div
              key={p.id}
              className={`bg-gray-800 rounded-xl border transition-all ${isMine ? 'border-green-600' : 'border-gray-700 hover:border-gray-600'}`}
            >
              <div className="flex items-center gap-3 p-4">
                {/* Rating Badge */}
                <div className="w-12 h-12 rounded-xl flex flex-col items-center justify-center bg-gray-700 shrink-0"
                  style={{ border: `2px solid ${getRatingColor(p.rating)}` }}>
                  <span className="text-xs font-bold" style={{ color: getRatingColor(p.rating) }}>{p.rating}</span>
                  <span className="text-[10px] text-gray-400">{p.position}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-sm">{p.name}</span>
                    {isMine && <span className="text-[10px] bg-green-800 text-green-300 px-2 py-0.5 rounded-full">MY CLIENT</span>}
                    {!p.club && <span className="text-[10px] bg-orange-800 text-orange-300 px-2 py-0.5 rounded-full">FREE AGENT</span>}
                  </div>
                  <div className="text-gray-400 text-xs mt-0.5">{p.nationality} · Age {p.age} · {club?.name ?? 'Unattached'}</div>
                  <div className="flex gap-3 mt-1">
                    <MiniAttr label="PAC" value={p.attributes.pace} />
                    <MiniAttr label="SHO" value={p.attributes.shooting} />
                    <MiniAttr label="PAS" value={p.attributes.passing} />
                    <MiniAttr label="PHY" value={p.attributes.physical} />
                  </div>
                </div>

                {/* Values */}
                <div className="text-right shrink-0 hidden sm:block">
                  <div className="text-white text-sm font-medium">{formatMoney(p.value)}</div>
                  <div className="text-gray-400 text-xs">{formatMoney(p.wage)}/wk</div>
                  <div className="text-green-400 text-xs">+{formatMoney(agentWeekly)}/wk</div>
                </div>

                {/* Actions */}
                <div className="shrink-0">
                  {isMine ? (
                    <button
                      onClick={() => releasePlayer(p.id)}
                      className="text-xs bg-red-900/50 hover:bg-red-800 text-red-300 px-3 py-2 rounded-lg transition-colors"
                    >Release</button>
                  ) : (
                    <button
                      onClick={() => signPlayer(p.id)}
                      className="text-xs bg-green-700 hover:bg-green-600 text-white px-3 py-2 rounded-lg font-medium transition-colors"
                    >
                      Sign<br/>
                      <span className="opacity-70">{formatMoney(signingCost)}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Morale/Form bar */}
              <div className="px-4 pb-3 flex gap-4 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <span>Morale</span>
                  <div className="w-16 bg-gray-700 rounded-full h-1.5">
                    <div className="bg-yellow-500 h-1.5 rounded-full" style={{ width: `${p.morale}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span>Form</span>
                  <div className="w-16 bg-gray-700 rounded-full h-1.5">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${p.form}%` }} />
                  </div>
                </div>
                <span className="ml-auto">Potential: <span className="text-white">{p.potential}</span></span>
                <span>Contract: <span className="text-white">{p.contract}y</span></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MiniAttr({ label, value }: { label: string; value: number }) {
  return (
    <span className="text-[10px]">
      <span className="text-gray-500">{label} </span>
      <span className={value >= 75 ? 'text-green-400' : value >= 60 ? 'text-blue-400' : 'text-gray-400'}>{value}</span>
    </span>
  );
}
