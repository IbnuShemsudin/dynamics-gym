import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react";

import PublicNavbar from "../../components/public/PublicNavbar";

const PROGRAMS = [
  {
    id: "full-body",
    title: "Full-Body Strength",
    level: "Beginner",
    duration: "45 min",
    kcal: "360 kcal",
    description: "Balanced compound movements to build base strength and confidence.",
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
    title: "Push Power (Chest / Shoulders / Tris)",
    level: "Intermediate",
    duration: "55 min",
    kcal: "420 kcal",
    description: "Classic upper-body pressing workout focused on hypertrophy and control.",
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
    description: "High-intensity intervals to boost cardio capacity and burn fat fast.",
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
    description: "Complete lower-body strength and glute/hamstring development.",
    exercises: [
      { id: "ld1", name: "Barbell Back Squat", sets: "4 × 8", rest: "120s" },
      { id: "ld2", name: "Walking Lunges", sets: "3 × 12/leg", rest: "75s" },
      { id: "ld3", name: "Leg Press", sets: "3 × 12", rest: "90s" },
      { id: "ld4", name: "Hamstring Curl", sets: "3 × 15", rest: "60s" },
      { id: "ld5", name: "Standing Calf Raise", sets: "4 × 15", rest: "45s" },
    ],
  },
];

const TIMER_PRESETS = [30, 45, 60, 90, 120, 180];

const readCompleted = () => {
  try {
    const raw = JSON.parse(localStorage.getItem("dynamics_workout_done") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const playChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Audio optional
  }
};

const Workouts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = ["programs", "timer", "calculator"].includes(
    searchParams.get("tab")
  )
    ? searchParams.get("tab")
    : "programs";
  const [tab, setTabState] = useState(initialTab);

  const setTab = (next) => {
    setTabState(next);
    setSearchParams(next === "programs" ? {} : { tab: next }, { replace: true });
  };

  // Workout checklist state
  const [expandedId, setExpandedId] = useState("full-body");
  const [completed, setCompleted] = useState(readCompleted);

  // Rest Timer state
  const [duration, setDuration] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const chimePlayedRef = useRef(false);

  // BMI & Macro calculator state (Male / Female only)
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("25");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("72");
  const [activity, setActivity] = useState("1.55");
  const [goal, setGoal] = useState("maintain");

  useEffect(() => {
    if (!running) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (!chimePlayedRef.current) {
            chimePlayedRef.current = true;
            playChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running]);

  const toggleExercise = (exId) => {
    setCompleted((prev) => {
      const next = prev.includes(exId)
        ? prev.filter((id) => id !== exId)
        : [...prev, exId];
      try {
        localStorage.setItem("dynamics_workout_done", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetProgram = (program) => {
    const ids = new Set(program.exercises.map((e) => e.id));
    setCompleted((prev) => {
      const next = prev.filter((id) => !ids.has(id));
      try {
        localStorage.setItem("dynamics_workout_done", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const selectPreset = (sec) => {
    setRunning(false);
    chimePlayedRef.current = false;
    setDuration(sec);
    setSecondsLeft(sec);
  };

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const metrics = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    const a = Number(age);
    const act = Number(activity);

    if (!h || !w || !a || h <= 0 || w <= 0 || a <= 0) return null;

    const hm = h / 100;
    const bmi = w / (hm * hm);

    let bmiCategory = "Healthy";
    let bmiColor = "text-emerald-400";
    if (bmi < 18.5) {
      bmiCategory = "Underweight";
      bmiColor = "text-blue-400";
    } else if (bmi >= 25 && bmi < 30) {
      bmiCategory = "Overweight";
      bmiColor = "text-amber-400";
    } else if (bmi >= 30) {
      bmiCategory = "Obese";
      bmiColor = "text-rose-400";
    }

    // Mifflin-St Jeor BMR
    const bmr =
      gender === "male"
        ? 10 * w + 6.25 * h - 5 * a + 5
        : 10 * w + 6.25 * h - 5 * a - 161;

    const tdee = bmr * act;
    const calories = Math.round(
      goal === "cut" ? tdee - 450 : goal === "bulk" ? tdee + 350 : tdee
    );

    const protein = Math.round(w * (goal === "cut" ? 2.0 : 1.8));
    const fats = Math.round((calories * 0.25) / 9);
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fats * 9) / 4));

    return {
      bmi: bmi.toFixed(1),
      bmiCategory,
      bmiColor,
      calories,
      protein,
      carbs,
      fats,
    };
  }, [gender, age, height, weight, activity, goal]);

  const progressRatio = duration > 0 ? secondsLeft / duration : 0;
  const ringRadius = 88;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  const tabs = [
    { key: "programs", label: "Workouts", icon: Dumbbell },
    { key: "timer", label: "Rest Timer", icon: Timer },
    { key: "calculator", label: "BMI & Macros", icon: Calculator },
  ];

  return (
    <div className="min-h-screen bg-[#111318] text-white">
      <PublicNavbar />

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pt-28">
        {/* Header */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6500]/25 bg-[#ff6500]/10 px-3 py-1 text-[11px] font-semibold text-[#ff8133]">
            <Dumbbell size={12} />
            Training Toolkit
          </span>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Workouts &amp; Tools
          </h1>
          <p className="mt-1.5 max-w-lg text-sm text-zinc-400">
            Track curated workouts, time your rest sets between lifts, and
            calculate your daily calories &amp; macros right on the gym floor.
          </p>
        </div>

        {/* Segmented App Tabs */}
        <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.06] bg-[#161920] p-1.5">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-semibold transition active:scale-[0.98] sm:text-sm ${
                  active
                    ? "bg-[#ff6500] text-white shadow-lg shadow-orange-500/20"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={16} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= PROGRAMS TAB ================= */}
        {tab === "programs" && (
          <div className="mt-6 space-y-4">
            {PROGRAMS.map((program) => {
              const isOpen = expandedId === program.id;
              const doneCount = program.exercises.filter((e) =>
                completed.includes(e.id)
              ).length;
              const pct = Math.round((doneCount / program.exercises.length) * 100);

              return (
                <div
                  key={program.id}
                  className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d2027]"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? "" : program.id)}
                    className="flex w-full items-start justify-between gap-4 p-5 text-left transition hover:bg-white/[0.02]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#ff6500]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ff8133]">
                          {program.level}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                          <Clock size={12} /> {program.duration}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                          <Flame size={12} className="text-[#ff6500]" /> {program.kcal}
                        </span>
                      </div>

                      <h2 className="mt-2.5 text-base font-bold text-white">
                        {program.title}
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        {program.description}
                      </p>

                      <div className="mt-3.5 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-zinc-400">
                          {doneCount}/{program.exercises.length} done
                        </span>
                      </div>
                    </div>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-zinc-400">
                      {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-white/[0.06] bg-[#161920] p-4 sm:p-5">
                      <div className="space-y-2.5">
                        {program.exercises.map((exercise) => {
                          const isDone = completed.includes(exercise.id);
                          return (
                            <button
                              key={exercise.id}
                              type="button"
                              onClick={() => toggleExercise(exercise.id)}
                              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99] ${
                                isDone
                                  ? "border-emerald-500/25 bg-emerald-500/[0.07]"
                                  : "border-white/[0.06] bg-[#1d2027] hover:border-white/[0.12]"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                                    isDone
                                      ? "border-emerald-500 bg-emerald-500 text-white"
                                      : "border-white/20 bg-white/[0.03]"
                                  }`}
                                >
                                  {isDone && <Check size={14} strokeWidth={3} />}
                                </span>
                                <span
                                  className={`truncate text-sm font-medium ${
                                    isDone
                                      ? "text-zinc-400 line-through"
                                      : "text-white"
                                  }`}
                                >
                                  {exercise.name}
                                </span>
                              </div>
                              <div className="shrink-0 text-right">
                                <p className="text-xs font-semibold text-[#ff8133]">
                                  {exercise.sets}
                                </p>
                                <p className="text-[10px] text-zinc-500">
                                  Rest {exercise.rest}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {doneCount > 0 && (
                        <button
                          type="button"
                          onClick={() => resetProgram(program)}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
                        >
                          <RotateCcw size={13} />
                          Reset checklist
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ================= REST TIMER TAB ================= */}
        {tab === "timer" && (
          <div className="mt-6 rounded-2xl border border-white/[0.06] bg-[#1d2027] p-6 text-center sm:p-10">
            {/* Presets */}
            <div className="no-scrollbar flex justify-start gap-2 overflow-x-auto pb-2 sm:justify-center">
              {TIMER_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => selectPreset(sec)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    duration === sec
                      ? "border-[#ff6500]/50 bg-[#ff6500]/15 text-[#ff8133]"
                      : "border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  {sec >= 60 ? `${sec / 60}m${sec % 60 ? ` ${sec % 60}s` : ""}` : `${sec}s`}
                </button>
              ))}
            </div>

            {/* Progress Ring */}
            <div className="relative mx-auto my-8 flex h-[210px] w-[210px] items-center justify-center">
              <svg className="-rotate-90" width="210" height="210">
                <circle
                  cx="105"
                  cy="105"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="12"
                />
                <circle
                  cx="105"
                  cy="105"
                  r={ringRadius}
                  fill="none"
                  stroke={secondsLeft === 0 ? "#10b981" : "#ff6500"}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-4xl font-black tracking-tight text-white">
                  {formatTimer(secondsLeft)}
                </span>
                <span className="mt-1 text-xs font-medium text-zinc-500">
                  {secondsLeft === 0
                    ? "Rest complete!"
                    : running
                    ? "Resting..."
                    : "Ready"}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  chimePlayedRef.current = false;
                  setSecondsLeft(duration);
                }}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition hover:text-white active:scale-95"
                aria-label="Reset timer"
              >
                <RotateCcw size={18} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) {
                    setSecondsLeft(duration);
                  }
                  chimePlayedRef.current = false;
                  setRunning((prev) => !prev);
                }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#ff6500] px-8 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#ff8133] active:scale-95"
              >
                {running ? <Pause size={18} /> : <Play size={18} />}
                {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSecondsLeft((prev) => prev + 15);
                  setDuration((prev) => Math.max(prev, secondsLeft + 15));
                }}
                className="flex h-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-xs font-bold text-zinc-300 transition hover:text-white active:scale-95"
              >
                +15s
              </button>
            </div>
          </div>
        )}

        {/* ================= BMI & MACROS TAB ================= */}
        {tab === "calculator" && (
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Inputs */}
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6 lg:col-span-3">
              <h2 className="text-base font-bold text-white">Your Body Metrics</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Uses the Mifflin-St Jeor equation for daily estimates.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Gender
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ["male", "Male"],
                      ["female", "Female"],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setGender(val)}
                        className={`h-10 rounded-xl border text-xs font-semibold transition ${
                          gender === val
                            ? "border-[#ff6500]/50 bg-[#ff6500]/15 text-[#ff8133]"
                            : "border-white/[0.07] bg-[#15171c] text-zinc-400 hover:text-white"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Age (years)
                  </span>
                  <input
                    type="number"
                    min="12"
                    max="100"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="input-style h-11 py-0"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Height (cm)
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="250"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="input-style h-11 py-0"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Weight (kg)
                  </span>
                  <input
                    type="number"
                    min="30"
                    max="300"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="input-style h-11 py-0"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Goal
                  </span>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="input-style h-11 py-0"
                  >
                    <option value="cut">Fat Loss (-450 kcal)</option>
                    <option value="maintain">Maintain</option>
                    <option value="bulk">Lean Bulk (+350 kcal)</option>
                  </select>
                </label>

                <label className="col-span-2 block">
                  <span className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                    Activity Level
                  </span>
                  <select
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    className="input-style h-11 py-0"
                  >
                    <option value="1.2">Sedentary (desk job, minimal exercise)</option>
                    <option value="1.375">Lightly active (1–3 workouts/week)</option>
                    <option value="1.55">Moderately active (3–5 workouts/week)</option>
                    <option value="1.725">Very active (6–7 workouts/week)</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Results */}
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 sm:p-6 lg:col-span-2">
              <h2 className="text-base font-bold text-white">Daily Targets</h2>

              {!metrics ? (
                <p className="mt-6 text-xs text-zinc-500">
                  Enter valid age, height, and weight values to see your results.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-white/[0.06] bg-[#15171c] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      BMI Score
                    </p>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">
                        {metrics.bmi}
                      </span>
                      <span className={`text-xs font-bold ${metrics.bmiColor}`}>
                        {metrics.bmiCategory}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#ff6500]/25 bg-[#ff6500]/10 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#ff8133]">
                      Target Calories
                    </p>
                    <p className="mt-1 text-3xl font-black text-white">
                      {metrics.calories.toLocaleString()}{" "}
                      <span className="text-sm font-semibold text-zinc-300">
                        kcal/day
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <MacroCard label="Protein" value={`${metrics.protein}g`} accent="text-emerald-400" />
                    <MacroCard label="Carbs" value={`${metrics.carbs}g`} accent="text-blue-400" />
                    <MacroCard label="Fats" value={`${metrics.fats}g`} accent="text-amber-400" />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const MacroCard = ({ label, value, accent }) => (
  <div className="rounded-xl border border-white/[0.06] bg-[#15171c] p-3 text-center">
    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
      {label}
    </p>
    <p className={`mt-1 text-base font-black ${accent}`}>{value}</p>
  </div>
);

export default Workouts;
