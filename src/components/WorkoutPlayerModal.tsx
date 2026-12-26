"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Timer,
  X,
  Zap,
} from "lucide-react";
import { getExerciseImageUrl } from "@/lib/fallback-ai";
import { playExerciseAlarm } from "@/lib/sound";
import type { DailyPlan, DifficultyFeedback } from "@/lib/types";

interface WorkoutPlayerModalProps {
  open: boolean;
  plan: DailyPlan;
  quote: string;
  soundEnabled: boolean;
  onClose: () => void;
  onStepComplete: (stepId: string, points: number, label: string) => void;
  onFinishSession: (
    feedback: DifficultyFeedback,
    durationSec: number,
    stopReason?: string
  ) => void;
}

const STOP_REASONS = [
  "Too tired right now",
  "Exercises felt too hard",
  "Ran out of time",
  "Mild joint or muscle discomfort",
];

function parseStepDurationSeconds(target: string): number {
  const minMatch = target.match(/(\d+)\s*min/i);
  if (minMatch) return Math.min(600, Math.max(30, Number(minMatch[1]) * 60));
  const secMatch = target.match(/(\d+)\s*sec/i);
  if (secMatch) return Math.max(15, Number(secMatch[1]));
  return 45;
}

function formatClock(totalSec: number): string {
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function isRepBasedStep(name: string, target: string): boolean {
  const t = target.toLowerCase();
  const n = name.toLowerCase();
  if (t.includes("rep") || t.includes("set")) return true;
  if (
    t.includes("min") ||
    t.includes("sec") ||
    n.includes("walk") ||
    n.includes("jog") ||
    n.includes("run") ||
    n.includes("stride") ||
    n.includes("plank") ||
    n.includes("hold") ||
    n.includes("stretch") ||
    n.includes("mobility") ||
    n.includes("warm-up") ||
    n.includes("cool-down")
  ) {
    return false;
  }
  return true;
}

export default function WorkoutPlayerModal({
  open,
  plan,
  quote,
  soundEnabled,
  onClose,
  onStepComplete,
  onFinishSession,
}: WorkoutPlayerModalProps) {
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [restSeconds, setRestSeconds] = useState(0);
  const [activeTimerStepId, setActiveTimerStepId] = useState<string | null>(
    null
  );
  const [exercisePaused, setExercisePaused] = useState(false);
  const [stepSecondsLeft, setStepSecondsLeft] = useState(0);
  const [stepTimerTotal, setStepTimerTotal] = useState(45);
  const [alarmStepName, setAlarmStepName] = useState<string | null>(null);
  const [repCounts, setRepCounts] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [showStopPrompt, setShowStopPrompt] = useState(false);
  const [selectedStopReason, setSelectedStopReason] = useState(STOP_REASONS[0]);
  const [rating, setRating] = useState<DifficultyFeedback>("just_right");

  // Main session & rest timer
  useEffect(() => {
    if (!open || paused) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
      setRestSeconds((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [open, paused]);

  // Dedicated per-exercise countdown timer
  useEffect(() => {
    if (!open || paused || exercisePaused || !activeTimerStepId) return;
    const id = setInterval(() => {
      setStepSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [open, paused, exercisePaused, activeTimerStepId]);

  // Trigger alarm cleanly when countdown reaches 0
  useEffect(() => {
    if (!activeTimerStepId || stepSecondsLeft > 0) return;
    const finishedStep = plan.steps.find((st) => st.id === activeTimerStepId);
    playExerciseAlarm(soundEnabled);
    queueMicrotask(() => {
      setAlarmStepName(finishedStep?.name || "Exercise");
      setActiveTimerStepId(null);
    });
  }, [activeTimerStepId, stepSecondsLeft, plan.steps, soundEnabled]);

  if (!open) return null;

  const completedCount = plan.steps.filter((s) => s.done).length;
  const allDone = completedCount === plan.steps.length;

  function startExerciseTimer(stepId: string, target: string) {
    const duration = parseStepDurationSeconds(target);
    setAlarmStepName(null);
    setPaused(false);
    if (activeTimerStepId === stepId) {
      setExercisePaused((p) => !p);
    } else {
      setExercisePaused(false);
      setStepTimerTotal(duration);
      setStepSecondsLeft(duration);
      setActiveTimerStepId(stepId);
    }
  }

  function resetExerciseTimer(target: string) {
    const duration = parseStepDurationSeconds(target);
    setExercisePaused(false);
    setStepTimerTotal(duration);
    setStepSecondsLeft(duration);
  }

  function incrementRep(stepId: string) {
    setRepCounts((prev) => ({
      ...prev,
      [stepId]: (prev[stepId] || 0) + 1,
    }));
  }

  async function handleShareFlex() {
    const shareText = `RepMate Proof Card\n${plan.title} — Completed!\n+${plan.totalPoints} Squad Reps\n"${quote}"`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm p-3">
      <div className="w-full max-w-[400px] repmate-card p-5 border border-[#BFDBFE] shadow-2xl max-h-[88dvh] overflow-y-auto no-scrollbar">
        {/* Header Timer + Rest Timer */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0066CC] bg-[#E6F2FF] px-3 py-1.5 rounded-full border border-[#BFDBFE]">
              <Timer className="w-3.5 h-3.5" />
              <span>{formatClock(seconds)}</span>
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="w-8 h-8 rounded-full bg-[#F0F7FF] border border-[#BFDBFE] flex items-center justify-center text-[#0066CC]"
              aria-label={paused ? "Resume timer" : "Pause timer"}
            >
              {paused ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setRestSeconds(20)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition ${
                restSeconds > 0
                  ? "bg-[#0066CC] text-white border-[#0066CC]"
                  : "bg-white text-[#475569] border-[#DBEAFE] hover:text-[#0066CC]"
              }`}
            >
              <Clock className="w-3 h-3" />
              {restSeconds > 0 ? `Rest ${restSeconds}s` : "20s Rest"}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F0F7FF] flex items-center justify-center text-[#475569] hover:text-[#0066CC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Alarm Banner when an exercise timer finishes */}
        {alarmStepName && (
          <div className="mb-3 p-3 rounded-[14px] bg-[#0066CC] text-white flex items-center justify-between gap-2 shadow-md animate-pulse">
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <BellRing className="w-4 h-4 shrink-0" />
              <span>Time&apos;s up for {alarmStepName}! Tap Complete Step.</span>
            </div>
            <button
              type="button"
              onClick={() => setAlarmStepName(null)}
              className="text-white/80 hover:text-white"
              aria-label="Dismiss alarm"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <h3 className="text-lg font-extrabold text-[#0F172A]">{plan.title}</h3>
        <p className="text-xs text-[#475569] mb-4">
          Start the timer for timed activities (alarm rings when done), or track
          reps for strength exercises.
        </p>

        {showStopPrompt ? (
          <div className="p-4 rounded-[18px] bg-[#F8FBFF] border border-[#BFDBFE] space-y-3 mb-3">
            <div className="flex items-center gap-2 text-[#0066CC] font-extrabold text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>Stopping Early? Zero Guilt.</span>
            </div>
            <p className="text-xs text-[#475569]">
              You completed {completedCount} of {plan.steps.length} steps and
              keep all points earned. Tell us why so AI lightens tomorrow&apos;s
              plan:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {STOP_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedStopReason(r)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition ${
                    selectedStopReason === r
                      ? "bg-[#0066CC] text-white border-[#0066CC]"
                      : "bg-white text-[#0F172A] border-[#DBEAFE]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowStopPrompt(false)}
                className="flex-1 py-2.5 rounded-[14px] bg-white border border-[#BFDBFE] text-xs font-bold text-[#475569]"
              >
                Keep Going
              </button>
              <button
                type="button"
                onClick={() => {
                  onFinishSession("stopped_early", seconds, selectedStopReason);
                  setShowStopPrompt(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-[14px] bg-[#0066CC] text-white text-xs font-extrabold"
              >
                Save &amp; Adapt Tomorrow
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-5">
              {plan.steps.map((step, idx) => {
                const imgSrc = step.imageUrl || getExerciseImageUrl(step.name);
                const reps = repCounts[step.id] || 0;
                const isRepStep = isRepBasedStep(step.name, step.target);
                const isTimingThis = activeTimerStepId === step.id;
                const timerPct =
                  isTimingThis && stepTimerTotal > 0
                    ? Math.round(
                        ((stepTimerTotal - stepSecondsLeft) / stepTimerTotal) *
                          100
                      )
                    : 0;

                return (
                  <div
                    key={step.id}
                    className={`p-3.5 rounded-[16px] border transition ${
                      step.done
                        ? "bg-[#E6F2FF] border-[#0066CC]"
                        : isTimingThis
                        ? "bg-white border-[#0066CC] shadow-sm"
                        : "bg-[#F8FBFF] border-[#DBEAFE]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 shrink-0 rounded-xl bg-white border border-[#DBEAFE] overflow-hidden flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgSrc}
                          alt={step.name}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-extrabold text-[#0066CC]">
                          STEP {idx + 1} • +{step.points} PTS
                        </span>
                        <h4 className="text-sm font-bold text-[#0F172A] mt-0.5">
                          {step.name}
                        </h4>
                        <p className="text-xs font-semibold text-[#475569]">
                          {step.target}
                        </p>
                        <p className="text-xs text-[#475569] mt-1">
                          {step.cue}
                        </p>
                      </div>
                    </div>

                    {/* Live Exercise Countdown Progress Bar + Context-Aware Target */}
                    {isTimingThis && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-[#E6F2FF] border border-[#93C5FD] space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-extrabold text-[#0066CC]">
                          <span>
                            {exercisePaused
                              ? "Timer Paused"
                              : isRepStep
                              ? "Exercise Timer Running"
                              : "Activity Timer Running"}
                          </span>
                          <span>{formatClock(stepSecondsLeft)} left</span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A]">
                          <span>
                            {isRepStep
                              ? `Do in this time: ${step.target}`
                              : `Keep moving for ${step.target}`}
                          </span>
                          {isRepStep && (
                            <span className="text-[11px] text-[#0066CC]">
                              Done: {reps} reps
                            </span>
                          )}
                        </div>
                        <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                          <div
                            className="h-full bg-[#0066CC] transition-all duration-500"
                            style={{ width: `${timerPct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-1.5 mt-3 pt-2.5 border-t border-[#DBEAFE]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={step.done}
                          onClick={() =>
                            startExerciseTimer(step.id, step.target)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition disabled:opacity-40 ${
                            isTimingThis
                              ? "bg-[#0066CC] text-white border-[#0066CC]"
                              : "bg-white text-[#0066CC] border-[#BFDBFE] hover:bg-[#E6F2FF]"
                          }`}
                        >
                          {isTimingThis ? (
                            exercisePaused ? (
                              <>
                                <Play className="w-3 h-3" /> Resume{" "}
                                {formatClock(stepSecondsLeft)}
                              </>
                            ) : (
                              <>
                                <Pause className="w-3 h-3" /> Pause{" "}
                                {formatClock(stepSecondsLeft)}
                              </>
                            )
                          ) : (
                            <>
                              <Play className="w-3 h-3" /> Timer
                            </>
                          )}
                        </button>

                        {isTimingThis && (
                          <button
                            type="button"
                            onClick={() => resetExerciseTimer(step.target)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#BFDBFE] text-[11px] font-bold text-[#475569] hover:text-[#0066CC]"
                            title="Reset timer"
                          >
                            <RotateCcw className="w-3 h-3" /> Reset
                          </button>
                        )}

                        {isRepStep && (
                          <button
                            type="button"
                            disabled={step.done}
                            onClick={() => incrementRep(step.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#BFDBFE] text-[11px] font-bold text-[#0066CC] hover:bg-[#E6F2FF] active:scale-95 disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" /> Rep ({reps})
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={step.done}
                        onClick={() => {
                          if (isTimingThis) setActiveTimerStepId(null);
                          onStepComplete(step.id, step.points, step.name);
                          setRestSeconds(20);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
                          step.done
                            ? "bg-[#0066CC]/15 text-[#0066CC]"
                            : "bg-[#0066CC] text-white hover:bg-[#004C99] active:scale-95"
                        }`}
                      >
                        {step.done ? (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Done
                          </span>
                        ) : (
                          "Complete"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {allDone ? (
              <div className="p-4 rounded-[18px] bg-[#E6F2FF] border border-[#0066CC]/40 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0066CC] text-white text-xs font-extrabold">
                  <Zap className="w-3.5 h-3.5" /> SESSION COMPLETE!
                </div>
                <h4 className="text-base font-extrabold text-[#0F172A]">
                  How did today feel? (Shapes Tomorrow)
                </h4>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "too_easy", label: "Too Easy" },
                      { id: "just_right", label: "Just Right" },
                      { id: "too_hard", label: "Too Hard" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRating(opt.id)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-extrabold border transition ${
                        rating === opt.id
                          ? "bg-[#0066CC] text-white border-[#0066CC]"
                          : "bg-white text-[#475569] border-[#BFDBFE]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleShareFlex}
                    className="flex-1 py-3 rounded-[14px] bg-white border border-[#BFDBFE] text-xs font-bold text-[#0066CC] flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {copied ? "Copied!" : "Copy Flex Card"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFinishSession(rating, seconds);
                      onClose();
                    }}
                    className="flex-1 py-3 rounded-[14px] bg-[#0066CC] text-white text-xs font-extrabold"
                  >
                    Save &amp; Adapt Next
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-[14px] bg-white border border-[#BFDBFE] text-xs font-bold text-[#475569]"
                >
                  Pause
                </button>
                <button
                  type="button"
                  onClick={() => setShowStopPrompt(true)}
                  className="flex-1 py-3 rounded-[14px] bg-[#E6F2FF] border border-[#93C5FD] text-xs font-extrabold text-[#0066CC]"
                >
                  Can&apos;t Continue (Stop)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
