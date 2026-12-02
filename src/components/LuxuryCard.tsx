'use client';

import { motion } from 'framer-motion';
import { Car, Coffee, Flower2, Footprints, Scissors, Shirt, Sparkles, Star } from 'lucide-react';
import React from 'react';

export function StampIcon({ type, active }: { type?: string; active: boolean }) {
  const cls = `w-5 h-5 ${active ? 'text-[#121826]' : 'text-[#C6A75E]/40'}`;
  switch (type) {
    case 'coffee':
      return <Coffee className={cls} />;
    case 'shirt':
      return <Shirt className={cls} />;
    case 'scissors':
      return <Scissors className={cls} />;
    case 'car':
      return <Car className={cls} />;
    case 'footprints':
      return <Footprints className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'flower':
      return <Flower2 className={cls} />;
    default:
      return <Star className={cls} />;
  }
}

export function CircularProgress({
  current,
  target,
  accentColor = '#C6A75E',
}: {
  current: number;
  target: number;
  accentColor?: string;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="relative w-16 h-16 flex items-center justify-center">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} stroke="rgba(232,220,200,0.2)" strokeWidth="5" fill="none" />
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          stroke={accentColor}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute text-xs font-bold text-[#E8DCC8]">{pct}%</span>
    </div>
  );
}

export interface LuxuryCardProps {
  businessName: string;
  logoUrl?: string | null;
  customerName?: string | null;
  whatsappNumber: string;
  currentStamps: number;
  maxStamps?: number;
  stampIcon?: string;
  primaryColor?: string;
  accentColor?: string;
}

export function LuxuryCard({
  businessName,
  logoUrl,
  customerName,
  whatsappNumber,
  currentStamps,
  maxStamps = 10,
  stampIcon = 'coffee',
  primaryColor = '#1F2A44',
  accentColor = '#C6A75E',
}: LuxuryCardProps) {
  const slots = Array.from({ length: maxStamps }, (_, i) => i < currentStamps);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl p-6 shadow-2xl border border-[#C6A75E]/30 text-[#E8DCC8]"
      style={{
        background: `linear-gradient(135deg, ${primaryColor} 0%, #121826 100%)`,
      }}
    >
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#C6A75E]/10 blur-2xl pointer-events-none" />
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={businessName} className="w-12 h-12 rounded-2xl object-cover border border-[#C6A75E]/40" />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-[#C6A75E]/20 border border-[#C6A75E]/40 flex items-center justify-center font-bold text-[#C6A75E] text-lg">
              {businessName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C6A75E] font-semibold">VIP Loyalty Card</p>
            <h2 className="text-lg font-bold text-white leading-tight">{businessName}</h2>
          </div>
        </div>
        <CircularProgress current={currentStamps} target={maxStamps} accentColor={accentColor} />
      </div>

      <div className="grid grid-cols-5 gap-2.5 mb-6">
        {slots.map((active, idx) => (
          <motion.div
            key={idx}
            initial={active ? { scale: 0.7 } : false}
            animate={active ? { scale: 1 } : { scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className={`aspect-square rounded-2xl flex items-center justify-center border transition-all ${
              active
                ? 'gold-shimmer border-[#e7d195] shadow-md shadow-[#C6A75E]/25'
                : 'bg-white/5 border-[#C6A75E]/25'
            }`}
          >
            <StampIcon type={stampIcon} active={active} />
          </motion.div>
        ))}
      </div>

      <div className="flex items-end justify-between border-t border-white/10 pt-4 text-xs">
        <div>
          <p className="text-[#E8DCC8]/70">Pelanggan</p>
          <p className="font-semibold text-white text-sm">{customerName || `+${whatsappNumber}`}</p>
        </div>
        <div className="text-right">
          <p className="text-[#E8DCC8]/70">Total Stamp</p>
          <p className="font-bold text-lg text-[#C6A75E]">
            {currentStamps} <span className="text-xs font-normal text-[#E8DCC8]/60">/ {maxStamps}</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
