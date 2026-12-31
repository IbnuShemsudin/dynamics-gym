export const DAYS = [
  { key: "mon", short: "Mon", label: "Monday" },
  { key: "tue", short: "Tue", label: "Tuesday" },
  { key: "wed", short: "Wed", label: "Wednesday" },
  { key: "thu", short: "Thu", label: "Thursday" },
  { key: "fri", short: "Fri", label: "Friday" },
  { key: "sat", short: "Sat", label: "Saturday" },
  { key: "sun", short: "Sun", label: "Sunday" },
];

export const CATEGORIES = ["All", "Strength", "HIIT", "Cardio", "Boxing", "Mobility"];

export const CLASSES_DATA = [
  { id: "c1", day: "mon", time: "06:30 AM", title: "Morning Power Lift", category: "Strength", trainer: "Coach Dawit", duration: 60, level: "Intermediate", room: "Main Iron Floor", spotsLeft: 4, capacity: 16, kcal: 480 },
  { id: "c2", day: "mon", time: "09:00 AM", title: "MetCon Burn", category: "HIIT", trainer: "Coach Sara", duration: 45, level: "All Levels", room: "Studio A", spotsLeft: 6, capacity: 20, kcal: 560 },
  { id: "c3", day: "mon", time: "05:30 PM", title: "Boxing Conditioning", category: "Boxing", trainer: "Coach Yonas", duration: 50, level: "All Levels", room: "Combat Zone", spotsLeft: 3, capacity: 14, kcal: 620 },
  { id: "c4", day: "mon", time: "07:00 PM", title: "Evening Core & Stretch", category: "Mobility", trainer: "Coach Meron", duration: 45, level: "Beginner", room: "Recovery Studio", spotsLeft: 9, capacity: 18, kcal: 210 },

  { id: "c5", day: "tue", time: "07:00 AM", title: "Sprint & Row Intervals", category: "Cardio", trainer: "Coach Sara", duration: 45, level: "Intermediate", room: "Cardio Deck", spotsLeft: 7, capacity: 18, kcal: 540 },
  { id: "c6", day: "tue", time: "12:15 PM", title: "Express Upper Strength", category: "Strength", trainer: "Coach Dawit", duration: 45, level: "All Levels", room: "Main Iron Floor", spotsLeft: 5, capacity: 14, kcal: 390 },
  { id: "c7", day: "tue", time: "06:00 PM", title: "Tabata Inferno", category: "HIIT", trainer: "Coach Abel", duration: 40, level: "Advanced", room: "Studio A", spotsLeft: 2, capacity: 18, kcal: 590 },

  { id: "c8", day: "wed", time: "06:30 AM", title: "Lower Body Foundations", category: "Strength", trainer: "Coach Dawit", duration: 60, level: "All Levels", room: "Main Iron Floor", spotsLeft: 6, capacity: 16, kcal: 470 },
  { id: "c9", day: "wed", time: "05:30 PM", title: "Heavy Bag Blitz", category: "Boxing", trainer: "Coach Yonas", duration: 50, level: "Intermediate", room: "Combat Zone", spotsLeft: 4, capacity: 14, kcal: 640 },
  { id: "c10", day: "wed", time: "07:00 PM", title: "Hip & Spine Mobility", category: "Mobility", trainer: "Coach Meron", duration: 45, level: "Beginner", room: "Recovery Studio", spotsLeft: 10, capacity: 18, kcal: 190 },

  { id: "c11", day: "thu", time: "07:00 AM", title: "Sweat Lab HIIT", category: "HIIT", trainer: "Coach Abel", duration: 45, level: "All Levels", room: "Studio A", spotsLeft: 5, capacity: 20, kcal: 550 },
  { id: "c12", day: "thu", time: "05:30 PM", title: "Endurance Engine", category: "Cardio", trainer: "Coach Sara", duration: 50, level: "Intermediate", room: "Cardio Deck", spotsLeft: 8, capacity: 18, kcal: 510 },
  { id: "c13", day: "thu", time: "07:00 PM", title: "Hypertrophy Club", category: "Strength", trainer: "Coach Dawit", duration: 60, level: "Intermediate", room: "Main Iron Floor", spotsLeft: 3, capacity: 12, kcal: 430 },

  { id: "c14", day: "fri", time: "06:30 AM", title: "Friday Full-Body Grind", category: "HIIT", trainer: "Coach Abel", duration: 50, level: "All Levels", room: "Studio A", spotsLeft: 6, capacity: 20, kcal: 580 },
  { id: "c15", day: "fri", time: "05:30 PM", title: "Padwork & Footwork", category: "Boxing", trainer: "Coach Yonas", duration: 55, level: "All Levels", room: "Combat Zone", spotsLeft: 4, capacity: 14, kcal: 610 },

  { id: "c16", day: "sat", time: "08:30 AM", title: "Weekend Athletic Flow", category: "Mobility", trainer: "Coach Meron", duration: 50, level: "All Levels", room: "Recovery Studio", spotsLeft: 7, capacity: 18, kcal: 240 },
  { id: "c17", day: "sat", time: "10:00 AM", title: "Team Strength Circuit", category: "Strength", trainer: "Coach Dawit", duration: 60, level: "All Levels", room: "Main Iron Floor", spotsLeft: 5, capacity: 20, kcal: 510 },
  { id: "c18", day: "sat", time: "04:00 PM", title: "Cardio Kickbox", category: "Cardio", trainer: "Coach Yonas", duration: 45, level: "All Levels", room: "Combat Zone", spotsLeft: 9, capacity: 18, kcal: 530 },

  { id: "c19", day: "sun", time: "09:30 AM", title: "Active Recovery & Breath", category: "Mobility", trainer: "Coach Meron", duration: 60, level: "Beginner", room: "Recovery Studio", spotsLeft: 11, capacity: 20, kcal: 170 },
  { id: "c20", day: "sun", time: "11:00 AM", title: "Sunday Sweat Session", category: "HIIT", trainer: "Coach Sara", duration: 45, level: "All Levels", room: "Studio A", spotsLeft: 8, capacity: 20, kcal: 520 },
];

export const COACHES = [
  { name: "Coach Dawit", role: "Head of Strength", specialty: "Powerlifting & Hypertrophy", experience: "8 yrs" },
  { name: "Coach Sara", role: "Conditioning Lead", specialty: "HIIT & Metabolic Training", experience: "6 yrs" },
  { name: "Coach Yonas", role: "Boxing Coach", specialty: "Striking & Conditioning", experience: "7 yrs" },
  { name: "Coach Meron", role: "Mobility Specialist", specialty: "Recovery, Core & Flexibility", experience: "5 yrs" },
];

export const PROGRAMS = [
  {
    id: "full-body",
    title: "Full-Body Strength",
    level: "Beginner",
    duration: "45 min",
    kcal: "360 kcal",
    description: "Balanced compound movements to build base strength.",
    exercises: [
      { id: "fb1", name: "Goblet Squat", sets: "3 × 12", rest: "60s" },
      { id: "fb2", name: "Push-Ups (or Incline)", sets: "3 × 10–12", rest: "60s" },
      { id: "fb3", name: "Dumbbell Romanian Deadlift", sets: "3 × 12", rest: "60s" },
      { id: "fb4", name: "Seated Cable Row", sets: "3 × 12", rest: "60s" },
      { id: "fb5", name: "Overhead Dumbbell Press", sets: "3 × 10", rest: "60s" },
      { id: "fb6", name: "Plank Hold", sets: "3 × 40s", rest: "45s" },
    ],
  },
  {
    id: "push-day",
    title: "Push Power",
    level: "Intermediate",
    duration: "55 min",
    kcal: "420 kcal",
    description: "Upper-body pressing focused on hypertrophy and control.",
    exercises: [
      { id: "pd1", name: "Barbell Bench Press", sets: "4 × 8", rest: "90s" },
      { id: "pd2", name: "Incline Dumbbell Press", sets: "3 × 10", rest: "75s" },
      { id: "pd3", name: "Seated Shoulder Press", sets: "3 × 10", rest: "75s" },
      { id: "pd4", name: "Cable Lateral Raise", sets: "3 × 15", rest: "45s" },
      { id: "pd5", name: "Tricep Rope Pushdown", sets: "3 × 12", rest: "60s" },
    ],
  },
  {
    id: "hiit-burn",
    title: "HIIT Conditioning Burn",
    level: "All Levels",
    duration: "30 min",
    kcal: "490 kcal",
    description: "High-intensity intervals to boost stamina and burn fat.",
    exercises: [
      { id: "hb1", name: "Jumping Jacks Warm-Up", sets: "2 × 45s", rest: "30s" },
      { id: "hb2", name: "Kettlebell Swings", sets: "4 × 40s", rest: "20s" },
      { id: "hb3", name: "Mountain Climbers", sets: "4 × 40s", rest: "20s" },
      { id: "hb4", name: "Burpees", sets: "4 × 30s", rest: "30s" },
      { id: "hb5", name: "Rowing Sprint", sets: "4 × 250m", rest: "45s" },
    ],
  },
  {
    id: "leg-day",
    title: "Leg Day Builder",
    level: "Intermediate",
    duration: "60 min",
    kcal: "510 kcal",
    description: "Complete lower-body strength and glute development.",
    exercises: [
      { id: "ld1", name: "Barbell Back Squat", sets: "4 × 8", rest: "120s" },
      { id: "ld2", name: "Walking Lunges", sets: "3 × 12/leg", rest: "75s" },
      { id: "ld3", name: "Leg Press", sets: "3 × 12", rest: "90s" },
      { id: "ld4", name: "Hamstring Curl", sets: "3 × 15", rest: "60s" },
      { id: "ld5", name: "Standing Calf Raise", sets: "4 × 15", rest: "45s" },
    ],
  },
];

export const TIMER_PRESETS = [30, 45, 60, 90, 120, 180];

export const SHOWCASE_PLANS = [
  {
    _id: "essential",
    name: "Essential",
    price: 2500,
    currency: "ETB",
    duration: 1,
    durationUnit: "month",
    description: "Full access to gym floor, cardio deck, and locker rooms.",
    features: [
      "Full gym floor & free weights",
      "Cardio & conditioning zone",
      "Locker room & showers",
      "Mobile workout tools",
    ],
  },
  {
    _id: "premium",
    name: "Premium",
    price: 4000,
    currency: "ETB",
    duration: 1,
    durationUnit: "month",
    popular: true,
    description: "Our most popular plan with unlimited group classes & coaching check-ins.",
    features: [
      "Everything in Essential",
      "Unlimited group classes",
      "Monthly body composition check",
      "Priority trainer booking",
    ],
  },
  {
    _id: "vip",
    name: "Elite Coaching",
    price: 7500,
    currency: "ETB",
    duration: 1,
    durationUnit: "month",
    description: "1-on-1 personal training tailored to your exact fitness goals.",
    features: [
      "Everything in Premium",
      "8 personal training sessions/mo",
      "Custom nutrition & macro plan",
      "Dedicated coach support",
    ],
  },
];

export const getTodayKey = () => {
  const map = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return map[new Date().getDay()] || "mon";
};
