import type {
  DailyPlan,
  EnergyMode,
  LocationMode,
  MachineGuideResponse,
  MealCheckResponse,
  RepMateState,
  SkipCourtResponse,
} from "./types";

export const MOTIVATIONAL_QUOTES: string[] = [
  "A 10-minute walk still laps everyone on the couch.",
  "Show up imperfectly if you have to—just don't disappear.",
  "Every rep moves you forward. Zero resets, ever.",
  "Your future self doesn't care about perfect form today—just that you started.",
  "A simple home meal and 15 squats beats an abandoned 2-hour plan.",
  "Consistency isn't never missing; it's coming back without the guilt.",
  "One small step today keeps the habit alive for tomorrow.",
  "You don't need to own the gym. Just own your 10-minute corner.",
];

export const EXERCISE_IMAGES = {
  latPulldown:
    "https://wger.de/media/exercise-images/158/0d51a0f2-622f-434b-beb8-1a003c54712a.png",
  smithMachine:
    "https://wger.de/media/exercise-images/191/Front-squat-1-857x1024.png",
  cableMachine:
    "https://wger.de/media/exercise-images/129/Standing-biceps-curl-1.png",
  legPress:
    "https://wger.de/media/exercise-images/371/d2136f96-3a43-4d4c-9944-1919c4ca1ce1.webp",
  chestPress:
    "https://wger.de/media/exercise-images/129/b263c968-e067-4750-916a-d8758a7df23e.webp",
  gobletSquat:
    "https://wger.de/media/exercise-images/203/1c052351-2af0-4227-aeb0-244008e4b0a8.jpeg",
  shoulderPress:
    "https://wger.de/media/exercise-images/478/70a2d72c-a822-45f3-8de2-54ea85951b84.jpg",
  dumbbellRow:
    "https://wger.de/media/exercise-images/81/a751a438-ae2d-4751-8d61-cef0e9292174.png",
  pushUp:
    "https://wger.de/media/exercise-images/454/447f3c17-405f-46e0-b138-65c2a8caaab0.png",
  plank:
    "https://wger.de/media/exercise-images/458/b7bd9c28-9f1d-4647-bd17-ab6a3adf5770.png",
  walking:
    "https://wger.de/media/exercise-images/113/Walking-lunges-1.png",
  crunches:
    "https://wger.de/media/exercise-images/91/Crunches-1.png",
};

export function getExerciseImageUrl(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("lat") || lower.includes("pulldown")) {
    return EXERCISE_IMAGES.latPulldown;
  }
  if (lower.includes("smith") || lower.includes("barbell squat")) {
    return EXERCISE_IMAGES.smithMachine;
  }
  if (lower.includes("cable") || lower.includes("rope") || lower.includes("curl")) {
    return EXERCISE_IMAGES.cableMachine;
  }
  if (lower.includes("leg press")) {
    return EXERCISE_IMAGES.legPress;
  }
  if (lower.includes("chest") || lower.includes("bench")) {
    return EXERCISE_IMAGES.chestPress;
  }
  if (lower.includes("goblet") || lower.includes("squat")) {
    return EXERCISE_IMAGES.gobletSquat;
  }
  if (lower.includes("shoulder") || lower.includes("overhead")) {
    return EXERCISE_IMAGES.shoulderPress;
  }
  if (lower.includes("row")) {
    return EXERCISE_IMAGES.dumbbellRow;
  }
  if (lower.includes("push-up") || lower.includes("push up") || lower.includes("pushup")) {
    return EXERCISE_IMAGES.pushUp;
  }
  if (lower.includes("plank") || lower.includes("stretch") || lower.includes("mobility")) {
    return EXERCISE_IMAGES.plank;
  }
  if (
    lower.includes("walk") ||
    lower.includes("treadmill") ||
    lower.includes("lunge") ||
    lower.includes("rally") ||
    lower.includes("stride") ||
    lower.includes("sport")
  ) {
    return EXERCISE_IMAGES.walking;
  }
  return EXERCISE_IMAGES.gobletSquat;
}

export function buildLocalPlan(
  location: LocationMode,
  minutes: number,
  energy: EnergyMode
): DailyPlan {
  const isShort = minutes <= 12 || energy === "tired";

  if (location === "walk") {
    return {
      title: isShort ? "10-Min Evening Walk Reset" : "20-Min Power Walk & Steps",
      subtitle: "Zero equipment • Counts 100% toward your squad",
      durationMin: isShort ? 10 : 20,
      totalPoints: isShort ? 35 : 55,
      steps: [
        {
          id: "w1",
          name: "Easy Warm-Up Walk",
          target: "3 mins • Comfortable pace",
          cue: "Keep your shoulders relaxed and put on your favorite playlist or podcast.",
          points: 10,
          done: false,
          imageUrl: EXERCISE_IMAGES.walking,
        },
        {
          id: "w2",
          name: "Brisk Stride Block",
          target: isShort ? "5 mins • Brisk pace" : "12 mins • Brisk pace",
          cue: "Walk like you are slightly late for the train—keep a steady arm swing.",
          points: isShort ? 15 : 30,
          done: false,
          imageUrl: EXERCISE_IMAGES.walking,
        },
        {
          id: "w3",
          name: "Cool-Down + Mobility Stretch",
          target: "2 mins • Slow walk",
          cue: "Breathe slowly through your nose and drink a glass of water right after.",
          points: 10,
          done: false,
          imageUrl: EXERCISE_IMAGES.plank,
        },
      ],
    };
  }

  if (location === "sports") {
    return {
      title: isShort ? "15-Min Sport & Agility" : "30-Min Play & Sweat",
      subtitle: "Badminton, cricket nets, stairs, or cycling",
      durationMin: isShort ? 15 : 30,
      totalPoints: 55,
      steps: [
        {
          id: "s1",
          name: "Joint Mobility Warm-Up",
          target: "3 mins • Ankles, wrists, shoulders",
          cue: "Make big, slow circles with your joints to stay injury-free.",
          points: 10,
          done: false,
          imageUrl: EXERCISE_IMAGES.plank,
        },
        {
          id: "s2",
          name: "Main Activity / Rally",
          target: isShort ? "10 mins • Fun pace" : "22 mins • Active play",
          cue: "Focus on having fun—every rally pushes your squad bar forward.",
          points: 35,
          done: false,
          imageUrl: EXERCISE_IMAGES.walking,
        },
        {
          id: "s3",
          name: "Post-Play Water + Stretch",
          target: "2 mins • Quad & hamstring stretch",
          cue: "Drink a full glass of water toward your 5L daily goal.",
          points: 10,
          done: false,
          imageUrl: EXERCISE_IMAGES.crunches,
        },
      ],
    };
  }

  if (location === "home") {
    return {
      title: isShort ? "10-Min Dorm Room Flow" : "20-Min No-Equipment Strength",
      subtitle: "Mat-sized space • Quiet and neighbor-friendly",
      durationMin: isShort ? 10 : 20,
      totalPoints: isShort ? 45 : 65,
      steps: [
        {
          id: "h1",
          name: "Incline / Wall Push-Ups",
          target: isShort ? "2 sets × 8 reps" : "3 sets × 10 reps",
          cue: "Place hands on a desk or wall. Keep elbows tucked at 45°, not flared.",
          points: 15,
          done: false,
          imageUrl: EXERCISE_IMAGES.pushUp,
        },
        {
          id: "h2",
          name: "Chair / Bodyweight Squats",
          target: isShort ? "2 sets × 10 reps" : "3 sets × 12 reps",
          cue: "Sit back like there is a chair behind you; keep your heels flat.",
          points: 15,
          done: false,
          imageUrl: EXERCISE_IMAGES.gobletSquat,
        },
        {
          id: "h3",
          name: "Forearm Plank Hold",
          target: isShort ? "2 × 20 sec" : "3 × 30 sec",
          cue: "Squeeze your core and look at the floor—keep breathing steadily.",
          points: 15,
          done: false,
          imageUrl: EXERCISE_IMAGES.plank,
        },
      ],
    };
  }

  return {
    title: isShort ? "15-Min Low-Key Gym Corner" : "25-Min Beginner Gym Confidence",
    subtitle: "One dumbbell spot • No machine-hopping anxiety",
    durationMin: isShort ? 15 : 25,
    totalPoints: isShort ? 50 : 75,
    steps: [
      {
        id: "g1",
        name: "Goblet Squat (Light Dumbbell)",
        target: isShort ? "2 sets × 8 reps" : "3 sets × 10 reps",
        cue: "Hold one light dumbbell at your chest. Keep chest tall and knees out.",
        points: 20,
        done: false,
        imageUrl: EXERCISE_IMAGES.gobletSquat,
      },
      {
        id: "g2",
        name: "Dumbbell Shoulder Press",
        target: isShort ? "2 sets × 8 reps" : "3 sets × 10 reps",
        cue: "Pick a weight that feels easy on rep 1 and lower it with control.",
        points: 20,
        done: false,
        imageUrl: EXERCISE_IMAGES.shoulderPress,
      },
      {
        id: "g3",
        name: "Lat Pulldown (or Dumbbell Row)",
        target: isShort ? "2 sets × 10 reps" : "3 sets × 10 reps",
        cue: "Pull your elbows toward your back pockets—feel your upper back work.",
        points: 20,
        done: false,
        imageUrl: EXERCISE_IMAGES.latPulldown,
      },
    ],
  };
}

export function evaluateSkipLocally(
  reason: string,
  attemptCount: number
): SkipCourtResponse {
  const lower = reason.toLowerCase();

  const medicalOrRecovery = [
    "pain",
    "hurt",
    "injury",
    "fever",
    "sick",
    "unwell",
    "dizzy",
    "period",
    "cramp",
    "headache",
    "sore",
    "sprain",
    "doctor",
  ];
  if (medicalOrRecovery.some((k) => lower.includes(k))) {
    return {
      verdict: "approved",
      title: "Rest Pass Approved — Take Care",
      message:
        "Your body comes first, always. Rest Pass locked in—your progress stays safe with zero guilt. Hydrate and recover well.",
      allowTagIn: true,
      source: "local",
    };
  }

  const validLife = [
    "exam",
    "study",
    "assignment",
    "viva",
    "interview",
    "office",
    "late",
    "overtime",
    "traffic",
    "travel",
    "train",
    "flight",
    "family",
    "wedding",
    "festival",
    "exhausted",
    "sleep",
  ];
  if (validLife.some((k) => lower.includes(k)) || attemptCount >= 2) {
    return {
      verdict: "approved",
      title: "Rest Pass Approved",
      message:
        attemptCount >= 2
          ? "Fair enough—you've convinced me. Rest Pass approved with zero guilt. Tomorrow we bounce back with a 10-minute win!"
          : "Totally valid reason—real life comes first. Your streak pauses safely. Want to tag in a squad friend to cover 15 reps today?",
      allowTagIn: true,
      source: "local",
    };
  }

  return {
    verdict: "negotiate",
    title: "AI Buddy Counter-Offer",
    message:
      "I respect the honesty! Tell you what—I'll count today as a full win if you do just 10 squats or a 2-minute stretch right where you are. Deal, or convince me harder?",
    microDeal: {
      label: "Accept 2-Min Micro-Deal",
      repsLabel: "10 Bodyweight Squats or 2-Min Walk",
      points: 25,
      seconds: 120,
    },
    allowTagIn: false,
    source: "local",
  };
}

export function checkMealLocally(
  mealText: string,
  hasImage = false
): MealCheckResponse {
  const lower = mealText.toLowerCase();

  const foodCatalog: {
    keywords: string[];
    label: string;
    cal: number;
    p: number;
    c: number;
    f: number;
  }[] = [
    { keywords: ["egg", "omelette"], label: "Eggs", cal: 155, p: 13, c: 1, f: 11 },
    { keywords: ["chicken"], label: "Chicken", cal: 220, p: 32, c: 0, f: 9 },
    { keywords: ["paneer", "cottage cheese"], label: "Cottage Cheese", cal: 265, p: 18, c: 4, f: 20 },
    { keywords: ["fish", "salmon", "tuna"], label: "Fish", cal: 210, p: 26, c: 0, f: 11 },
    { keywords: ["whey", "protein shake"], label: "Protein Shake", cal: 130, p: 24, c: 4, f: 2 },
    { keywords: ["rice"], label: "Cooked Rice", cal: 205, p: 4, c: 45, f: 1 },
    { keywords: ["bread", "toast", "flatbread", "sandwich"], label: "Bread / Flatbread", cal: 180, p: 6, c: 34, f: 2 },
    { keywords: ["oat", "oatmeal"], label: "Oatmeal", cal: 170, p: 6, c: 29, f: 3 },
    { keywords: ["lentil", "beans", "chickpea", "sprout"], label: "Lentils / Beans", cal: 180, p: 12, c: 30, f: 1 },
    { keywords: ["yogurt", "curd"], label: "Yogurt", cal: 110, p: 8, c: 9, f: 4 },
    { keywords: ["milk", "coffee", "tea", "latte"], label: "Milk / Beverage", cal: 95, p: 5, c: 10, f: 4 },
    { keywords: ["salad", "veggie", "vegetable"], label: "Mixed Vegetables", cal: 80, p: 3, c: 14, f: 1 },
    { keywords: ["banana", "apple", "fruit"], label: "Fresh Fruit", cal: 95, p: 1, c: 24, f: 0 },
    { keywords: ["pizza", "burger", "fries", "pasta"], label: "Comfort Meal", cal: 480, p: 16, c: 54, f: 22 },
  ];

  let calories = 0;
  let proteinGrams = 0;
  let carbsGrams = 0;
  let fatsGrams = 0;
  const detectedItems: string[] = [];

  for (const item of foodCatalog) {
    if (item.keywords.some((k) => lower.includes(k))) {
      calories += item.cal;
      proteinGrams += item.p;
      carbsGrams += item.c;
      fatsGrams += item.f;
      detectedItems.push(item.label);
    }
  }

  if (calories === 0) {
    if (hasImage) {
      calories = 420;
      proteinGrams = 18;
      carbsGrams = 48;
      fatsGrams = 15;
      detectedItems.push("Plated Meal (Photo Estimate)");
    } else {
      calories = 340;
      proteinGrams = 14;
      carbsGrams = 42;
      fatsGrams = 11;
      detectedItems.push(mealText.trim() || "Mixed Meal");
    }
  }

  const proteinLevel: "Low" | "Balanced" | "Strong" =
    proteinGrams >= 22 ? "Strong" : proteinGrams >= 12 ? "Balanced" : "Low";

  const simpleUpgrade =
    proteinLevel === "Strong"
      ? "Great protein balance! Pair with a glass of water toward your 5L goal."
      : proteinLevel === "Balanced"
      ? "Nice balance. Adding 1 bowl of yogurt or 2 boiled eggs will boost recovery."
      : "Easy boost: pair this meal with Greek yogurt, sprouts, or 2 boiled eggs.";

  return {
    summary: hasImage
      ? `Estimated from your photo${mealText ? ` (${mealText})` : ""}.`
      : `Estimated calorie & macro breakdown for "${mealText}".`,
    calories,
    proteinGrams,
    carbsGrams,
    fatsGrams,
    detectedItems,
    proteinLevel,
    simpleUpgrade,
    points: 15,
    source: "local",
  };
}

export function guideMachineLocally(query: string): MachineGuideResponse {
  const lower = query.toLowerCase();

  if (lower.includes("lat") || lower.includes("pulldown")) {
    return {
      name: "Lat Pulldown Machine",
      imageUrl: EXERCISE_IMAGES.latPulldown,
      steps: [
        "Adjust the thigh pad snugly so your legs stay anchored.",
        "Grip the bar just wider than shoulder-width.",
        "Pull the bar toward your upper chest by driving your elbows down.",
      ],
      beginnerTip:
        "Start on the 2nd or 3rd lightest plate. Lean back slightly (about 10°), and avoid swinging your torso.",
      cornerAlternative: "Single-Arm Dumbbell Row in a quiet corner.",
      source: "local",
    };
  }

  if (lower.includes("smith") || lower.includes("squat")) {
    return {
      name: "Smith Machine",
      imageUrl: EXERCISE_IMAGES.smithMachine,
      steps: [
        "Set the safety stops just below your lowest squat or press height.",
        "Twist your wrists forward to unhook the bar from the rack.",
        "Lower smoothly, then twist back to lock the bar onto the hooks.",
      ],
      beginnerTip:
        "Practice unhooking and locking with the empty bar once before adding any weight plates.",
      cornerAlternative: "Goblet Squat with a single light dumbbell.",
      source: "local",
    };
  }

  if (lower.includes("cable") || lower.includes("rope")) {
    return {
      name: "Cable Machine",
      imageUrl: EXERCISE_IMAGES.cableMachine,
      steps: [
        "Pull the adjustment pin to slide the pulley height up or down.",
        "Clip on the straight bar or rope attachment.",
        "Keep your elbows tucked at your sides for curls or pushdowns.",
      ],
      beginnerTip:
        "If someone is using one side, it is completely normal to politely ask if you can alternate sets.",
      cornerAlternative: "Resistance band or dumbbell curls in a corner.",
      source: "local",
    };
  }

  if (lower.includes("treadmill") || lower.includes("walk")) {
    return {
      name: "Treadmill Incline Walk",
      imageUrl: EXERCISE_IMAGES.walking,
      steps: [
        "Stand on the side rails first before pressing the green Start button.",
        "Start at a slow 3.0–4.0 km/h pace until you feel comfortable.",
        "Raise incline to 3–5% for a gentle boost without running.",
      ],
      beginnerTip:
        "You do not need to run! A steady incline walk is one of the best low-impact habits for beginners.",
      cornerAlternative: "15-minute outdoor brisk walk around your block.",
      source: "local",
    };
  }

  if (lower.includes("chest") || lower.includes("press")) {
    return {
      name: "Chest Press Machine",
      imageUrl: EXERCISE_IMAGES.chestPress,
      steps: [
        "Adjust the seat so the handles align with the middle of your chest.",
        "Keep your shoulder blades pressed flat against the backrest.",
        "Push forward smoothly without locking your elbows hard.",
      ],
      beginnerTip:
        "Choose a light weight for your first 10 reps so you can focus on smooth control.",
      cornerAlternative: "Wall Push-Ups or Incline Desk Push-Ups.",
      source: "local",
    };
  }

  if (lower.includes("leg press")) {
    return {
      name: "Leg Press Machine",
      imageUrl: EXERCISE_IMAGES.legPress,
      steps: [
        "Place your feet shoulder-width apart in the middle of the platform.",
        "Release the side safety handles before bending your knees.",
        "Push through your heels and keep a slight bend at the top.",
      ],
      beginnerTip:
        "Never lock your knees completely straight at the top of the rep.",
      cornerAlternative: "Bodyweight Chair Squats.",
      source: "local",
    };
  }

  return {
    name: query.trim() || "Beginner Gym Machine",
    imageUrl: getExerciseImageUrl(query),
    steps: [
      "Adjust the seat height first so handles line up with your chest or shoulders.",
      "Set the pin to the lightest weight to test the motion for 5 reps.",
      "Control the weight back slowly—avoid letting the stack slam.",
    ],
    beginnerTip:
      "Every experienced lifter in the gym was confused by machines on Day 1. Take 10 seconds to read the diagram sticker on the frame.",
    cornerAlternative: "Grab two light dumbbells and train in a quiet corner.",
    source: "local",
  };
}

export const INITIAL_STATE: RepMateState = {
  userName: "You",
  profileCompleted: false,
  heightCm: 170,
  weightKg: 68,
  beginnerLevel: "brand_new",
  dayNumber: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  points: 185,
  streakDays: 4,
  restPassesUsed: 0,
  comboMultiplier: 1.5,
  soundEnabled: true,
  waterLiters: 2,
  dailyCalories: 0,
  location: "gym",
  minutes: 15,
  energy: "okay",
  quote: "Rome wasn't built in a day—every small rep moves you forward.",
  plan: null,
  yesterdaySummary: null,
  workoutHistory: [],
  habits: [
    {
      id: "walk10",
      label: "10-Min Evening Walk",
      sublabel: "Post-meal or outdoor stroll",
      points: 15,
      done: false,
    },
    {
      id: "water",
      label: "5L Daily Water Goal",
      sublabel: "Tap the 5L tracker below to log liters",
      points: 20,
      done: false,
    },
    {
      id: "stretch",
      label: "5-Min Desk / Room Stretch",
      sublabel: "Neck, back & shoulders",
      points: 10,
      done: false,
    },
    {
      id: "meal",
      label: "Home-Cooked Meal Check",
      sublabel: "Log 1 meal for a simple protein tip",
      points: 15,
      done: false,
    },
  ],
  mysteryClaimedToday: false,
  unlockedBadges: ["Day 1 Starter", "Walk Champion"],
  squadBossTarget: 1000,
  squadMembers: [
    {
      id: "you",
      name: "You",
      city: "Bengaluru",
      avatar: "YO",
      points: 185,
      status: "Active today",
    },
    {
      id: "aarav",
      name: "Aarav",
      city: "Delhi",
      avatar: "AA",
      points: 240,
      status: "Did 20m walk 1h ago",
    },
    {
      id: "priya",
      name: "Priya",
      city: "Pune",
      avatar: "PR",
      points: 210,
      status: "Corner dumbbell set",
    },
    {
      id: "kabir",
      name: "Kabir",
      city: "Mumbai",
      avatar: "KB",
      points: 145,
      status: "Exam week • Rest Pass",
    },
  ],
  skipHistory: [],
  lastMealFeedback: null,
  activityLog: [
    { id: "a1", text: "2L Water Logged", points: 10, time: "Earlier today" },
    { id: "a2", text: "15-Min Room Flow", points: 45, time: "Yesterday" },
  ],
};
