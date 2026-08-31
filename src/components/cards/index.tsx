'use client';

import React from 'react';
import { Card as CardType } from '@/types/game';

export interface CardProps {
  card?: CardType;
}

export const CardItem: React.FC<CardProps> = ({ card }) => {
  return (
    <div className="w-36 h-52 rounded-xl bg-gradient-to-b from-slate-700 to-slate-900 border border-teal-500/30 p-3 flex flex-col justify-between shadow-lg">
      <div className="text-xs font-semibold text-teal-300 uppercase tracking-wider">
        {card?.type || 'CARD'}
      </div>
      <div className="text-sm font-bold text-white text-center">
        {card?.name || 'การ์ดทดสอบ'}
      </div>
      <div className="text-xs text-slate-300 text-center line-clamp-2">
        {card?.description || 'คำอธิบายการ์ด'}
      </div>
    </div>
  );
};

export default CardItem;
