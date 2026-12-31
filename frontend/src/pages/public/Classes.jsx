import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  Clock,
  Dumbbell,
  Flame,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";

import PublicNavbar from "../../components/public/PublicNavbar";

const DAYS = [
  { key: "mon", short: "Mon", label: "Monday" },
  { key: "tue", short: "Tue", label: "Tuesday" },
  { key: "wed", short: "Wed", label: "Wednesday" },
  { key: "thu", short: "Thu", label: "Thursday" },
  { key: "fri", short: "Fri", label: "Friday" },
  { key: "sat", short: "Sat", label: "Saturday" },
  { key: "sun", short: "Sun", label: "Sunday" },
];

const CATEGORIES = ["All", "Strength", "HIIT", "Cardio", "Boxing", "Mobility"];

const CLASSES_DATA = [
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

const COACHES = [
  { name: "Coach Dawit", role: "Head of Strength", specialty: "Powerlifting & Hypertrophy", experience: "8 yrs" },
  { name: "Coach Sara", role: "Conditioning Lead", specialty: "HIIT & Metabolic Training", experience: "6 yrs" },
  { name: "Coach Yonas", role: "Boxing Coach", specialty: "Striking & Conditioning", experience: "7 yrs" },
  { name: "Coach Meron", role: "Mobility Specialist", specialty: "Recovery, Core & Flexibility", experience: "5 yrs" },
];

const LEVEL_STYLES = {
  Beginner: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "All Levels": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Intermediate: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Advanced: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

const getTodayKey = () => {
  const map = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return map[new Date().getDay()] || "mon";
};

const readSavedIds = () => {
  try {
    const raw = JSON.parse(localStorage.getItem("dynamics_saved_classes") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

const Classes = () => {
  const [selectedDay, setSelectedDay] = useState(getTodayKey);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedIds);

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("dynamics_saved_classes", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const visibleClasses = useMemo(() => {
    return CLASSES_DATA.filter((item) => {
      if (showSavedOnly) return savedIds.includes(item.id);
      const matchesDay = item.day === selectedDay;
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      return matchesDay && matchesCategory;
    });
  }, [selectedDay, selectedCategory, showSavedOnly, savedIds]);

  const activeDayMeta = DAYS.find((d) => d.key === selectedDay);

  return (
    <div className="min-h-screen bg-[#111318] text-white">
      <PublicNavbar />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pt-28">
        {/* App Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6500]/25 bg-[#ff6500]/10 px-3 py-1 text-[11px] font-semibold text-[#ff8133]">
              <CalendarDays size={12} />
              Weekly Schedule
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Group Classes
            </h1>
            <p className="mt-1.5 max-w-lg text-sm text-zinc-400">
              Explore daily sessions led by certified Dynamics coaches. Bookmark
              your favorites to plan your training week.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSavedOnly((prev) => !prev)}
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
              showSavedOnly
                ? "border-[#ff6500]/40 bg-[#ff6500]/15 text-[#ff8133]"
                : "border-white/[0.08] bg-[#1d2027] text-zinc-300 hover:border-white/[0.16]"
            }`}
          >
            <Bookmark
              size={14}
              className={showSavedOnly ? "fill-[#ff8133]" : ""}
            />
            Saved ({savedIds.length})
          </button>
        </div>

        {/* Day Selector Strip */}
        {!showSavedOnly && (
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {DAYS.map((day) => {
              const active = day.key === selectedDay;
              const isToday = day.key === getTodayKey();
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDay(day.key)}
                  className={`flex min-w-[68px] shrink-0 flex-col items-center rounded-2xl border px-3 py-3 text-center transition active:scale-95 ${
                    active
                      ? "border-[#ff6500]/50 bg-[#ff6500] text-white shadow-lg shadow-orange-500/20"
                      : "border-white/[0.06] bg-[#1d2027] text-zinc-400 hover:border-white/[0.14] hover:text-white"
                  }`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    {day.short}
                  </span>
                  {isToday && (
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 rounded-full ${
                        active ? "bg-white" : "bg-[#ff6500]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Category Pills */}
        {!showSavedOnly && (
          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-[#ff6500]/40 bg-[#ff6500]/15 text-[#ff8133]"
                      : "border-white/[0.06] bg-white/[0.025] text-zinc-400 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Schedule List */}
        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            {showSavedOnly
              ? `${visibleClasses.length} Saved Class${visibleClasses.length === 1 ? "" : "es"}`
              : `${activeDayMeta?.label} · ${visibleClasses.length} Session${visibleClasses.length === 1 ? "" : "s"}`}
          </p>

          {visibleClasses.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1d2027] px-6 py-14 text-center">
              <Sparkles size={26} className="mx-auto text-zinc-600" />
              <p className="mt-3 text-sm font-semibold text-white">
                {showSavedOnly
                  ? "No saved classes yet"
                  : "No classes match this filter"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {showSavedOnly
                  ? "Tap the bookmark icon on any class to build your weekly plan."
                  : "Try selecting another category or day."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowSavedOnly(false);
                  setSelectedCategory("All");
                }}
                className="mt-4 rounded-xl bg-[#ff6500] px-4 py-2 text-xs font-bold text-white"
              >
                Show full schedule
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleClasses.map((item) => {
                const isSaved = savedIds.includes(item.id);
                const fillPct = Math.min(
                  100,
                  Math.round(((item.capacity - item.spotsLeft) / item.capacity) * 100)
                );

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 transition hover:border-[#ff6500]/30"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-[#ff6500]/10 px-2.5 py-1 text-[11px] font-bold text-[#ff8133]">
                              {item.time}
                            </span>
                            {showSavedOnly && (
                              <span className="rounded-lg bg-white/[0.06] px-2 py-1 text-[10px] font-semibold uppercase text-zinc-400">
                                {item.day}
                              </span>
                            )}
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                LEVEL_STYLES[item.level] || LEVEL_STYLES["All Levels"]
                              }`}
                            >
                              {item.level}
                            </span>
                          </div>
                          <h3 className="mt-3 text-base font-bold text-white">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {item.trainer} · {item.category}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSave(item.id)}
                          aria-label={isSaved ? "Remove bookmark" : "Save class"}
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition active:scale-90 ${
                            isSaved
                              ? "border-[#ff6500]/40 bg-[#ff6500]/15 text-[#ff8133]"
                              : "border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-white"
                          }`}
                        >
                          {isSaved ? <Check size={17} /> : <Bookmark size={16} />}
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={13} className="text-zinc-500" />
                          {item.duration} min
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Flame size={13} className="text-[#ff6500]" />
                          ~{item.kcal} kcal
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-zinc-500" />
                          {item.room}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-white/[0.05] pt-3.5">
                      <div className="mb-1.5 flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-zinc-400">
                          <Users size={12} />
                          {item.spotsLeft} spots left
                        </span>
                        <span className="font-medium text-zinc-500">
                          {fillPct}% full
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className={`h-full rounded-full ${
                            item.spotsLeft <= 3 ? "bg-rose-500" : "bg-[#ff6500]"
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Coaches Showcase */}
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Meet Our Coaches</h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Dedicated specialists guiding every session
              </p>
            </div>
            <Link
              to="/membership"
              className="hidden items-center gap-1 text-xs font-semibold text-[#ff6500] hover:text-[#ff8133] sm:inline-flex"
            >
              Join to book
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {COACHES.map((coach) => (
              <div
                key={coach.name}
                className="min-w-[230px] shrink-0 rounded-2xl border border-white/[0.06] bg-[#1d2027] p-5 lg:min-w-0"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff7b24] to-[#c94700] text-sm font-black text-white shadow-lg shadow-orange-500/15">
                  <Dumbbell size={20} />
                </div>
                <h3 className="mt-4 text-sm font-bold text-white">{coach.name}</h3>
                <p className="text-xs font-medium text-[#ff8133]">{coach.role}</p>
                <p className="mt-2 text-xs text-zinc-400">{coach.specialty}</p>
                <span className="mt-3 inline-flex rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-semibold text-zinc-400">
                  {coach.experience} experience
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#ff6500]/25 bg-gradient-to-r from-[#ff6500]/12 via-[#1d2027] to-[#1d2027] p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-white">
              Ready to train with us?
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              All group classes are included with Dynamics Premium memberships.
            </p>
          </div>
          <Link
            to="/membership"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#ff6500] px-5 text-xs font-bold text-white transition hover:bg-[#ff8133]"
          >
            View Plans
            <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Classes;
