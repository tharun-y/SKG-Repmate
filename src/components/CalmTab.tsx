"use client";

import React, { useEffect, useState } from "react";
import {
  CheckSquare,
  Compass,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Square,
  Wind,
} from "lucide-react";
import { guideMachineLocally } from "@/lib/fallback-ai";
import type { MachineGuideResponse } from "@/lib/types";

const QUICK_MACHINES = [
  "Lat Pulldown Machine",
  "Smith Machine",
  "Cable Machine",
  "Chest Press Machine",
  "Leg Press Machine",
  "Treadmill Incline Walk",
];

type ComfortLevel = "light" | "moderate" | "push";

const COMFORT_TIPS: Record<ComfortLevel, string> = {
  light:
    "Start with the 1st or 2nd lightest plate. Focus 100% on smooth, comfortable movement.",
  moderate:
    "Pick a weight where 10 reps feel steady and controlled, with 2–3 reps left in the tank.",
  push: "Keep slow control on the way down (2 seconds), and stop immediately if any joint feels sharp pain.",
};

export default function CalmTab() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [comfort, setComfort] = useState<ComfortLevel>("light");
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0);
  const [guide, setGuide] = useState<MachineGuideResponse>(() =>
    guideMachineLocally("Lat Pulldown Machine")
  );

  useEffect(() => {
    if (!breathingActive) return;
    const id = setInterval(() => {
      setBreathTick((t) => (t + 1) % 8);
    }, 1000);
    return () => clearInterval(id);
  }, [breathingActive]);

  async function lookupMachine(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setLoading(true);
    setErrorMsg(null);
    setCheckedSteps({});
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "machine_guide", query: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Groq AI is unavailable right now.");
        return;
      }
      setGuide(data as MachineGuideResponse);
    } catch {
      setErrorMsg("Network error reaching Groq AI.");
    } finally {
      setLoading(false);
    }
  }

  function toggleStep(idx: number) {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  return (
    <div className="space-y-4">
      <div className="repmate-card p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-[#0066CC] text-xs font-extrabold uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5" /> Zero Gym-Anxiety Mode
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A]">
          What&apos;s This Machine?
        </h2>
        <p className="text-xs text-[#475569]">
          50% of beginners feel nervous at the gym. Tap any machine or ask our
          AI privately—with clear visual form guides.
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {QUICK_MACHINES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setQuery(m);
                lookupMachine(m);
              }}
              className={`text-[11px] px-2.5 py-1 rounded-full border font-semibold transition ${
                guide.name.toLowerCase().includes(m.split(" ")[0].toLowerCase())
                  ? "bg-[#0066CC] text-white border-[#0066CC]"
                  : "bg-[#F8FBFF] border-[#DBEAFE] text-[#0F172A] hover:border-[#0066CC]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupMachine(query);
          }}
          className="flex gap-2 pt-1"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about any machine or exercise..."
            className="flex-1 rounded-[14px] bg-[#F8FBFF] border border-[#BFDBFE] px-3 py-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0066CC]"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-4 py-2.5 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white text-xs font-extrabold disabled:opacity-40"
          >
            {loading ? "..." : "Ask AI"}
          </button>
        </form>
        {errorMsg && (
          <p className="text-xs font-semibold text-red-600">{errorMsg}</p>
        )}
      </div>

      {/* 4-4 Calm Breathing Pacer for Gym Anxiety */}
      <div className="repmate-card p-4 flex items-center justify-between gap-3 border border-[#BFDBFE]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E6F2FF] text-[#0066CC] flex items-center justify-center">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#0F172A]">
              Gym-Floor Calm Breathing (4-4)
            </p>
            <p className="text-[11px] text-[#475569]">
              {breathingActive
                ? breathTick < 4
                  ? `Inhale slowly... (${4 - breathTick}s)`
                  : `Exhale slowly... (${8 - breathTick}s)`
                : "Nervous before starting? Tap for a 10s reset."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setBreathingActive((b) => !b);
            setBreathTick(0);
          }}
          className="shrink-0 px-3.5 py-2 rounded-full bg-[#0066CC] text-white text-xs font-extrabold"
        >
          {breathingActive ? "Stop" : "Breathe"}
        </button>
      </div>

      {/* Guide Result with Real Exercise Image & Interactive Checklist */}
      <div className="repmate-card p-5 space-y-3.5 border border-[#BFDBFE]">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#0066CC]" />
            {guide.name}
          </h3>
          <span className="text-[10px] text-[#0066CC] bg-[#E6F2FF] px-2.5 py-0.5 rounded-full border border-[#BFDBFE] flex items-center gap-1 font-extrabold">
            <Sparkles className="w-3 h-3" />
            {guide.source === "groq" ? "Groq AI" : "Visual Guide"}
          </span>
        </div>

        {/* Exercise Illustration / Photo */}
        <div className="w-full h-44 rounded-[16px] bg-[#F8FBFF] border border-[#DBEAFE] overflow-hidden flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={guide.imageUrl}
            alt={guide.name}
            className="w-full h-full object-contain p-3"
          />
        </div>

        {/* Interactive Setup Checklist */}
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] mb-2">
            Interactive Setup Checklist (Tap to Check)
          </p>
          <ol className="space-y-2">
            {guide.steps.map((step, i) => {
              const checked = !!checkedSteps[i];
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => toggleStep(i)}
                    className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition ${
                      checked
                        ? "bg-[#E6F2FF] border-[#0066CC] text-[#004C99]"
                        : "bg-[#F8FBFF] border-[#DBEAFE] text-[#0F172A]"
                    }`}
                  >
                    <span className="shrink-0 mt-0.5 text-[#0066CC]">
                      {checked ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </span>
                    <span className={checked ? "line-through font-medium" : ""}>
                      {i + 1}. {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Interactive Comfort Selector */}
        <div className="p-3 rounded-[14px] bg-[#F8FBFF] border border-[#DBEAFE] space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#0066CC] font-extrabold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Beginner Comfort Level
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "light", label: "Lightest Pin" },
                { id: "moderate", label: "Moderate" },
                { id: "push", label: "Steady Push" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setComfort(opt.id)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition ${
                  comfort === opt.id
                    ? "bg-[#0066CC] text-white border-[#0066CC]"
                    : "bg-white text-[#475569] border-[#DBEAFE]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#475569]">{COMFORT_TIPS[comfort]}</p>
          <p className="text-xs text-[#0F172A] font-medium pt-1 border-t border-[#DBEAFE]">
            {guide.beginnerTip}
          </p>
        </div>

        <div className="p-3 rounded-[14px] bg-[#E6F2FF] border border-[#93C5FD]">
          <p className="text-[11px] font-extrabold text-[#0066CC]">
            Crowded gym? Quiet-Corner Alternative:
          </p>
          <p className="text-xs text-[#0F172A] font-medium mt-0.5">
            {guide.cornerAlternative}
          </p>
        </div>
      </div>
    </div>
  );
}
