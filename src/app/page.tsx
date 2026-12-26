"use client";

import React, { useEffect, useState } from "react";
import PhoneShell from "@/components/PhoneShell";
import OnboardingCard from "@/components/OnboardingCard";
import TodayTab from "@/components/TodayTab";
import WinsTab from "@/components/WinsTab";
import SquadTab from "@/components/SquadTab";
import CalmTab from "@/components/CalmTab";
import SkipCourtModal from "@/components/SkipCourtModal";
import WorkoutPlayerModal from "@/components/WorkoutPlayerModal";
import { INITIAL_STATE } from "@/lib/fallback-ai";
import { playLevelUp, playRepPop } from "@/lib/sound";
import type {
  BeginnerLevel,
  DailyPlan,
  DifficultyFeedback,
  EnergyMode,
  FoodSuggestionResponse,
  LocationMode,
  MealCheckResponse,
  RepMateState,
  TabId,
  WorkoutHistoryEntry,
} from "@/lib/types";

const STORAGE_KEY = "repmate_state_v4";

export default function HomePage() {
  const [state, setState] = useState<RepMateState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const [planLoading, setPlanLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [foodSuggestions, setFoodSuggestions] =
    useState<FoodSuggestionResponse | null>(null);
  const [skipOpen, setSkipOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [floatingDelta, setFloatingDelta] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<RepMateState>;
          setState((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function awardPoints(rawPoints: number, label: string, levelUp = false) {
    const earned = Math.round(rawPoints * state.comboMultiplier);
    if (levelUp) {
      playLevelUp(state.soundEnabled);
    } else {
      playRepPop(state.soundEnabled);
    }
    setFloatingDelta({ id: Date.now(), text: `+${earned}` });
    setTimeout(() => setFloatingDelta(null), 950);

    setState((prev) => ({
      ...prev,
      points: prev.points + earned,
      squadMembers: prev.squadMembers.map((m) =>
        m.id === "you"
          ? { ...m, points: m.points + earned, status: `Just did: ${label}` }
          : m
      ),
      activityLog: [
        {
          id: String(Date.now()),
          text: label,
          points: earned,
          time: "Just now",
        },
        ...prev.activityLog.slice(0, 9),
      ],
    }));
  }

  async function requestAIPlan(params: {
    heightCm: number;
    weightKg: number;
    beginnerLevel: BeginnerLevel;
    dayNumber: number;
    location: LocationMode;
    minutes: number;
    energy: EnergyMode;
    yesterdaySummary: WorkoutHistoryEntry | null;
  }) {
    setPlanLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_plan", ...params }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not reach Groq AI for plan.");
        return false;
      }
      setState((prev) => ({ ...prev, plan: data as DailyPlan }));
      return true;
    } catch {
      showToast("Network error while calling Groq AI.");
      return false;
    } finally {
      setPlanLoading(false);
    }
  }

  async function handleSubmitProfile(profile: {
    heightCm: number;
    weightKg: number;
    beginnerLevel: BeginnerLevel;
    location: LocationMode;
  }) {
    setState((prev) => ({
      ...prev,
      ...profile,
      profileCompleted: true,
    }));
    const ok = await requestAIPlan({
      ...profile,
      dayNumber: state.dayNumber,
      minutes: state.minutes,
      energy: state.energy,
      yesterdaySummary: state.yesterdaySummary,
    });
    if (ok) {
      playLevelUp(state.soundEnabled);
      showToast("Personalized Groq AI plan ready!");
    }
  }

  async function handleRefreshQuote() {
    setQuoteLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "daily_quote",
          streak: state.streakDays,
          dayNumber: state.dayNumber,
          context: state.location,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Groq AI quote unavailable.");
        return;
      }
      if (data.quote) {
        setState((prev) => ({ ...prev, quote: data.quote }));
      }
    } catch {
      showToast("Network error reaching Groq AI.");
    } finally {
      setQuoteLoading(false);
    }
  }

  async function handleChangeMode(
    loc: LocationMode,
    mins: number,
    en: EnergyMode
  ) {
    setState((prev) => ({
      ...prev,
      location: loc,
      minutes: mins,
      energy: en,
    }));
    await requestAIPlan({
      heightCm: state.heightCm,
      weightKg: state.weightKg,
      beginnerLevel: state.beginnerLevel,
      dayNumber: state.dayNumber,
      location: loc,
      minutes: mins,
      energy: en,
      yesterdaySummary: state.yesterdaySummary,
    });
  }

  function handleStepComplete(stepId: string, pts: number, label: string) {
    setState((prev) => ({
      ...prev,
      plan: prev.plan
        ? {
            ...prev.plan,
            steps: prev.plan.steps.map((s) =>
              s.id === stepId ? { ...s, done: true } : s
            ),
          }
        : null,
    }));
    awardPoints(pts, label, false);
  }

  async function handleFinishSession(
    feedback: DifficultyFeedback,
    durationSec: number,
    stopReason?: string
  ) {
    const plan = state.plan;
    const completedSteps = plan ? plan.steps.filter((s) => s.done).length : 0;
    const totalSteps = plan ? plan.steps.length : 3;
    const stoppedEarly = feedback === "stopped_early";

    const entry: WorkoutHistoryEntry = {
      dayNumber: state.dayNumber,
      planTitle: plan?.title || "Daily Session",
      completedSteps,
      totalSteps,
      stoppedEarly,
      stopReason,
      feedback,
      durationSec,
    };

    if (!stoppedEarly) {
      playLevelUp(state.soundEnabled);
    } else {
      playRepPop(state.soundEnabled);
    }

    const nextDay = state.dayNumber + 1;
    setState((prev) => ({
      ...prev,
      dayNumber: nextDay,
      streakDays: stoppedEarly ? prev.streakDays : prev.streakDays + 1,
      yesterdaySummary: entry,
      workoutHistory: [entry, ...prev.workoutHistory.slice(0, 9)],
      comboMultiplier: stoppedEarly
        ? prev.comboMultiplier
        : Math.min(2.0, Number((prev.comboMultiplier + 0.25).toFixed(2))),
      activityLog: [
        {
          id: String(Date.now()),
          text: stoppedEarly
            ? `Stopped early (${completedSteps}/${totalSteps}): ${stopReason}`
            : `Completed Day ${state.dayNumber} (${feedback.replace("_", " ")})`,
          points: 0,
          time: "Just now",
        },
        ...prev.activityLog.slice(0, 9),
      ],
    }));

    showToast(
      stoppedEarly
        ? "Saved partial progress! Adjusting tomorrow's plan lighter..."
        : "Great job! Adapting tomorrow's plan to your feedback..."
    );

    await requestAIPlan({
      heightCm: state.heightCm,
      weightKg: state.weightKg,
      beginnerLevel: state.beginnerLevel,
      dayNumber: nextDay,
      location: state.location,
      minutes: state.minutes,
      energy: stoppedEarly ? "tired" : state.energy,
      yesterdaySummary: entry,
    });
  }

  async function handleAdvanceDay() {
    const plan = state.plan;
    const completedSteps = plan ? plan.steps.filter((s) => s.done).length : 0;
    const totalSteps = plan ? plan.steps.length : 3;

    const entry: WorkoutHistoryEntry =
      state.yesterdaySummary && completedSteps === 0
        ? state.yesterdaySummary
        : {
            dayNumber: state.dayNumber,
            planTitle: plan?.title || "Daily Session",
            completedSteps,
            totalSteps,
            stoppedEarly: completedSteps > 0 && completedSteps < totalSteps,
            stopReason:
              completedSteps > 0 && completedSteps < totalSteps
                ? "Finished partial session"
                : undefined,
            feedback:
              completedSteps === totalSteps ? "just_right" : "stopped_early",
            durationSec: 0,
          };

    const nextDay = state.dayNumber + 1;
    setState((prev) => ({
      ...prev,
      dayNumber: nextDay,
      yesterdaySummary: entry,
      waterLiters: 0,
      dailyCalories: 0,
      mysteryClaimedToday: false,
      habits: prev.habits.map((h) => ({ ...h, done: false })),
    }));

    showToast(`Moved to Day ${nextDay} — adapting from yesterday...`);
    await requestAIPlan({
      heightCm: state.heightCm,
      weightKg: state.weightKg,
      beginnerLevel: state.beginnerLevel,
      dayNumber: nextDay,
      location: state.location,
      minutes: state.minutes,
      energy: state.energy,
      yesterdaySummary: entry,
    });
  }

  function handleSetWaterLiters(liters: number) {
    const wasFive = state.waterLiters >= 5;
    const isNowFive = liters >= 5;
    setState((prev) => ({
      ...prev,
      waterLiters: liters,
      habits: prev.habits.map((h) =>
        h.id === "water" ? { ...h, done: isNowFive } : h
      ),
    }));
    if (!wasFive && isNowFive) {
      awardPoints(20, "5L Daily Water Goal", true);
      showToast("5L Hydration Goal Complete! +20 pts");
    } else {
      playRepPop(state.soundEnabled);
      showToast(`Hydration updated: ${liters}L / 5L`);
    }
  }

  function handleToggleHabit(habitId: string) {
    const target = state.habits.find((h) => h.id === habitId);
    if (!target || target.done) return;

    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId ? { ...h, done: true } : h
      ),
    }));
    awardPoints(target.points, target.label, false);
  }

  function handleClaimMysteryDrop() {
    if (state.mysteryClaimedToday) return;
    const newBadge = "AI Consistency Champ";
    setState((prev) => ({
      ...prev,
      mysteryClaimedToday: true,
      unlockedBadges: prev.unlockedBadges.includes(newBadge)
        ? prev.unlockedBadges
        : [...prev.unlockedBadges, newBadge],
    }));
    awardPoints(30, "Daily Mystery Rep Drop", true);
    showToast("Mystery Drop Opened! +30 Squad Pts & New Badge");
  }

  async function handleMealCheck(mealText: string, imageDataUrl?: string) {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "meal_check", mealText, imageDataUrl }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Groq AI meal analysis failed.");
      return;
    }
    const feedback = data as MealCheckResponse;
    setState((prev) => ({
      ...prev,
      dailyCalories: prev.dailyCalories + (feedback.calories || 0),
      lastMealFeedback: feedback,
      habits: prev.habits.map((h) =>
        h.id === "meal" ? { ...h, done: true } : h
      ),
    }));
    awardPoints(
      feedback.points || 15,
      `Calorie Check (~${feedback.calories} kcal)`,
      false
    );
  }

  async function handleGetFoodSuggestions() {
    setSuggestLoading(true);
    try {
      const completedExercises = state.plan
        ? state.plan.steps.filter((s) => s.done).map((s) => s.name)
        : [];
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "meal_suggest",
          heightCm: state.heightCm,
          weightKg: state.weightKg,
          dailyCalories: state.dailyCalories,
          completedExercises,
          location: state.location,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not get AI food suggestions.");
        return;
      }
      setFoodSuggestions(data as FoodSuggestionResponse);
    } catch {
      showToast("Network error reaching Groq AI.");
    } finally {
      setSuggestLoading(false);
    }
  }

  function handleApproveRestPass(reason: string, tagInFriend: boolean) {
    playRepPop(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      restPassesUsed: prev.restPassesUsed + 1,
      skipHistory: [...prev.skipHistory, reason],
      squadMembers: prev.squadMembers.map((m) => {
        if (m.id === "you") {
          return { ...m, status: "Rest Pass Approved (Guilt-Free)" };
        }
        if (tagInFriend && m.id === "aarav") {
          return {
            ...m,
            points: m.points + 15,
            status: "Covered 15 reps for You!",
          };
        }
        return m;
      }),
    }));
    showToast(
      tagInFriend
        ? "Rest Pass saved & Aarav tagged in (+15 Squad)!"
        : "Rest Pass approved. Zero guilt—see you tomorrow!"
    );
  }

  function handleAcceptMicroDeal(repsLabel: string, pts: number) {
    const badge = "AI Deal Negotiator";
    setState((prev) => ({
      ...prev,
      unlockedBadges: prev.unlockedBadges.includes(badge)
        ? prev.unlockedBadges
        : [...prev.unlockedBadges, badge],
    }));
    awardPoints(pts, `2-Min Deal: ${repsLabel}`, true);
    showToast("You beat the AI Deal! Momentum kept alive.");
  }

  function handleSendNudge(memberId: string, nudgeText: string) {
    playRepPop(state.soundEnabled);
    const member = state.squadMembers.find((m) => m.id === memberId);
    setState((prev) => ({
      ...prev,
      squadMembers: prev.squadMembers.map((m) =>
        m.id === memberId
          ? { ...m, points: m.points + 5, status: `Replied: "On it! 💪"` }
          : m
      ),
    }));
    showToast(`Sent "${nudgeText}" to ${member?.name || "friend"}! (+5 Squad)`);
  }

  function handleCoverFriend(memberId: string) {
    setState((prev) => ({
      ...prev,
      squadMembers: prev.squadMembers.map((m) =>
        m.id === memberId
          ? { ...m, coveredToday: true, status: "Covered by You today!" }
          : m
      ),
    }));
    awardPoints(15, "Covered a Squad Friend", true);
    showToast("Covered Kabir's reps! +15 Squad Karma");
  }

  function handleAddFriend(name: string) {
    playRepPop(state.soundEnabled);
    const initials = name.slice(0, 2).toUpperCase();
    setState((prev) => ({
      ...prev,
      squadMembers: [
        ...prev.squadMembers,
        {
          id: `friend-${Date.now()}`,
          name,
          city: "Joined Today",
          avatar: initials,
          points: 50,
          status: "Just joined your squad!",
        },
      ],
    }));
    showToast(`${name} joined your squad!`);
  }

  function handleSquadSprint() {
    awardPoints(25, "Co-Op 10-Rep Squad Sprint", true);
    showToast("Squad Sprint Complete! +25 Bonus Pts");
  }

  const squadTotalPoints = state.squadMembers.reduce(
    (sum, m) => sum + m.points,
    0
  );

  return (
    <PhoneShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      points={state.points}
      streakDays={state.streakDays}
      comboMultiplier={state.comboMultiplier}
      soundEnabled={state.soundEnabled}
      onToggleSound={() =>
        setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
      }
      floatingDelta={floatingDelta}
    >
      {toast && (
        <div className="mb-3 px-3.5 py-2.5 rounded-[14px] bg-[#0066CC] text-white text-xs font-extrabold text-center shadow-lg">
          {toast}
        </div>
      )}

      {activeTab === "today" && !state.profileCompleted && (
        <OnboardingCard
          initialHeight={state.heightCm}
          initialWeight={state.weightKg}
          initialLevel={state.beginnerLevel}
          initialLocation={state.location}
          loading={planLoading}
          onSubmitProfile={handleSubmitProfile}
        />
      )}

      {activeTab === "today" && state.profileCompleted && (
        <TodayTab
          heightCm={state.heightCm}
          weightKg={state.weightKg}
          dayNumber={state.dayNumber}
          quote={state.quote}
          quoteLoading={quoteLoading}
          onRefreshQuote={handleRefreshQuote}
          location={state.location}
          minutes={state.minutes}
          energy={state.energy}
          plan={state.plan}
          planLoading={planLoading}
          yesterdaySummary={state.yesterdaySummary}
          squadTotalPoints={squadTotalPoints}
          squadTarget={state.squadBossTarget}
          onEditProfile={() =>
            setState((prev) => ({ ...prev, profileCompleted: false }))
          }
          onAdvanceDay={handleAdvanceDay}
          onChangeMode={handleChangeMode}
          onStartPlan={() => setPlayerOpen(true)}
          onOpenSkipCourt={() => setSkipOpen(true)}
        />
      )}

      {activeTab === "wins" && (
        <WinsTab
          points={state.points}
          streakDays={state.streakDays}
          comboMultiplier={state.comboMultiplier}
          waterLiters={state.waterLiters}
          dailyCalories={state.dailyCalories}
          heightCm={state.heightCm}
          weightKg={state.weightKg}
          completedExercises={
            state.plan
              ? state.plan.steps.filter((s) => s.done).map((s) => s.name)
              : []
          }
          habits={state.habits}
          mysteryClaimedToday={state.mysteryClaimedToday}
          unlockedBadges={state.unlockedBadges}
          lastMealFeedback={state.lastMealFeedback}
          foodSuggestions={foodSuggestions}
          suggestLoading={suggestLoading}
          activityLog={state.activityLog}
          onSetWaterLiters={handleSetWaterLiters}
          onToggleHabit={handleToggleHabit}
          onClaimMysteryDrop={handleClaimMysteryDrop}
          onMealCheck={handleMealCheck}
          onGetFoodSuggestions={handleGetFoodSuggestions}
        />
      )}

      {activeTab === "squad" && (
        <SquadTab
          members={state.squadMembers}
          bossTarget={state.squadBossTarget}
          onSendNudge={handleSendNudge}
          onCoverFriend={handleCoverFriend}
          onAddFriend={handleAddFriend}
          onSquadSprint={handleSquadSprint}
        />
      )}

      {activeTab === "calm" && <CalmTab />}

      <SkipCourtModal
        open={skipOpen}
        onClose={() => setSkipOpen(false)}
        heightCm={state.heightCm}
        weightKg={state.weightKg}
        skipHistory={state.skipHistory}
        onApproveRestPass={handleApproveRestPass}
        onAcceptMicroDeal={handleAcceptMicroDeal}
      />

      {state.plan && (
        <WorkoutPlayerModal
          open={playerOpen}
          plan={state.plan}
          quote={state.quote}
          soundEnabled={state.soundEnabled}
          onClose={() => setPlayerOpen(false)}
          onStepComplete={handleStepComplete}
          onFinishSession={handleFinishSession}
        />
      )}
    </PhoneShell>
  );
}
