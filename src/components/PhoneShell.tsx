"use client";

import React from "react";
import {
  Flame,
  Home,
  BarChart2,
  Users,
  Compass,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import type { TabId } from "@/lib/types";

interface PhoneShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  points: number;
  streakDays: number;
  comboMultiplier: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  floatingDelta: { id: number; text: string } | null;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "today", label: "Today", icon: Home },
  { id: "wins", label: "Wins", icon: BarChart2 },
  { id: "squad", label: "Squad", icon: Users },
  { id: "calm", label: "Guide", icon: Compass },
];

export default function PhoneShell({
  activeTab,
  onTabChange,
  points,
  streakDays,
  comboMultiplier,
  soundEnabled,
  onToggleSound,
  floatingDelta,
  children,
}: PhoneShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#EBF4FF] flex items-center justify-center sm:p-4">
      <div className="relative w-full max-w-[420px] h-dvh sm:h-[844px] sm:max-h-[92dvh] bg-[#F8FBFF] sm:rounded-[38px] sm:border sm:border-[#BFDBFE] sm:shadow-[0_24px_70px_rgba(0,102,204,0.16)] overflow-hidden flex flex-col">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 repmate-glow z-0" />

        {/* Top Header */}
        <header className="relative z-10 flex items-center justify-between px-5 pt-4 pb-3 bg-white/90 backdrop-blur-md border-b border-[#DBEAFE]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0066CC] text-white flex items-center justify-center font-extrabold text-sm tracking-tight shadow-sm">
              RM
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-[15px] tracking-tight text-[#0F172A]">
                  RepMate
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#E6F2FF] text-[#0066CC] border border-[#BFDBFE]">
                  {comboMultiplier}x
                </span>
              </div>
              <p className="text-[11px] text-[#475569] leading-none mt-0.5">
                Every rep moves you forward
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F0F7FF] border border-[#BFDBFE] text-xs font-bold text-[#0F172A]">
              <Flame className="w-3.5 h-3.5 text-[#0066CC]" />
              <span>{streakDays}d</span>
              <span className="text-[#94A3B8]">•</span>
              <Zap className="w-3.5 h-3.5 text-[#0066CC]" />
              <span className="text-[#0066CC]">{points}</span>

              {floatingDelta && (
                <span
                  key={floatingDelta.id}
                  className="absolute -bottom-5 right-0 text-xs font-extrabold text-[#0066CC] animate-float-up pointer-events-none"
                >
                  {floatingDelta.text}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"}
              className="w-8 h-8 rounded-full bg-[#F0F7FF] border border-[#BFDBFE] flex items-center justify-center text-[#475569] hover:text-[#0066CC] transition"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#0066CC]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="relative flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-28">
          {children}
        </main>

        {/* Floating Glass Bottom Bar */}
        <nav
          aria-label="Primary navigation"
          className="absolute bottom-4 inset-x-5 z-20 repmate-glass-nav rounded-[24px] px-3 py-2 flex items-center justify-around"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex flex-col items-center gap-0.5 px-3.5 py-1.5 rounded-2xl transition-all ${
                  active
                    ? "text-white bg-[#0066CC] shadow-sm"
                    : "text-[#475569] hover:text-[#0066CC]"
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[11px] font-bold">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
