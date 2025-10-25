import React from 'react';

const defaultItems = [
  'Dashboard',
  'Findings',
  'Incidents',
  'Compliance',
  'Vault',
  'Integrations',
];

export default function Sidebar({
  items = defaultItems,
  activeItem = 'Dashboard',
  onSelect = () => {},
}) {
  return (
    <aside className="w-72 bg-[var(--bg-sidebar)] text-white h-screen p-6 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <button className="bg-[var(--accent-orange)] text-white px-4 py-2 rounded-md font-semibold hover:brightness-105 transition">
          New Task
        </button>
        <div className="text-sm text-[var(--muted-2)]">v1.0</div>
      </div>

      <nav className="flex-1" aria-label="Primary navigation">
        <ul className="space-y-2">
          {items.map((label) => {
            const isActive = label === activeItem;
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => onSelect(label)}
                  className={`w-full py-2 px-3 rounded-md transition flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent-orange)] focus:ring-offset-[var(--bg-sidebar)] ${
                    isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-white/80'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isActive ? 'bg-[var(--accent-orange)] opacity-100' : 'bg-white/40 opacity-80'
                    }`}
                    aria-hidden="true"
                  ></span>
                  <span className="font-medium">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-6 text-sm text-[var(--muted-3)]">Help & Docs</div>
      <div className="mt-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-700 rounded-full" aria-hidden="true"></div>
        <div>
          <div className="text-sm font-medium">Anna Gunn</div>
          <div className="text-xs text-[var(--muted-2)]">@gunna25</div>
        </div>
      </div>
    </aside>
  );
}
