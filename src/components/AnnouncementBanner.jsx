import React from 'react';
import { useApp } from '../context/AppContext';
import { Megaphone } from 'lucide-react';

export default function AnnouncementBanner() {
  const { runningTexts } = useApp();
  const active = runningTexts.filter(t => t.isActive);
  if (active.length === 0) return null;
  const text = active.map(t => t.text).join('   •   ');

  return (
    <div className="ticker-bar">
      <div className="ticker-badge">
        <Megaphone size={13} />
        <span>INFO</span>
      </div>
      <div className="ticker-track">
        <span className="ticker-move">
          {text}&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;{text}
        </span>
      </div>
    </div>
  );
}
