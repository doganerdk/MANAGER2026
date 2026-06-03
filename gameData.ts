'use client';
import { useState, useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import Dashboard from './components/Dashboard';
import Market from './components/Market';
import Clients from './components/Clients';
import ClubsBrowser from './components/ClubsBrowser';
import Office from './components/Office';

const TABS = [
  { id: 'dashboard', label: 'Home', icon: '🏠' },
  { id: 'market', label: 'Market', icon: '🛒' },
  { id: 'clients', label: 'Clients', icon: '👥' },
  { id: 'clubs', label: 'Clubs', icon: '🏟️' },
  { id: 'office', label: 'Office', icon: '🏢' },
];

export default function Home() {
  const { initialized, agent, initGame, setActiveTab, activeTab, resetGame } = useGameStore();
  const [agentName, setAgentName] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  if (!initialized) {
    return <OnboardingScreen agentName={agentName} setAgentName={setAgentName} onStart={() => initGame(agentName || 'Agent')} />;
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <span className="text-xl">⚽</span>
              <span className="font-black text-white hidden sm:block">Football Agent</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm font-medium text-green-400">€{(agent.money / 1000).toFixed(0)}K</div>
              <div className="text-xs bg-gray-800 px-2 py-1 rounded-full text-gray-400">Lv.{agent.level}</div>
              <button
                onClick={() => { if (confirm('Reset game? All progress will be lost.')) resetGame(); }}
                className="text-xs text-gray-600 hover:text-gray-400"
              >⚙️</button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'market' && <Market />}
        {activeTab === 'clients' && <Clients />}
        {activeTab === 'clubs' && <ClubsBrowser />}
        {activeTab === 'office' && <Office />}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/98 backdrop-blur border-t border-gray-800 z-40">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
                  activeTab === tab.id ? 'text-green-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span className="text-[10px] font-medium">{tab.label}</span>
                {activeTab === tab.id && (
                  <div className="w-4 h-0.5 bg-green-400 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function OnboardingScreen({ agentName, setAgentName, onStart }: {
  agentName: string;
  setAgentName: (v: string) => void;
  onStart: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-8xl mb-4">⚽</div>
          <h1 className="text-4xl font-black text-white mb-2">Football Agent</h1>
          <p className="text-gray-400">Build your player management empire</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { icon: '🤝', text: 'Sign & manage players' },
            { icon: '📤', text: 'Negotiate transfers' },
            { icon: '🏟️', text: 'Browse 18+ top clubs' },
            { icon: '📈', text: 'Grow your agency' },
          ].map((f, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-3 flex items-center gap-2 border border-gray-700">
              <span className="text-xl">{f.icon}</span>
              <span className="text-gray-300 text-sm">{f.text}</span>
            </div>
          ))}
        </div>

        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <h2 className="text-white font-bold text-lg mb-4">Create Your Agent</h2>
          <input
            type="text"
            placeholder="Enter your agent name..."
            value={agentName}
            onChange={e => setAgentName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onStart()}
            className="w-full bg-gray-700 text-white rounded-xl px-4 py-3 mb-4 outline-none focus:ring-2 focus:ring-green-500 placeholder-gray-500"
            maxLength={30}
          />
          <button
            onClick={onStart}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white font-black py-4 rounded-xl text-lg transition-all"
          >
            🚀 Start Career
          </button>
          <p className="text-center text-gray-600 text-xs mt-3">Starting balance: €50,000</p>
        </div>
      </div>
    </div>
  );
}
