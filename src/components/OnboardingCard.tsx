"use client";

import React, { useState } from "react";
import { Dumbbell, Footprints, Home, Ruler, Scale, Sparkles, Trophy } from "lucide-react";
import type { BeginnerLevel, LocationMode } from "@/lib/types";

interface OnboardingCardProps {
  initialHeight: number;
  initialWeight: number;
  initialLevel: BeginnerLevel;
  initialLocation: LocationMode;
  loading: boolean;
  onSubmitProfile: (data: {
    heightCm: number;
    weightKg: number;
    beginnerLevel: BeginnerLevel;
    location: LocationMode;
  }) => void;
}

const LEVELS: { id: BeginnerLevel; title: string; desc: string }[] = [
  {
    id: "brand_new",
    title: "Brand New",
    desc: "First time working out or nervous at the gym",
  },
  {
    id: "returning",
    title: "Returning",
    desc: "Tried before, stopped, restarting gently",
  },
  {
    id: "lightly_active",
    title: "Lightly Active",
    desc: "Walk occasionally, ready for a steady routine",
  },
];

const LOCATIONS: { id: LocationMode; label: string; icon: React.ElementType }[] = [
  { id: "gym", label: "Gym", icon: Dumbbell },
  { id: "home", label: "Home/Dorm", icon: Home },
  { id: "walk", label: "Walk", icon: Footprints },
  { id: "sports", label: "Sports", icon: Trophy },
];

export default function OnboardingCard({
  initialHeight,
  initialWeight,
  initialLevel,
  initialLocation,
  loading,
  onSubmitProfile,
}: OnboardingCardProps) {
  const [heightCm, setHeightCm] = useState(initialHeight);
  const [weightKg, setWeightKg] = useState(initialWeight);
  const [beginnerLevel, setBeginnerLevel] =
    useState<BeginnerLevel>(initialLevel);
  const [location, setLocation] = useState<LocationMode>(initialLocation);

  return (
    <div className="space-y-4">
      <div className="repmate-card p-5 space-y-4 border border-[#BFDBFE]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
            <Sparkles className="w-3.5 h-3.5" /> Personalized by Real AI
          </span>
          <h1 className="text-xl font-extrabold text-[#0F172A] mt-1">
            Start Easy. Build Day by Day.
          </h1>
          <p className="text-xs text-[#475569] mt-1">
            Rome wasn&apos;t built in a day. Share your height and weight so
            our AI tailors safe, joint-friendly exercises just for you.
          </p>
        </div>

        {/* Height & Weight */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-[14px] bg-[#F8FBFF] border border-[#DBEAFE] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#475569] flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-[#0066CC]" /> Height
              </span>
              <span className="font-extrabold text-[#0066CC]">
                {heightCm} cm
              </span>
            </div>
            <input
              type="range"
              min={130}
              max={210}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full accent-[#0066CC]"
            />
          </div>

          <div className="p-3 rounded-[14px] bg-[#F8FBFF] border border-[#DBEAFE] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#475569] flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-[#0066CC]" /> Weight
              </span>
              <span className="font-extrabold text-[#0066CC]">
                {weightKg} kg
              </span>
            </div>
            <input
              type="range"
              min={35}
              max={160}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-[#0066CC]"
            />
          </div>
        </div>

        {/* Beginner Type */}
        <div className="space-y-2">
          <label className="text-xs font-extrabold text-[#0F172A]">
            Which type of beginner are you?
          </label>
          <div className="space-y-1.5">
            {LEVELS.map((lvl) => {
              const active = beginnerLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setBeginnerLevel(lvl.id)}
                  className={`w-full text-left p-3 rounded-[14px] border transition ${
                    active
                      ? "bg-[#E6F2FF] border-[#0066CC]"
                      : "bg-[#F8FBFF] border-[#DBEAFE] hover:border-[#0066CC]/50"
                  }`}
                >
                  <p
                    className={`text-xs font-extrabold ${
                      active ? "text-[#0066CC]" : "text-[#0F172A]"
                    }`}
                  >
                    {lvl.title}
                  </p>
                  <p className="text-[11px] text-[#475569]">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Starting Place */}
        <div className="space-y-2">
          <label className="text-xs font-extrabold text-[#0F172A]">
            Where would you like to start?
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {LOCATIONS.map(({ id, label, icon: Icon }) => {
              const active = location === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLocation(id)}
                  className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-bold transition ${
                    active
                      ? "bg-[#0066CC] text-white border-[#0066CC]"
                      : "bg-[#F8FBFF] text-[#475569] border-[#DBEAFE]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate max-w-full">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            onSubmitProfile({ heightCm, weightKg, beginnerLevel, location })
          }
          className="w-full py-4 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-sm tracking-tight transition active:scale-[0.99] animate-medical-pulse disabled:opacity-50"
        >
          {loading
            ? "Groq AI is building your Day 1 plan..."
            : "Build My Personal AI Plan"}
        </button>
      </div>
    </div>
  );
}
