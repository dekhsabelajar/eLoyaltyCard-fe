'use client';

import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import React from 'react';

export type NoticeVariant = 'success' | 'error' | 'info';

interface LuxuryNoticeProps {
  variant: NoticeVariant;
  message: string;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Theme-aligned notification banner matching the Navy (#1F2A44),
 * Warm Beige (#E8DCC8), and Soft Gold (#C6A75E) Luxury palette.
 */
export function LuxuryNotice({ variant, message, onDismiss, action, className = '' }: LuxuryNoticeProps) {
  const styles: Record<NoticeVariant, string> = {
    success:
      'bg-[#1F2A44] text-[#F7F4EF] border border-[#C6A75E]/70 shadow-lg shadow-[#1F2A44]/15 dark:bg-[#1a243b] dark:text-[#E8DCC8]',
    error:
      'bg-[#3A1B24] text-[#F7E8D8] border border-[#C6A75E]/50 shadow-lg shadow-[#3A1B24]/15 dark:bg-[#2F151D] dark:text-[#F5DFC6]',
    info:
      'bg-[#E8DCC8]/90 text-[#1F2A44] border border-[#C6A75E]/60 shadow-sm dark:bg-[#1F2A44] dark:text-[#E8DCC8]',
  };

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-2xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 ${styles[variant]} ${className}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {variant === 'success' && <CheckCircle2 className="w-4 h-4 text-[#C6A75E] shrink-0" />}
        {variant === 'error' && <AlertTriangle className="w-4 h-4 text-[#E7C67A] shrink-0" />}
        {variant === 'info' && <Info className="w-4 h-4 text-[#C6A75E] shrink-0" />}
        <span className="leading-snug">{message}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {action}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1 rounded-lg opacity-70 hover:opacity-100 transition"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
