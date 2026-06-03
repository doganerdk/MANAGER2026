'use client';
import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatMoney, getRatingColor, getPositionColor } from '../lib/gameData';

export default function Clients() {
  const { players, clubs, agent, offers, makeTransferOffer, releasePlayer, setActiveTab } = useGameStore();
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [transferModal, setTransferModal] = useState<string | null>(null);
  const [offerClub, setOfferClub] = useState('');
  const [offerFee, setOfferFee] = useState(0);
  const [offerWage, setOfferWage] = useState(0);
  const [offerContract, setOfferContract] = useState(3);

  const clients = players.filter(p => agent.clients.includes(p.id));

  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🤝</div>
        <h3 className="text-white font-bold text-xl mb-2">No Clients Yet</h3>
        <p className="text-gray-400 mb-6">Sign players from the market to build your roster.</p>
        <button onClick={() => setActiveTab('market')} className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-xl font-medium">
          Browse Market →
        </button>
      </div>
    );
  }

  const selectedPlayer = clients.find(p => p.id === selectedClient);

  const submitTransfer = () => {
    if (!transferModal || !offerClub) return;
    makeTransferOffer(transferModal, offerClub, offerFee, offerWage, offerContract);
    setTransferModal(null);
  };

  const playerOffers = (playerId: string) => offers.filter(o => o.playerId === playerId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-white font-bold text-xl">My Clients ({clients.length}/{agent.maxClients})</h2>
        <div className="text-green-400 text-sm font-medium">Total Weekly: {formatMoney(agent.weeklyIncome)}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clients.map(p => {
          const club = clubs.find(c => c.id === p.club);
          const agentEarns = Math.round(p.wage * p.agentFee / 100);
          const pOffers = playerOffers(p.id);
          const isSelected = selectedClient === p.id;

          return (
            <div
              key={p.id}
              className={`bg-gray-800 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-green-500' : 'border-gray-700 hover:border-gray-600'}`}
              onClick={() => setSelectedClient(isSelected ? null : p.id)}
            >
              {/* Header */}
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className="w-14 h-14 rounded-xl flex flex-col items-center justify-center font-bold shrink-0"
                    style={{ background: `${getPositionColor(p.position)}22`, border: `2px solid ${getPositionColor(p.position)}` }}
                  >
                    <span style={{ color: getRatingColor(p.rating) }} className="text-lg font-black">{p.rating}</span>
                    <span className="text-[10px] text-gray-400">{p.position}</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-bold">{p.name}</div>
                    <div className="text-gray-400 text-sm">{p.nationality} · Age {p.age}</div>
                    <div className="text-gray-400 text-sm">{club?.name ?? '🔴 Free Agent'} · {p.contract}y contract</div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold">+{formatMoney(agentEarns)}</div>
                    <div className="text-gray-500 text-xs">per week</div>
                    <div className="text-gray-400 text-xs">{p.agentFee}% fee</div>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-4 gap-2 mt-3">
                  <StatPill label="Goals" value={p.stats.goals} />
                  <StatPill label="Assists" value={p.stats.assists} />
                  <StatPill label="Matches" value={p.stats.matches} />
                  <StatPill label="Morale" value={p.morale} suffix="%" />
                </div>
              </div>

              {/* Expanded View */}
              {isSelected && (
                <div className="border-t border-gray-700 p-4 space-y-4">
                  {/* Attributes */}
                  <div>
                    <h4 className="text-gray-400 text-xs uppercase mb-2">Attributes</h4>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                      {Object.entries(p.attributes).map(([k, v]) => (
                        <AttrBar key={k} label={k.toUpperCase().slice(0, 3)} value={v} />
                      ))}
                    </div>
                  </div>

                  {/* Transfer History */}
                  {pOffers.length > 0 && (
                    <div>
                      <h4 className="text-gray-400 text-xs uppercase mb-2">Transfer History</h4>
                      {pOffers.map(o => {
                        const toClub = clubs.find(c => c.id === o.toClub);
                        return (
                          <div key={o.id} className={`text-xs p-2 rounded-lg mb-1 ${
                            o.status === 'accepted' ? 'bg-green-900/30 text-green-300' :
                            o.status === 'rejected' ? 'bg-red-900/30 text-red-300' :
                            'bg-yellow-900/30 text-yellow-300'
                          }`}>
                            → {toClub?.name ?? 'Unknown'} · {formatMoney(o.fee)} · {o.status}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); setTransferModal(p.id); setOfferWage(p.wage); setOfferFee(p.value); }}
                      className="flex-1 bg-blue-700 hover:bg-blue-600 text-white text-sm py-2 rounded-lg font-medium transition-colors"
                    >
                      📤 Submit Transfer
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); releasePlayer(p.id); }}
                      className="bg-red-900/50 hover:bg-red-800 text-red-300 text-sm px-4 py-2 rounded-lg transition-colors"
                    >
                      Release
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Transfer Modal */}
      {transferModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setTransferModal(null)}>
          <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-600" onClick={e => e.stopPropagation()}>
            <h3 className="text-white font-bold text-lg mb-4">Submit Transfer Offer</h3>
            <div className="space-y-3">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Destination Club</label>
                <select
                  value={offerClub}
                  onChange={e => setOfferClub(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option value="">Select club...</option>
                  {clubs.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.league})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Transfer Fee: {formatMoney(offerFee)}</label>
                <input type="range" min="0" max="200000000" step="500000" value={offerFee}
                  onChange={e => setOfferFee(+e.target.value)} className="w-full accent-blue-500" />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Offered Wage: {formatMoney(offerWage)}/wk</label>
                <input type="range" min="1000" max="300000" step="1000" value={offerWage}
                  onChange={e => setOfferWage(+e.target.value)} className="w-full accent-blue-500" />
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Contract: {offerContract} years</label>
                <input type="range" min="1" max="5" value={offerContract}
                  onChange={e => setOfferContract(+e.target.value)} className="w-full accent-blue-500" />
              </div>
              <p className="text-gray-500 text-xs">You'll pay 2% ({formatMoney(Math.round(offerFee * 0.02))}) as negotiation fee.</p>
              <div className="flex gap-3 pt-2">
                <button onClick={submitTransfer} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-medium">Submit Offer</button>
                <button onClick={() => setTransferModal(null)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value, suffix = '' }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="bg-gray-700/50 rounded-lg p-2 text-center">
      <div className="text-white font-bold text-sm">{value}{suffix}</div>
      <div className="text-gray-500 text-xs">{label}</div>
    </div>
  );
}

function AttrBar({ label, value }: { label: string; value: number }) {
  const color = value >= 80 ? '#f59e0b' : value >= 70 ? '#10b981' : value >= 60 ? '#3b82f6' : '#6b7280';
  return (
    <div className="flex items-center gap-2">
      <span className="text-gray-500 text-xs w-8">{label}</span>
      <div className="flex-1 bg-gray-700 rounded-full h-1.5">
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
      <span className="text-xs font-bold w-6 text-right" style={{ color }}>{value}</span>
    </div>
  );
}
