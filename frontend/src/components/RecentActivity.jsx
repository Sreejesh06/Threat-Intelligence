import React from 'react';

export default function RecentActivity({items}){
  return (
    <div className="bg-[var(--card)] rounded-lg p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold">Recent activity</h3>
        <div className="text-sm text-[var(--muted-2)]">Sort by</div>
      </div>

      <div className="space-y-3 overflow-auto h-[420px] scrollbar-thin">
        {items.map((it, idx)=> (
          <div key={idx} className="p-3 bg-white/3 rounded-md hover:bg-white/5 transition flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-semibold text-white">{it.icon || '!'}</div>
            <div className="flex-1">
              <div className="text-sm text-white font-medium">{it.title}</div>
              <div className="text-xs text-[var(--muted-2)]">{it.desc}</div>
            </div>
            <div className="text-xs text-[var(--muted-2)]">{it.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
