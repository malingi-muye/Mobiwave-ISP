import React from 'react';

interface SidebarItemProps {
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

export default function SidebarItem({ active, icon, label, onClick }: SidebarItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold text-sm transition-all text-left active:scale-[0.98]
        ${active ? 'bg-one-blue text-white shadow-lg shadow-one-blue/20' : 'text-white/50 hover:bg-white/10 hover:text-white'}
      `}
    >
      <span className={active ? 'text-white' : 'text-white/30'}>{icon}</span>
      {label}
    </button>
  );
}
