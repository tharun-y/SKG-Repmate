"use client";

import React, { useState } from "react";
import { X, Sparkles, ShieldCheck, Users, Zap } from "lucide-react";
import type { SkipCourtResponse } from "@/lib/types";

interface SkipCourtModalProps {
  open: boolean;
  onClose: () => void;
  heightCm: number;
  weightKg: number;
  skipHistory: string[];
  onApproveRestPass: (reason: string, tagInFriend: boolean) => void;
  onAcceptMicroDeal: (repsLabel: string, points: number) => void;
}

const QUICK_REASONS = [
  "College exam or assignment tomorrow",
  "Stuck in late office work or traffic",
  "Body is sore or feeling unwell",
  "Family dinner or celebration",
  "Honestly just feeling lazy right now",
];

export default function SkipCourtModal({
  open,
  onClose,
  heightCm,
  weightKg,
  skipHistory,
  onApproveRestPass,
  onAcceptMicroDeal,
}: SkipCourtModalProps) {
  const [reason, setReason] = useState("");
  const [attemptCount, setAttemptCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SkipCourtResponse | null>(null);

  if (!open) return null;

  async function submitReason(textToSend: string) {
    const clean = textToSend.trim();
    if (!clean) return;
    setLoading(true);
    setErrorMsg(null);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "skip_court",
          reason: clean,
          attemptCount: nextAttempt,
          skipHistory,
          heightCm,
          weightKg,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Groq AI is unavailable right now.");
        return;
      }
      setResult(data as SkipCourtResponse);
    } catch {
      setErrorMsg("Network error reaching Groq AI.");
    } finally {
      setLoading(false);
    }
  }

  function handleResetAndClose() {
    setReason("");
    setAttemptCount(0);
    setResult(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm p-3">
      <div className="w-full max-w-[400px] repmate-card p-5 shadow-2xl border border-[#BFDBFE]">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#E6F2FF] border border-[#BFDBFE] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#0066CC]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">
                AI Skip Court
              </h3>
              <p className="text-xs text-[#475569]">
                Convince your AI buddy why today is a skip
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-[#F0F7FF] flex items-center justify-center text-[#475569] hover:text-[#0066CC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!result ? (
          <>
            <p className="text-xs text-[#475569] mb-2.5">
              Tap a quick reason or type your own honest excuse:
            </p>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {QUICK_REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  className={`text-left text-xs px-3 py-1.5 rounded-full border transition ${
                    reason === item
                      ? "bg-[#0066CC] text-white border-[#0066CC] font-bold"
                      : "bg-[#F8FBFF] text-[#0F172A] border-[#DBEAFE] hover:border-[#0066CC]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Stuck in traffic, or honestly just low energy today..."
              className="w-full rounded-[14px] bg-[#F8FBFF] border border-[#BFDBFE] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0066CC]"
            />

            {errorMsg && (
              <p className="mt-2 text-xs font-semibold text-red-600">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              disabled={loading || !reason.trim()}
              onClick={() => submitReason(reason)}
              className="mt-3 w-full py-3.5 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-sm disabled:opacity-40 transition active:scale-[0.99]"
            >
              {loading ? "AI Buddy is reviewing..." : "Submit Reason to AI"}
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <div
              className={`p-4 rounded-[16px] border ${
                result.verdict === "approved"
                  ? "bg-[#E6F2FF] border-[#93C5FD]"
                  : "bg-[#F8FBFF] border-[#DBEAFE]"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-extrabold text-[#0066CC] flex items-center gap-1.5">
                  {result.verdict === "approved" ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                  {result.title}
                </span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#0066CC] border border-[#BFDBFE] font-bold">
                  {result.source === "groq" ? "Groq AI" : "Smart Buddy"}
                </span>
              </div>
              <p className="text-sm text-[#0F172A] leading-relaxed">
                {result.message}
              </p>
            </div>

            {result.verdict === "negotiate" && result.microDeal ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onAcceptMicroDeal(
                      result.microDeal!.repsLabel,
                      result.microDeal!.points
                    );
                    handleResetAndClose();
                  }}
                  className="w-full py-3.5 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-sm"
                >
                  {result.microDeal.label} (+{result.microDeal.points} pts)
                </button>

                <div className="pt-1">
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Or convince AI harder (e.g., I really need rest)..."
                    className="w-full rounded-[14px] bg-[#F8FBFF] border border-[#BFDBFE] px-3.5 py-2.5 text-xs text-[#0F172A] mb-2 focus:outline-none focus:border-[#0066CC]"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitReason(reason)}
                    className="w-full py-2.5 rounded-[14px] bg-white border border-[#BFDBFE] text-[#0066CC] text-xs font-bold"
                  >
                    {loading ? "Checking..." : "Appeal Again"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {result.allowTagIn && (
                  <button
                    type="button"
                    onClick={() => {
                      onApproveRestPass(reason, true);
                      handleResetAndClose();
                    }}
                    className="w-full py-3.5 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-sm flex items-center justify-center gap-2"
                  >
                    <Users className="w-4 h-4" />
                    Save Rest Pass &amp; Tag In Aarav (+15 Squad)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onApproveRestPass(reason, false);
                    handleResetAndClose();
                  }}
                  className="w-full py-3 rounded-[14px] bg-white border border-[#BFDBFE] text-[#0066CC] text-sm font-bold"
                >
                  Lock Rest Pass (Zero Guilt)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
