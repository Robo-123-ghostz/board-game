'use client';

import React from 'react';
import { Player } from '@/types/game';

export interface PlayerCardProps {
  player?: Player;
}

export const PlayerAvatar: React.FC<PlayerCardProps> = ({ player }) => {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-700">
      <div className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500/50 flex items-center justify-center font-bold text-teal-300">
        {player?.name ? player.name.charAt(0) : 'P'}
      </div>
      <div>
        <div className="text-sm font-semibold text-white">
          {player?.name || 'ผู้เล่น'}
        </div>
        <div className="text-xs text-slate-400">
          HP: {player?.health ?? 100} | Sugar: {player?.bloodSugar ?? 100}
        </div>
      </div>
    </div>
  );
};

export default PlayerAvatar;
