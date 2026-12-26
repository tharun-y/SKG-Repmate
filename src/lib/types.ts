export type TabId = "today" | "wins" | "squad" | "calm";

export type LocationMode = "gym" | "home" | "walk" | "sports";
export type EnergyMode = "fresh" | "okay" | "tired";
export type BeginnerLevel = "brand_new" | "returning" | "lightly_active";

export interface PlanStep {
  id: string;
  name: string;
  target: string;
  cue: string;
  points: number;
  done: boolean;
  imageUrl?: string;
}

export interface DailyPlan {
  title: string;
  subtitle: string;
  progressionNote?: string;
  durationMin: number;
  totalPoints: number;
  steps: PlanStep[];
}

export interface HabitItem {
  id: string;
  label: string;
  sublabel: string;
  points: number;
  done: boolean;
}

export interface SquadMember {
  id: string;
  name: string;
  city: string;
  avatar: string;
  points: number;
  status: string;
  coveredToday?: boolean;
}

export interface SkipCourtResponse {
  verdict: "approved" | "negotiate";
  title: string;
  message: string;
  microDeal?: {
    label: string;
    repsLabel: string;
    points: number;
    seconds: number;
  };
  allowTagIn: boolean;
  source: "groq" | "local";
}

export interface MealCheckResponse {
  summary: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  detectedItems: string[];
  proteinLevel: "Low" | "Balanced" | "Strong";
  simpleUpgrade: string;
  points: number;
  source: "groq" | "local";
}

export interface FoodSuggestionItem {
  name: string;
  portion: string;
  calories: number;
  proteinGrams: number;
  whyItFits: string;
}

export interface FoodSuggestionResponse {
  dailyTargetKcal: number;
  remainingKcal: number;
  coachingNote: string;
  suggestions: FoodSuggestionItem[];
  source: "groq" | "local";
}

export interface MachineGuideResponse {
  name: string;
  imageUrl: string;
  steps: string[];
  beginnerTip: string;
  cornerAlternative: string;
  source: "groq" | "local";
}

export type DifficultyFeedback = "too_easy" | "just_right" | "too_hard" | "stopped_early";

export interface WorkoutHistoryEntry {
  dayNumber: number;
  planTitle: string;
  completedSteps: number;
  totalSteps: number;
  stoppedEarly: boolean;
  stopReason?: string;
  feedback: DifficultyFeedback;
  durationSec: number;
}

export interface RepMateState {
  userName: string;
  profileCompleted: boolean;
  heightCm: number;
  weightKg: number;
  beginnerLevel: BeginnerLevel;
  dayNumber: number;
  lastActiveDate: string;
  points: number;
  streakDays: number;
  restPassesUsed: number;
  comboMultiplier: number;
  soundEnabled: boolean;
  waterLiters: number;
  dailyCalories: number;
  location: LocationMode;
  minutes: number;
  energy: EnergyMode;
  quote: string;
  plan: DailyPlan | null;
  yesterdaySummary: WorkoutHistoryEntry | null;
  workoutHistory: WorkoutHistoryEntry[];
  habits: HabitItem[];
  mysteryClaimedToday: boolean;
  unlockedBadges: string[];
  squadBossTarget: number;
  squadMembers: SquadMember[];
  skipHistory: string[];
  lastMealFeedback: MealCheckResponse | null;
  activityLog: { id: string; text: string; points: number; time: string }[];
}
