"use client";

import React from "react";
import {
  ArrowRight,
  Dumbbell,
  Edit3,
  Footprints,
  Home,
  Quote,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { getExerciseImageUrl } from "@/lib/fallback-ai";
import type {
  DailyPlan,
  EnergyMode,
  LocationMode,
  WorkoutHistoryEntry,
} from "@/lib/types";

interface TodayTabProps {
  heightCm: number;
  weightKg: number;
  dayNumber: number;
  quote: string;
  quoteLoading: boolean;
  onRefreshQuote: () => void;
  location: LocationMode;
  minutes: number;
  energy: EnergyMode;
  plan: DailyPlan | null;
  planLoading: boolean;
  yesterdaySummary: WorkoutHistoryEntry | null;
  squadTotalPoints: number;
  squadTarget: number;
  onEditProfile: () => void;
  onAdvanceDay: () => void;
  onChangeMode: (loc: LocationMode, mins: number, en: EnergyMode) => void;
  onStartPlan: () => void;
  onOpenSkipCourt: () => void;
}

const LOCATIONS: { id: LocationMode; label: string; icon: React.ElementType }[] = [
  { id: "gym", label: "Gym", icon: Dumbbell },
  { id: "home", label: "Home/Dorm", icon: Home },
  { id: "walk", label: "Walk", icon: Footprints },
  { id: "sports", label: "Sports", icon: Trophy },
];

const TIMES = [10, 15, 25];
const ENERGIES: { id: EnergyMode; label: string }[] = [
  { id: "fresh", label: "Fresh" },
  { id: "okay", label: "Okay" },
  { id: "tired", label: "Low Energy" },
];

export default function TodayTab({
  heightCm,
  weightKg,
  dayNumber,
  quote,
  quoteLoading,
  onRefreshQuote,
  location,
  minutes,
  energy,
  plan,
  planLoading,
  yesterdaySummary,
  squadTotalPoints,
  squadTarget,
  onEditProfile,
  onAdvanceDay,
  onChangeMode,
  onStartPlan,
  onOpenSkipCourt,
}: TodayTabProps) {
  const squadPct = Math.min(
    100,
    Math.round((squadTotalPoints / squadTarget) * 100)
  );
  const doneSteps = plan ? plan.steps.filter((s) => s.done).length : 0;

  return (
    <div className="space-y-4">
      {/* Body Profile & Day Badge */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-extrabold text-[#0066CC] bg-[#E6F2FF] px-3 py-1 rounded-full border border-[#BFDBFE]">
          Day {dayNumber} • Adaptive
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={planLoading}
            onClick={onAdvanceDay}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0066CC] bg-white hover:bg-[#E6F2FF] px-2.5 py-1 rounded-full border border-[#BFDBFE] transition disabled:opacity-40"
            title="Generate next day's plan based on today's performance"
          >
            <span>Next Day</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#475569] hover:text-[#0066CC] bg-white px-2.5 py-1 rounded-full border border-[#DBEAFE]"
          >
            <span>
              {heightCm}cm • {weightKg}kg
            </span>
            <Edit3 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Yesterday -> Today AI Adaptation Banner */}
      {yesterdaySummary && (
        <div className="repmate-card p-3.5 bg-[#E6F2FF] border border-[#93C5FD] flex items-start gap-2.5">
          <div className="w-7 h-7 shrink-0 rounded-lg bg-[#0066CC] text-white flex items-center justify-center mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-[#0066CC]">
              {yesterdaySummary.stoppedEarly ||
              yesterdaySummary.feedback === "too_hard"
                ? `Adjusted Lighter After Day ${yesterdaySummary.dayNumber}`
                : yesterdaySummary.feedback === "too_easy"
                ? `Stepped Up Gently After Day ${yesterdaySummary.dayNumber}`
                : `Steady Progression From Day ${yesterdaySummary.dayNumber}`}
            </p>
            <p className="text-[#0F172A] mt-0.5">
              Yesterday: {yesterdaySummary.completedSteps}/
              {yesterdaySummary.totalSteps} steps completed
              {yesterdaySummary.stoppedEarly
                ? ` (stopped early: "${yesterdaySummary.stopReason}"). `
                : `. `}
              Today&apos;s plan was tailored to your current capability.
            </p>
          </div>
        </div>
      )}

      {/* Daily Motivational Quote Card */}
      <button
        type="button"
        onClick={onRefreshQuote}
        className="w-full text-left repmate-card p-4 transition hover:border-[#0066CC]/50 group"
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
            <Quote className="w-3.5 h-3.5" />
            Daily Motivation
          </span>
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#475569] group-hover:text-[#0066CC] transition ${
              quoteLoading ? "animate-spin text-[#0066CC]" : ""
            }`}
          />
        </div>
        <p className="text-sm font-bold text-[#0F172A] leading-snug">
          &ldquo;{quote}&rdquo;
        </p>
        <p className="text-[11px] text-[#475569] mt-1">
          Tap for a fresh Groq AI quote
        </p>
      </button>

      {/* 3-Tap Mode Selector */}
      <div className="repmate-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#0F172A]">
            Customize Today&apos;s Step
          </span>
          <span className="text-[11px] text-[#0066CC] flex items-center gap-1 font-bold">
            <Sparkles className="w-3 h-3" /> Live Groq AI
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {LOCATIONS.map(({ id, label, icon: Icon }) => {
            const active = location === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeMode(id, minutes, energy)}
                className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-bold transition ${
                  active
                    ? "bg-[#0066CC] text-white border-[#0066CC] shadow-sm"
                    : "bg-[#F8FBFF] text-[#475569] border-[#DBEAFE] hover:text-[#0066CC]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-full">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex gap-1">
            {TIMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onChangeMode(location, t, energy)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                  minutes === t
                    ? "bg-[#E6F2FF] text-[#0066CC] border-[#0066CC]"
                    : "bg-white text-[#475569] border-[#DBEAFE]"
                }`}
              >
                {t}m
              </button>
            ))}
          </div>

          <div className="flex gap-1">
            {ENERGIES.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => onChangeMode(location, minutes, e.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                  energy === e.id
                    ? "bg-[#E6F2FF] text-[#0066CC] border-[#0066CC]"
                    : "bg-white text-[#475569] border-[#DBEAFE]"
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Action Card */}
      <div className="repmate-card p-5 space-y-4">
        {planLoading || !plan ? (
          <div className="py-8 text-center space-y-2">
            <Sparkles className="w-6 h-6 text-[#0066CC] mx-auto animate-pulse" />
            <p className="text-sm font-bold text-[#0F172A]">
              Groq AI is adapting Day {dayNumber} for {heightCm}cm, {weightKg}
              kg...
            </p>
            <p className="text-xs text-[#475569]">
              Calibrating exercises to your capability.
            </p>
          </div>
        ) : (
          <>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
                Tailored for your body • Day {dayNumber}
              </span>
              <div className="flex items-baseline justify-between gap-2 mt-1">
                <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                  {plan.title}
                </h1>
                <span className="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#E6F2FF] text-[#0066CC] border border-[#BFDBFE]">
                  +{plan.totalPoints} pts
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-1">{plan.subtitle}</p>
              {plan.progressionNote && (
                <p className="text-xs text-[#004C99] bg-[#E6F2FF] border border-[#BFDBFE] rounded-xl p-2.5 mt-2 font-medium">
                  {plan.progressionNote}
                </p>
              )}
            </div>

            <div className="space-y-2 bg-[#F8FBFF] rounded-[14px] p-3 border border-[#DBEAFE]">
              {plan.steps.map((s, idx) => (
                <div key={s.id} className="flex items-center gap-2.5 text-xs">
                  <div className="w-9 h-9 shrink-0 rounded-lg bg-white border border-[#DBEAFE] overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.imageUrl || getExerciseImageUrl(s.name)}
                      alt={s.name}
                      className="w-full h-full object-contain p-0.5"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-bold truncate ${
                        s.done
                          ? "line-through text-[#94A3B8]"
                          : "text-[#0F172A]"
                      }`}
                    >
                      {idx + 1}. {s.name}
                    </p>
                    <p className="text-[11px] text-[#475569]">{s.target}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={onStartPlan}
                className="w-full py-4 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-base tracking-tight transition active:scale-[0.99] animate-medical-pulse"
              >
                {doneSteps === plan.steps.length
                  ? "Completed! Replay or Rate"
                  : doneSteps > 0
                  ? `Continue (${doneSteps}/${plan.steps.length} Done)`
                  : "Start"}
              </button>

              <button
                type="button"
                onClick={onOpenSkipCourt}
                className="w-full py-3.5 rounded-[14px] bg-white border border-[#BFDBFE] text-[#0066CC] font-bold text-sm hover:bg-[#F0F7FF] transition"
              >
                Not today (Convince AI Buddy)
              </button>
            </div>
          </>
        )}
      </div>

      {/* Live Squad Goal Mini-Strip */}
      <div className="repmate-card p-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold text-[#0F172A]">
            Squad Goal: Weekly Target
          </span>
          <span className="font-extrabold text-[#0066CC]">
            {squadTotalPoints} / {squadTarget}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#E6F2FF] overflow-hidden border border-[#BFDBFE]">
          <div
            className="h-full bg-[#0066CC] rounded-full transition-all duration-500"
            style={{ width: `${squadPct}%` }}
          />
        </div>
        <p className="text-[11px] text-[#475569] mt-2">
          {squadPct}% completed • Every walk, stretch, or rep pushes your squad
          forward.
        </p>
      </div>
    </div>
  );
}
