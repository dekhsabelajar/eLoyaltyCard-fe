'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Award, Gift, Sparkles } from 'lucide-react';
import React from 'react';

interface StampCelebrationModalProps {
  open: boolean;
  businessName: string;
  currentStamps: number;
  maxStamps: number;
  unlockedRewardTitle?: string | null;
  onClose: () => void;
}

const SPARKLES = [
  { x: -72, y: -58, delay: 0.05 },
  { x: 76, y: -52, delay: 0.1 },
  { x: -86, y: 12, delay: 0.15 },
  { x: 88, y: 16, delay: 0.08 },
  { x: -50, y: 66, delay: 0.12 },
  { x: 56, y: 64, delay: 0.18 },
];

export function StampCelebrationModal({
  open,
  businessName,
  currentStamps,
  maxStamps,
  unlockedRewardTitle,
  onClose,
}: StampCelebrationModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121826]/75 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-[28px] p-[1.5px] bg-gradient-to-br from-[#e7d195] via-[#C6A75E]/40 to-[#C6A75E] shadow-[0_28px_60px_-10px_rgba(0,0,0,0.75)]"
          >
            <div className="rounded-[26.5px] p-7 text-center luxury-gradient text-[#E8DCC8] relative overflow-hidden">
              <div className="absolute inset-0 luxury-card-pattern opacity-60 pointer-events-none" />
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-[#C6A75E]/25 blur-3xl pointer-events-none" />

              {/* Animated burst emblem */}
              <div className="relative mx-auto w-24 h-24 flex items-center justify-center mb-4">
                {SPARKLES.map((s, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.5], x: s.x, y: s.y }}
                    transition={{ duration: 1.2, delay: s.delay, repeat: Infinity, repeatDelay: 1.4 }}
                    className="absolute text-[#e7d195] pointer-events-none"
                  >
                    <Sparkles className="w-4 h-4" />
                  </motion.span>
                ))}
                <motion.div
                  initial={{ scale: 0.5, rotate: -18 }}
                  animate={{ scale: [0.5, 1.12, 1], rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                  className="w-20 h-20 rounded-3xl gold-shimmer border-2 border-[#fff3c4] flex items-center justify-center shadow-[0_0_32px_rgba(198,167,94,0.65)]"
                >
                  <Award className="w-10 h-10 text-[#121826]" />
                </motion.div>
              </div>

              <p className="relative text-[11px] uppercase tracking-[0.22em] text-[#e7d195] font-bold">
                +1 Stamp Diterima!
              </p>
              <h3 className="relative text-2xl font-bold text-white mt-1">
                Terima Kasih, Kak!
              </h3>
              <p className="relative text-xs text-[#E8DCC8]/85 mt-2 leading-relaxed">
                Kunjungan Anda di <b className="text-white">{businessName}</b> sangat berarti. Total stamp Anda sekarang:
              </p>

              <div className="relative my-5 inline-flex items-baseline gap-1.5 px-5 py-2.5 rounded-2xl bg-black/30 border border-[#C6A75E]/40">
                <span className="text-3xl font-extrabold text-[#e7d195]">{currentStamps}</span>
                <span className="text-sm text-[#E8DCC8]/70">/ {maxStamps} Stamp</span>
              </div>

              {unlockedRewardTitle && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="relative mb-5 p-3 rounded-2xl bg-[#C6A75E]/20 border border-[#C6A75E] text-xs font-bold text-[#fff3c4] flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4 text-[#e7d195] shrink-0" />
                  <span>Hadiah Terbuka: {unlockedRewardTitle}!</span>
                </motion.div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="relative w-full py-3.5 rounded-2xl gold-shimmer text-[#121826] font-bold text-sm shadow-lg hover:opacity-95 transition"
              >
                Keren, Lanjutkan!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
