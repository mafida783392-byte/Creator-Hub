import React from 'react';
import { CalendarClock, Link2, Settings, UploadCloud } from 'lucide-react';
import { NavTab } from '../types/creator';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  scheduledCount: number;
}

export function BottomNav({ activeTab, onSelectTab, scheduledCount }: BottomNavProps) {
  const items: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'upload', label: 'Upload', icon: UploadCloud },
    { id: 'queue', label: 'Queue', icon: CalendarClock, badge: scheduledCount },
    { id: 'accounts', label: 'Accounts', icon: Link2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B1120]/95 backdrop-blur-xl border-t border-slate-800/90 pb-safe"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-4 h-16 px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 w-10 h-0.5 rounded-full bg-brand-gradient"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex items-center justify-center">
                <Icon
                  className={`w-[22px] h-[22px] transition-transform duration-150 ${
                    isActive ? 'text-teal-300 scale-105' : ''
                  }`}
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-gradient text-[10px] font-bold text-white flex items-center justify-center font-mono-tabular shadow-sm">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[11px] font-medium tracking-tight mt-1 whitespace-nowrap ${
                  isActive ? 'text-teal-200 font-semibold' : ''
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
