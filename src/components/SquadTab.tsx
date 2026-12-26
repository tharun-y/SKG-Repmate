"use client";

import React, { useState } from "react";
import { Check, Copy, Flame, Plus, Shield, Users } from "lucide-react";
import type { SquadMember } from "@/lib/types";

interface SquadTabProps {
  members: SquadMember[];
  bossTarget: number;
  onSendNudge: (memberId: string, nudgeText: string) => void;
  onCoverFriend: (memberId: string) => void;
  onAddFriend: (name: string) => void;
  onSquadSprint: () => void;
}

const NUDGES = ["🔥 Let's go!", "🚶 10m walk?", "💧 Drink water!"];

export default function SquadTab({
  members,
  bossTarget,
  onSendNudge,
  onCoverFriend,
  onAddFriend,
  onSquadSprint,
}: SquadTabProps) {
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [nudgedId, setNudgedId] = useState<string | null>(null);
  const [friendName, setFriendName] = useState("");
  const [sprintReps, setSprintReps] = useState(0);

  const totalPoints = members.reduce((sum, m) => sum + m.points, 0);
  const pct = Math.min(100, Math.round((totalPoints / bossTarget) * 100));

  async function handleCopyInvite() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/?squad=repmate-team`
        : "https://repmate.app/?squad=repmate-team";
    try {
      await navigator.clipboard.writeText(
        `Join my RepMate Squad (no login needed)! Every rep moves us forward: ${url}`
      );
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      setCopiedInvite(true);
    }
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!friendName.trim()) return;
    onAddFriend(friendName.trim());
    setFriendName("");
  }

  return (
    <div className="space-y-4">
      {/* Weekly Squad Goal */}
      <div className="repmate-card p-5 space-y-3 border border-[#BFDBFE]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0066CC]">
            <Flame className="w-3.5 h-3.5" /> Weekly Squad Target
          </span>
          <span className="text-xs font-extrabold text-[#0F172A]">
            {totalPoints} / {bossTarget} pts
          </span>
        </div>

        <div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Move Forward Together
          </h2>
          <p className="text-xs text-[#475569]">
            Friends across cities pushing one shared goal—zero leaderboard
            pressure.
          </p>
        </div>

        <div className="w-full h-3 rounded-full bg-[#E6F2FF] overflow-hidden border border-[#BFDBFE]">
          <div
            className="h-full bg-[#0066CC] rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#475569] font-medium">
          <span>{pct}% completed</span>
          <span>
            {Math.max(0, bossTarget - totalPoints)} pts left for Gold Squad
          </span>
        </div>
      </div>

      {/* Live Co-Op Squad Rep Sprint */}
      <div className="repmate-card p-4 border border-[#BFDBFE] flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-[#0066CC]">
            Live Co-Op Sprint (10 Quick Squats)
          </p>
          <p className="text-[11px] text-[#475569]">
            {sprintReps >= 10
              ? "Sprint complete! +25 Squad Bonus awarded."
              : `Tap each rep with Aarav & Priya (${sprintReps}/10)`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (sprintReps < 9) {
              setSprintReps((r) => r + 1);
            } else if (sprintReps === 9) {
              setSprintReps(10);
              onSquadSprint();
            } else {
              setSprintReps(0);
            }
          }}
          className="shrink-0 px-3.5 py-2 rounded-full bg-[#0066CC] text-white text-xs font-extrabold active:scale-95 transition"
        >
          {sprintReps >= 10 ? "Reset" : `+1 Rep (${sprintReps}/10)`}
        </button>
      </div>

      {/* Invite Button */}
      <button
        type="button"
        onClick={handleCopyInvite}
        className="w-full py-3.5 rounded-[14px] bg-[#0066CC] hover:bg-[#004C99] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition active:scale-[0.99]"
      >
        {copiedInvite ? (
          <>
            <Check className="w-4 h-4" /> Invite Link Copied (Zero Login!)
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" /> Copy Instant Friend Invite Link
          </>
        )}
      </button>

      {/* Quick Add Friend */}
      <form onSubmit={handleAddSubmit} className="flex gap-2">
        <input
          type="text"
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          placeholder="Add a friend's name to your squad..."
          className="flex-1 rounded-[14px] bg-white border border-[#BFDBFE] px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0066CC]"
        />
        <button
          type="submit"
          disabled={!friendName.trim()}
          className="px-4 py-2.5 rounded-[14px] bg-[#E6F2FF] border border-[#BFDBFE] text-[#0066CC] text-xs font-extrabold flex items-center gap-1 disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      {/* Squad Members */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0066CC]" /> Your Squad (
            {members.length})
          </span>
          <span className="text-[11px] text-[#475569]">
            Tap to nudge or cover
          </span>
        </div>

        {members.map((m) => (
          <div key={m.id} className="repmate-card p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E6F2FF] border border-[#BFDBFE] flex items-center justify-center text-xs font-extrabold text-[#0066CC]">
                  {m.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#0F172A]">
                      {m.name}
                    </span>
                    <span className="text-[10px] text-[#475569]">
                      • {m.city}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">{m.status}</p>
                </div>
              </div>

              <span className="text-sm font-extrabold text-[#0066CC]">
                {m.points} pts
              </span>
            </div>

            {m.id !== "you" && (
              <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#EFF6FF]">
                <div className="flex flex-wrap gap-1">
                  {NUDGES.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        onSendNudge(m.id, n);
                        setNudgedId(`${m.id}-${n}`);
                        setTimeout(() => setNudgedId(null), 1500);
                      }}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-[#F8FBFF] border border-[#DBEAFE] text-[#0F172A] hover:border-[#0066CC] hover:text-[#0066CC]"
                    >
                      {nudgedId === `${m.id}-${n}` ? "Sent!" : n}
                    </button>
                  ))}
                </div>

                {m.status.toLowerCase().includes("rest pass") &&
                  !m.coveredToday && (
                    <button
                      type="button"
                      onClick={() => onCoverFriend(m.id)}
                      className="shrink-0 inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-[#0066CC] text-white font-extrabold"
                    >
                      <Shield className="w-3 h-3" /> Cover (+15)
                    </button>
                  )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
