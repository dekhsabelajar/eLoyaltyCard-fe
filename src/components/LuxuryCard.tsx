'use client';

import { motion } from 'framer-motion';
import { Car, Coffee, Flower2, Footprints, Scissors, Shirt, Sparkles, Star, Wifi } from 'lucide-react';
import React from 'react';

export function StampIcon({ type, active }: { type?: string; active: boolean }) {
  const cls = `w-4 h-4 sm:w-5 sm:h-5 ${active ? 'text-[#121826]' : 'text-[#C6A75E]/35'}`;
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
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} stroke="rgba(232,220,200,0.18)" strokeWidth="4.5" fill="none" />
        <motion.circle
          cx="28"
          cy="28"
          r={r}
          stroke={accentColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-[#E8DCC8]">{pct}%</span>
    </div>
  );
}

function formatCardNumber(wa: string): string {
  const digits = wa.replace(/\D/g, '');
  if (!digits) return '+62 ••• •••• ••••';
  return `+${digits.replace(/(\d{2})(\d{3})(\d{4})(\d+)/, '$1 $2 $3 $4')}`;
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
      className="rounded-[24px] p-[1.5px] bg-gradient-to-br from-[#e7d195]/80 via-[#C6A75E]/25 to-[#C6A75E]/70 shadow-[0_22px_48px_-12px_rgba(18,24,38,0.65)]"
    >
      <div
        className="rounded-[22.5px] p-5 sm:p-6 relative overflow-hidden text-[#E8DCC8]"
        style={{
          background: `linear-gradient(135deg, ${primaryColor} 0%, #151f36 55%, #0d1322 100%)`,
        }}
      >
        {/* Guilloche pattern, metallic sheen & ambient glow */}
        <div className="absolute inset-0 luxury-card-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-20 -right-16 w-52 h-52 rounded-full bg-[#C6A75E]/15 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-12 w-44 h-44 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-transparent pointer-events-none" />

        {/* Top header: crest + business + progress + NFC */}
        <div className="relative flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={businessName}
                className="w-11 h-11 rounded-xl object-cover border border-[#C6A75E]/50 shadow-md shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#C6A75E]/30 to-[#C6A75E]/10 border border-[#C6A75E]/50 flex items-center justify-center font-bold text-[#e7d195] text-base shadow-inner shrink-0">
                {businessName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A75E] font-semibold">
                Exclusive Member Pass
              </p>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight truncate">{businessName}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Wifi className="w-4 h-4 text-[#C6A75E]/70 rotate-90 hidden sm:block" />
            <CircularProgress current={currentStamps} target={maxStamps} accentColor={accentColor} />
          </div>
        </div>

        {/* EMV Gold Chip & VIP Tier Pill */}
        <div className="relative flex items-center justify-between mb-4">
          <div className="w-11 h-8 rounded-lg gold-shimmer border border-[#fff3c4]/60 shadow-inner relative overflow-hidden">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#121826]/30" />
            <div className="absolute inset-y-0 left-1/3 w-[1px] bg-[#121826]/30" />
            <div className="absolute inset-y-0 right-1/3 w-[1px] bg-[#121826]/30" />
            <div className="absolute inset-2 rounded-[3px] border border-[#121826]/25" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.07] border border-[#C6A75E]/35 text-[10px] font-bold tracking-widest text-[#e7d195]">
            <Sparkles className="w-3 h-3 text-[#C6A75E]" /> VIP LOYALTY
          </span>
        </div>

        {/* Stamp Grid: raised gold foil seals vs recessed wells */}
        <div className="relative grid grid-cols-5 gap-2 sm:gap-2.5 my-4">
          {slots.map((active, idx) => (
            <motion.div
              key={idx}
              initial={active ? { scale: 0.72 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className={`aspect-square rounded-2xl flex items-center justify-center relative transition-all ${
                active
                  ? 'gold-shimmer border border-[#fff2c2] shadow-[0_4px_12px_rgba(198,167,94,0.4)]'
                  : 'bg-black/30 shadow-inner border border-[#C6A75E]/20'
              }`}
            >
              {active ? (
                <div className="w-[82%] h-[82%] rounded-xl border border-[#121826]/20 flex items-center justify-center">
                  <StampIcon type={stampIcon} active />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center opacity-50">
                  <span className="text-[10px] font-mono font-bold text-[#C6A75E]/70">{idx + 1}</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Bottom Embossed Cardholder Strip */}
        <div className="relative flex items-end justify-between border-t border-white/10 pt-3.5 text-xs gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[11px] sm:text-xs tracking-wider text-[#E8DCC8]/85 truncate">
              {formatCardNumber(whatsappNumber)}
            </p>
            <p className="font-bold text-white text-xs sm:text-sm uppercase tracking-wider mt-0.5 truncate">
              {customerName || 'MEMBER SETIA'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-[#E8DCC8]/65">Saldo Stamp</p>
            <p className="font-bold text-lg text-[#C6A75E] leading-none mt-0.5">
              {currentStamps} <span className="text-xs font-normal text-[#E8DCC8]/60">/ {maxStamps}</span>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
