"use client";

import React, { useRef, useState } from "react";
import {
  Award,
  Camera,
  CheckCircle2,
  Droplets,
  Flame,
  Gift,
  Sparkles,
  Utensils,
  X,
  Zap,
} from "lucide-react";
import type {
  FoodSuggestionResponse,
  HabitItem,
  MealCheckResponse,
} from "@/lib/types";

interface WinsTabProps {
  points: number;
  streakDays: number;
  comboMultiplier: number;
  waterLiters: number;
  dailyCalories: number;
  heightCm: number;
  weightKg: number;
  completedExercises: string[];
  habits: HabitItem[];
  mysteryClaimedToday: boolean;
  unlockedBadges: string[];
  lastMealFeedback: MealCheckResponse | null;
  foodSuggestions: FoodSuggestionResponse | null;
  suggestLoading: boolean;
  activityLog: { id: string; text: string; points: number; time: string }[];
  onSetWaterLiters: (liters: number) => void;
  onToggleHabit: (habitId: string) => void;
  onClaimMysteryDrop: () => void;
  onMealCheck: (mealText: string, imageDataUrl?: string) => Promise<void>;
  onGetFoodSuggestions: () => Promise<void>;
}

const SAMPLE_MEALS = [
  "2 flatbreads, lentil soup, mixed veggies",
  "Oatmeal bowl + 2 boiled eggs",
  "Grilled cottage cheese + rice bowl",
  "2 boiled eggs + whole wheat toast",
];

export default function WinsTab({
  points,
  streakDays,
  comboMultiplier,
  waterLiters,
  dailyCalories,
  heightCm,
  weightKg,
  completedExercises,
  habits,
  mysteryClaimedToday,
  unlockedBadges,
  lastMealFeedback,
  foodSuggestions,
  suggestLoading,
  activityLog,
  onSetWaterLiters,
  onToggleHabit,
  onClaimMysteryDrop,
  onMealCheck,
  onGetFoodSuggestions,
}: WinsTabProps) {
  const [mealText, setMealText] = useState("");
  const [mealImage, setMealImage] = useState<string | undefined>(undefined);
  const [checkingMeal, setCheckingMeal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const doneHabits = habits.filter((h) => h.done).length;
  const mysteryReady = doneHabits >= 2 && !mysteryClaimedToday;
  const waterPct = Math.min(100, Math.round((waterLiters / 5) * 100));

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setMealImage(canvas.toDataURL("image/jpeg", 0.8));
        } else if (typeof reader.result === "string") {
          setMealImage(reader.result);
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleMealSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mealText.trim() && !mealImage) return;
    setCheckingMeal(true);
    try {
      await onMealCheck(mealText.trim(), mealImage);
      setMealText("");
      setMealImage(undefined);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setCheckingMeal(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Momentum & Daily Calories Summary */}
      <div className="repmate-card p-4 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
            Zero-Guilt Momentum
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-[#0066CC]">
              {points}
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              pts • {streakDays}d • {dailyCalories} kcal logged
            </span>
          </div>
        </div>
        <div className="px-3 py-2 rounded-2xl bg-[#E6F2FF] border border-[#BFDBFE] text-center">
          <div className="text-sm font-extrabold text-[#0066CC] flex items-center gap-1 justify-center">
            <Zap className="w-3.5 h-3.5" /> {comboMultiplier}x
          </div>
          <span className="text-[10px] text-[#475569] font-bold">Combo</span>
        </div>
      </div>

      {/* Interactive 5-Liter Hydration Tracker */}
      <div className="repmate-card p-4 space-y-3 border border-[#BFDBFE]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#E6F2FF] flex items-center justify-center">
              <Droplets className="w-4 h-4 text-[#0066CC]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                5L Hydration Goal
              </h3>
              <p className="text-[11px] text-[#475569]">
                Tap each liter bottle as you drink
              </p>
            </div>
          </div>
          <span className="text-sm font-extrabold text-[#0066CC]">
            {waterLiters} / 5 L
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((liter) => {
            const filled = waterLiters >= liter;
            return (
              <button
                key={liter}
                type="button"
                onClick={() => onSetWaterLiters(liter)}
                className={`py-2.5 rounded-xl border text-xs font-extrabold transition active:scale-95 flex flex-col items-center gap-1 ${
                  filled
                    ? "bg-[#0066CC] text-white border-[#0066CC] shadow-sm"
                    : "bg-[#F8FBFF] text-[#475569] border-[#DBEAFE] hover:border-[#0066CC]"
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>{liter}L</span>
              </button>
            );
          })}
        </div>

        <div className="w-full h-2 rounded-full bg-[#E6F2FF] overflow-hidden">
          <div
            className="h-full bg-[#0066CC] transition-all duration-300"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </div>

      {/* Daily Mystery Rep Drop */}
      <div className="repmate-card p-4 border border-[#BFDBFE]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                mysteryReady
                  ? "bg-[#0066CC] text-white animate-medical-pulse"
                  : "bg-[#E6F2FF] text-[#0066CC]"
              }`}
            >
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Daily Mystery Rep Drop
              </h3>
              <p className="text-xs text-[#475569]">
                {mysteryClaimedToday
                  ? "Claimed today! +30 bonus pts & badge unlocked."
                  : mysteryReady
                  ? "Unlocked! Tap to crack open your bonus."
                  : `Complete ${2 - doneHabits} more habit${
                      2 - doneHabits === 1 ? "" : "s"
                    } today to unlock`}
              </p>
            </div>
          </div>

          {mysteryReady && (
            <button
              type="button"
              onClick={onClaimMysteryDrop}
              className="shrink-0 px-3.5 py-2 rounded-full bg-[#0066CC] text-white text-xs font-extrabold"
            >
              Open
            </button>
          )}
        </div>
      </div>

      {/* Good Habit Stack */}
      <div className="repmate-card p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            Good Habit Stack
          </h3>
          <span className="text-[11px] font-bold text-[#0066CC]">
            {doneHabits}/{habits.length} today
          </span>
        </div>

        <div className="space-y-2">
          {habits.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => onToggleHabit(h.id)}
              className={`w-full flex items-center justify-between p-3 rounded-[14px] border text-left transition ${
                h.done
                  ? "bg-[#E6F2FF] border-[#0066CC]"
                  : "bg-[#F8FBFF] border-[#DBEAFE] hover:border-[#0066CC]/50"
              }`}
            >
              <div>
                <p
                  className={`text-sm font-bold ${
                    h.done ? "text-[#0066CC]" : "text-[#0F172A]"
                  }`}
                >
                  {h.label}
                </p>
                <p className="text-[11px] text-[#475569]">{h.sublabel}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#0066CC]">
                  +{h.points}
                </span>
                <CheckCircle2
                  className={`w-5 h-5 ${
                    h.done ? "text-[#0066CC]" : "text-[#CBD5E1]"
                  }`}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* AI Photo & Text Calorie Calculator */}
      <div className="repmate-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#0066CC]" />
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              AI Calorie &amp; Meal Calculator
            </h3>
          </div>
          <span className="text-[10px] font-bold text-[#0066CC] flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Photo or Text
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_MEALS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setMealText(sample)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-[#F8FBFF] border border-[#DBEAFE] text-[#475569] hover:text-[#0066CC] hover:border-[#0066CC]"
            >
              {sample}
            </button>
          ))}
        </div>

        {mealImage && (
          <div className="relative w-full h-36 rounded-[14px] overflow-hidden border border-[#BFDBFE] bg-[#F8FBFF]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mealImage}
              alt="Uploaded meal"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setMealImage(undefined);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-[#0F172A] flex items-center justify-center shadow"
              aria-label="Remove photo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <form onSubmit={handleMealSubmit} className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2.5 rounded-[14px] bg-[#E6F2FF] border border-[#BFDBFE] text-[#0066CC] flex items-center justify-center hover:bg-[#DBEAFE] transition"
            title="Upload food photo"
            aria-label="Upload food photo"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={mealText}
            onChange={(e) => setMealText(e.target.value)}
            placeholder="Write any food or upload a photo..."
            className="flex-1 rounded-[14px] bg-[#F8FBFF] border border-[#BFDBFE] px-3 py-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0066CC]"
          />
          <button
            type="submit"
            disabled={checkingMeal || (!mealText.trim() && !mealImage)}
            className="px-4 py-2.5 rounded-[14px] bg-[#0066CC] text-white text-xs font-extrabold disabled:opacity-40"
          >
            {checkingMeal ? "..." : "Calculate"}
          </button>
        </form>

        {lastMealFeedback && (
          <div className="p-3.5 rounded-[14px] bg-[#E6F2FF] border border-[#93C5FD] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[#0066CC]" />
                <span className="text-base font-extrabold text-[#0066CC]">
                  ~{lastMealFeedback.calories} kcal
                </span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#0066CC] border border-[#BFDBFE]">
                Protein: {lastMealFeedback.proteinLevel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="bg-white rounded-xl py-1.5 border border-[#DBEAFE]">
                <div className="text-xs font-extrabold text-[#0066CC]">
                  {lastMealFeedback.proteinGrams}g
                </div>
                <div className="text-[10px] text-[#475569] font-semibold">
                  Protein
                </div>
              </div>
              <div className="bg-white rounded-xl py-1.5 border border-[#DBEAFE]">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  {lastMealFeedback.carbsGrams}g
                </div>
                <div className="text-[10px] text-[#475569] font-semibold">
                  Carbs
                </div>
              </div>
              <div className="bg-white rounded-xl py-1.5 border border-[#DBEAFE]">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  {lastMealFeedback.fatsGrams}g
                </div>
                <div className="text-[10px] text-[#475569] font-semibold">
                  Fats
                </div>
              </div>
            </div>

            {lastMealFeedback.detectedItems?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {lastMealFeedback.detectedItems.map((item) => (
                  <span
                    key={item}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white text-[#475569] border border-[#DBEAFE] font-semibold"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-[#0F172A]">{lastMealFeedback.summary}</p>
            <p className="text-xs text-[#004C99] font-semibold">
              Tip: {lastMealFeedback.simpleUpgrade}
            </p>
            <p className="text-[10px] text-[#475569]">
              Note: AI calorie &amp; macro values are approximate estimates.
            </p>
          </div>
        )}
      </div>

      {/* AI Smart Food Suggestions (Based on Height, Weight, Calories & Exercises) */}
      <div className="repmate-card p-4 space-y-3 border border-[#BFDBFE]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#0066CC]" />
              What Should You Eat Next?
            </h3>
            <p className="text-[11px] text-[#475569]">
              Tailored to {heightCm}cm, {weightKg}kg, {dailyCalories} kcal
              logged &amp; {completedExercises.length} exercise
              {completedExercises.length === 1 ? "" : "s"} done
            </p>
          </div>
          <button
            type="button"
            disabled={suggestLoading}
            onClick={onGetFoodSuggestions}
            className="shrink-0 px-3.5 py-2 rounded-full bg-[#0066CC] hover:bg-[#004C99] text-white text-xs font-extrabold disabled:opacity-40"
          >
            {suggestLoading ? "Thinking..." : "Suggest Food"}
          </button>
        </div>

        {foodSuggestions && (
          <div className="space-y-2.5 pt-1">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="bg-[#F8FBFF] rounded-xl py-2 border border-[#DBEAFE]">
                <div className="text-xs font-extrabold text-[#0F172A]">
                  {foodSuggestions.dailyTargetKcal}
                </div>
                <div className="text-[10px] text-[#475569] font-semibold">
                  Target kcal
                </div>
              </div>
              <div className="bg-[#F8FBFF] rounded-xl py-2 border border-[#DBEAFE]">
                <div className="text-xs font-extrabold text-[#0066CC]">
                  {dailyCalories}
                </div>
                <div className="text-[10px] text-[#475569] font-semibold">
                  Logged kcal
                </div>
              </div>
              <div className="bg-[#E6F2FF] rounded-xl py-2 border border-[#93C5FD]">
                <div className="text-xs font-extrabold text-[#0066CC]">
                  {foodSuggestions.remainingKcal}
                </div>
                <div className="text-[10px] text-[#004C99] font-semibold">
                  Remaining
                </div>
              </div>
            </div>

            <p className="text-xs text-[#004C99] bg-[#E6F2FF] border border-[#BFDBFE] rounded-xl p-2.5 font-medium">
              {foodSuggestions.coachingNote}
            </p>

            <div className="space-y-2">
              {foodSuggestions.suggestions.map((item) => (
                <div
                  key={item.name}
                  className="p-3 rounded-[14px] bg-[#F8FBFF] border border-[#DBEAFE] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0F172A]">
                      {item.name} •{" "}
                      <span className="text-[#0066CC]">
                        ~{item.calories} kcal ({item.proteinGrams}g protein)
                      </span>
                    </p>
                    <p className="text-[11px] text-[#475569] mt-0.5">
                      {item.portion} — {item.whyItFits}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMealCheck(`${item.name} (${item.portion})`)}
                    className="shrink-0 px-2.5 py-1.5 rounded-full bg-white border border-[#BFDBFE] text-[11px] font-bold text-[#0066CC] hover:bg-[#E6F2FF]"
                  >
                    + Log
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Unlocked Badges */}
      <div className="repmate-card p-4">
        <div className="flex items-center gap-2 mb-2.5">
          <Award className="w-4 h-4 text-[#0066CC]" />
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            Collectible Proof Badges
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {unlockedBadges.map((b) => (
            <span
              key={b}
              className="px-3 py-1 rounded-full bg-[#E6F2FF] border border-[#BFDBFE] text-xs font-bold text-[#0066CC]"
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      {/* Live Activity Log */}
      {activityLog.length > 0 && (
        <div className="repmate-card p-4 space-y-2">
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            Recent Activity Log
          </h3>
          <div className="space-y-1.5">
            {activityLog.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs py-1.5 border-b border-[#EFF6FF] last:border-b-0"
              >
                <div>
                  <p className="font-semibold text-[#0F172A]">{item.text}</p>
                  <p className="text-[10px] text-[#475569]">{item.time}</p>
                </div>
                <span className="font-extrabold text-[#0066CC]">
                  +{item.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
