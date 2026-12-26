import { NextRequest, NextResponse } from "next/server";
import { getExerciseImageUrl } from "@/lib/fallback-ai";
import type {
  BeginnerLevel,
  EnergyMode,
  LocationMode,
  WorkoutHistoryEntry,
} from "@/lib/types";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-20b";
const GROQ_VISION_MODEL = "qwen/qwen3.8-27b";

async function callGroqJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  imageDataUrl?: string
): Promise<{ data: T | null; error?: string }> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return {
      data: null,
      error: "GROQ_API_KEY is not configured in .env.local.",
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);

    const userContent = imageDataUrl
      ? [
          { type: "text", text: userPrompt },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ]
      : userPrompt;

    const res = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: imageDataUrl ? GROQ_VISION_MODEL : GROQ_MODEL,
        temperature: 0.45,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
      }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        data: null,
        error: `Groq API error (${res.status}): ${errText.slice(0, 140)}`,
      };
    }

    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    if (!content) {
      return { data: null, error: "Groq returned an empty response." };
    }

    return { data: JSON.parse(content) as T };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to reach Groq AI service.",
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as string;

    if (action === "skip_court") {
      const reason = String(body?.reason || "").trim();
      const attemptCount = Number(body?.attemptCount || 1);
      const skipHistory = Array.isArray(body?.skipHistory)
        ? body.skipHistory.slice(-3)
        : [];
      const heightCm = Number(body?.heightCm || 170);
      const weightKg = Number(body?.weightKg || 68);

      const { data: ai, error } = await callGroqJSON<{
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
      }>(
        `You are RepMate AI, a witty, supportive fitness companion for beginners.
CRITICAL: Use ONLY clear, natural English. Never use Hindi or Hinglish words. Never make medical claims or suggest extreme diets.
The user (${heightCm} cm, ${weightKg} kg) wants to skip their workout/walk today and must convince you.
Rules:
1. If they mention pain, injury, fever, sickness, cramps, dizziness, or feeling unwell -> ALWAYS return verdict "approved" immediately with warm care and zero pushback.
2. If they give a genuine life commitment (exams, late office, traffic, family event, travel, exhausted) OR attemptCount >= 2 -> return verdict "approved" with zero-guilt support and allowTagIn: true.
3. If it's a playful/lazy excuse (just lazy, scrolling social media, bored) and attemptCount < 2 -> return verdict "negotiate" with a friendly counter-offer tailored to their body & energy (a tiny 2-minute micro-deal like 10 squats or 2-min walk).
Return valid JSON only matching:
{"verdict":"approved"|"negotiate","title":"short title","message":"2 concise sentences max","microDeal":{"label":"Accept 2-Min Micro-Deal","repsLabel":"10 Squats or 2-Min Walk","points":25,"seconds":120},"allowTagIn":boolean}`,
        `User's reason: "${reason}"\nAttempt: ${attemptCount}\nRecent past skips: ${JSON.stringify(skipHistory)}`
      );

      if (!ai) {
        return NextResponse.json(
          { error: error || "Groq AI could not evaluate skip." },
          { status: 503 }
        );
      }
      return NextResponse.json({ ...ai, source: "groq" });
    }

    if (action === "generate_plan") {
      const location = (body?.location || "gym") as LocationMode;
      const minutes = Number(body?.minutes || 15);
      const energy = (body?.energy || "okay") as EnergyMode;
      const heightCm = Number(body?.heightCm || 170);
      const weightKg = Number(body?.weightKg || 68);
      const beginnerLevel = (body?.beginnerLevel ||
        "brand_new") as BeginnerLevel;
      const dayNumber = Number(body?.dayNumber || 1);
      const yesterday = (body?.yesterdaySummary ||
        null) as WorkoutHistoryEntry | null;

      const bmi = weightKg / Math.pow(heightCm / 100, 2);
      const bmiHint =
        bmi >= 28
          ? "Prioritize low-impact, joint-friendly movements (wall/incline push-ups, seated or supported rows, brisk walking, goblet squats to chair depth)—avoid high-impact jumping."
          : bmi < 18.5
          ? "Prioritize gentle compound strength and posture control with light resistance and steady pacing."
          : "Balanced beginner movements with smooth form and gradual progression.";

      let adaptationHint =
        "This is Day 1—keep it super approachable so the user builds confidence.";
      if (yesterday) {
        if (yesterday.stoppedEarly || yesterday.feedback === "too_hard") {
          adaptationHint = `CRITICAL ADAPTATION: Yesterday ("${yesterday.planTitle}"), the user could NOT finish and stopped early after ${yesterday.completedSteps}/${yesterday.totalSteps} steps (Reason: "${yesterday.stopReason || "too intense"}"). You MUST scale DOWN today's intensity: reduce sets/reps by ~30%, choose gentler low-fatigue exercises, shorten durations, and explicitly reassure them in progressionNote that today was automatically lightened to match their current capability.`;
        } else if (yesterday.feedback === "too_easy") {
          adaptationHint = `GRADUAL PROGRESSION: Yesterday ("${yesterday.planTitle}"), the user finished all ${yesterday.totalSteps} steps and rated it "too_easy". Gradually push them forward today (+1-2 reps or +1 set or slightly brisker pace) while keeping it safe and encouraging.`;
        } else {
          adaptationHint = `STEADY PROGRESSION: Yesterday ("${yesterday.planTitle}"), the user completed ${yesterday.completedSteps}/${yesterday.totalSteps} steps and rated it "just_right". Keep a similar comfortable challenge with a tiny 5-10% step forward.`;
        }
      }

      const { data: ai, error } = await callGroqJSON<{
        title: string;
        subtitle: string;
        progressionNote: string;
        durationMin: number;
        steps: {
          id: string;
          name: string;
          target: string;
          cue: string;
          points: number;
        }[];
      }>(
        `You are RepMate AI, a personalized adaptive beginner fitness coach. Use ONLY clear English—never use Hindi or Hinglish words. Never make medical claims.
Philosophy: "Rome wasn't built in a day." Start easy and automatically adapt every day based on yesterday's real performance.
User Profile:
- Height: ${heightCm} cm, Weight: ${weightKg} kg
- Beginner Type: ${beginnerLevel} (brand_new = zero experience, returning = restarting gently, lightly_active = walks occasionally)
- Body Guidance: ${bmiHint}
- Yesterday's Performance & Adaptation Rule: ${adaptationHint}
- Location: "${location}" (walk = walking/steps, sports = badminton/cycling/agility, home = dorm/bedroom no-equipment, gym = low-key beginner corner)
- Time: ${minutes} minutes, Energy: ${energy}, Day #${dayNumber}

Return JSON only with exactly 3 tailored exercises/activities:
{"title":"personalized plan title","subtitle":"short 6-9 word subtitle","progressionNote":"1 clear sentence explaining how today's plan adapted from yesterday (or fits Day 1)","durationMin":${minutes},"steps":[{"id":"s1","name":"Clear Exercise Name","target":"e.g. 2 sets x 8 reps or 5 mins","cue":"1 specific, reassuring form cue","points":15}]}`,
        `Generate Day ${dayNumber} adaptive ${minutes}-minute ${location} plan for ${heightCm}cm, ${weightKg}kg (${beginnerLevel}, energy=${energy}).`
      );

      if (!ai || !Array.isArray(ai.steps) || ai.steps.length === 0) {
        return NextResponse.json(
          { error: error || "Groq AI could not generate your plan." },
          { status: 503 }
        );
      }

      const steps = ai.steps.slice(0, 4).map((s, idx) => ({
        id: s.id || `ai-${idx}`,
        name: s.name,
        target: s.target,
        cue: s.cue,
        points: Number(s.points) || 15,
        done: false,
        imageUrl: getExerciseImageUrl(s.name),
      }));
      const totalPoints = steps.reduce((acc, s) => acc + s.points, 0);

      return NextResponse.json({
        title: ai.title,
        subtitle: ai.subtitle,
        progressionNote: ai.progressionNote,
        durationMin: ai.durationMin || minutes,
        totalPoints,
        steps,
        source: "groq",
      });
    }

    if (action === "meal_check") {
      const mealText = String(body?.mealText || "").trim();
      const imageDataUrl =
        typeof body?.imageDataUrl === "string" &&
        body.imageDataUrl.startsWith("data:image/")
          ? body.imageDataUrl
          : undefined;

      const { data: ai, error } = await callGroqJSON<{
        summary: string;
        calories: number;
        proteinGrams: number;
        carbsGrams: number;
        fatsGrams: number;
        detectedItems: string[];
        proteinLevel: "Low" | "Balanced" | "Strong";
        simpleUpgrade: string;
      }>(
        `You are RepMate AI, an encouraging nutrition and calorie-estimation companion. Use ONLY clear English—never use Hindi or Hinglish words. Never make medical claims or suggest extreme diets.
Estimate realistic calories (kcal) and macros (proteinGrams, carbsGrams, fatsGrams) from the user's meal photo and/or written description.
Return JSON only:
{"summary":"1 warm sentence describing what you see/read","calories":420,"proteinGrams":22,"carbsGrams":48,"fatsGrams":14,"detectedItems":["item 1","item 2"],"proteinLevel":"Low"|"Balanced"|"Strong","simpleUpgrade":"1 practical balanced add-on tip"}`,
        imageDataUrl
          ? `Analyze this meal photo and estimate calories & macros. User note: "${mealText || "none"}"`
          : `Estimate calories & macros for: "${mealText}"`,
        imageDataUrl
      );

      if (!ai || typeof ai.calories !== "number" || !ai.summary) {
        return NextResponse.json(
          { error: error || "Groq AI could not analyze this meal." },
          { status: 503 }
        );
      }

      return NextResponse.json({ ...ai, points: 15, source: "groq" });
    }

    if (action === "meal_suggest") {
      const heightCm = Number(body?.heightCm || 170);
      const weightKg = Number(body?.weightKg || 68);
      const dailyCalories = Number(body?.dailyCalories || 0);
      const completedExercises = Array.isArray(body?.completedExercises)
        ? body.completedExercises
        : [];
      const location = String(body?.location || "gym");

      // Mifflin-St Jeor neutral estimate + light activity multiplier
      const estimatedMaintenance = Math.round(
        (10 * weightKg + 6.25 * heightCm - 5 * 24) * 1.35 +
          completedExercises.length * 45
      );
      const remainingKcal = Math.max(0, estimatedMaintenance - dailyCalories);

      const { data: ai, error } = await callGroqJSON<{
        coachingNote: string;
        suggestions: {
          name: string;
          portion: string;
          calories: number;
          proteinGrams: number;
          whyItFits: string;
        }[];
      }>(
        `You are RepMate AI, a supportive nutrition coach for Indian fitness beginners. Use ONLY clear English (no Hindi script or Hinglish slang). Never make medical claims or suggest extreme diets.
User Profile & Today's Context:
- Height: ${heightCm} cm, Weight: ${weightKg} kg
- Estimated Daily Energy Need (with today's movement): ~${estimatedMaintenance} kcal
- Calories Logged So Far Today: ${dailyCalories} kcal
- Remaining Calories Today: ~${remainingKcal} kcal
- Completed Exercises Today (${location}): ${JSON.stringify(completedExercises)}

CRITICAL RULE: Suggest ONLY healthy, everyday Indian foods/meals (for example: Moong Dal Chilla, Paneer Bhurji with Whole Wheat Roti, Idli with Sambar, Poha with Peanuts, Sprouts Salad, Curd with Roasted Chickpeas, Boiled Egg Bhurji, Tandoori Chicken Tikka, Rajma Rice, or Dal with Brown Rice). Do NOT suggest non-Indian foods like oatmeal, Greek yogurt parfaits, avocado toast, or salmon.
Return JSON only:
{"coachingNote":"1 encouraging sentence referencing their height/weight/exercises and remaining calories","suggestions":[{"name":"Indian Food/Meal Name","portion":"e.g. 2 rotis + 1 bowl dal","calories":320,"proteinGrams":22,"whyItFits":"short reason"}]}`,
        `Suggest 3 healthy Indian foods for a ${heightCm}cm, ${weightKg}kg user who logged ${dailyCalories} kcal and completed: ${JSON.stringify(completedExercises)}.`
      );

      if (!ai || !Array.isArray(ai.suggestions) || ai.suggestions.length === 0) {
        return NextResponse.json(
          { error: error || "Groq AI could not generate food suggestions." },
          { status: 503 }
        );
      }

      return NextResponse.json({
        dailyTargetKcal: estimatedMaintenance,
        remainingKcal,
        coachingNote: ai.coachingNote,
        suggestions: ai.suggestions.slice(0, 3),
        source: "groq",
      });
    }

    if (action === "machine_guide") {
      const query = String(body?.query || "").trim();
      const { data: ai, error } = await callGroqJSON<{
        name: string;
        steps: string[];
        beginnerTip: string;
        cornerAlternative: string;
      }>(
        `You are RepMate AI helping a gym beginner understand a gym machine or exercise without embarrassment. Use ONLY clear English—never use Hindi or Hinglish words. Keep it short, practical, and encouraging.
Return JSON only:
{"name":"Machine/Exercise Name","steps":["step 1","step 2","step 3"],"beginnerTip":"1 reassuring tip","cornerAlternative":"1 simple dumbbell/bodyweight alternative if the machine is busy"}`,
        `Explain: "${query}"`
      );

      if (!ai || !Array.isArray(ai.steps)) {
        return NextResponse.json(
          { error: error || "Groq AI could not generate the machine guide." },
          { status: 503 }
        );
      }

      return NextResponse.json({
        ...ai,
        imageUrl: getExerciseImageUrl(ai.name || query),
        source: "groq",
      });
    }

    if (action === "daily_quote") {
      const streak = Number(body?.streak || 1);
      const context = String(body?.context || "starting today");
      const dayNumber = Number(body?.dayNumber || 1);
      const { data: ai, error } = await callGroqJSON<{ quote: string }>(
        `You are RepMate AI. Write ONE short, punchy, zero-guilt motivational quote (max 16 words) in clear English only. Theme: "Rome wasn't built in a day—every rep moves you forward." Return JSON: {"quote":"..."}`,
        `Day ${dayNumber}, streak ${streak} days, activity ${context}.`
      );

      if (!ai?.quote) {
        return NextResponse.json(
          { error: error || "Groq AI could not generate a quote." },
          { status: 503 }
        );
      }
      return NextResponse.json({ quote: ai.quote, source: "groq" });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 }
    );
  }
}
