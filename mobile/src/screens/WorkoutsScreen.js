import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import Svg, { Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";

import { PROGRAMS, TIMER_PRESETS } from "../data/gymData";
import { colors } from "../theme/colors";

const DONE_KEY = "dynamics_workout_done";

export default function WorkoutsScreen({ route }) {
  const [tab, setTab] = useState(route?.params?.tab || "programs");

  // Workouts checklist
  const [expandedId, setExpandedId] = useState("full-body");
  const [completed, setCompleted] = useState([]);

  // Rest timer
  const [duration, setDuration] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(false);

  // BMI & Macros (Male / Female only)
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("25");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("72");
  const [activity, setActivity] = useState("1.55");
  const [goal, setGoal] = useState("maintain");

  useEffect(() => {
    if (route?.params?.tab) {
      setTab(route.params.tab);
    }
  }, [route?.params?.tab]);

  useEffect(() => {
    AsyncStorage.getItem(DONE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setCompleted(parsed);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const toggleExercise = (exId) => {
    Haptics.selectionAsync().catch(() => {});
    setCompleted((prev) => {
      const next = prev.includes(exId) ? prev.filter((x) => x !== exId) : [...prev, exId];
      AsyncStorage.setItem(DONE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const resetProgram = (program) => {
    const ids = new Set(program.exercises.map((e) => e.id));
    setCompleted((prev) => {
      const next = prev.filter((x) => !ids.has(x));
      AsyncStorage.setItem(DONE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const selectPreset = (sec) => {
    Haptics.selectionAsync().catch(() => {});
    setRunning(false);
    setDuration(sec);
    setSecondsLeft(sec);
  };

  const formatTimer = (sec) =>
    `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  const metrics = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    const a = Number(age);
    const act = Number(activity);
    if (!h || !w || !a || h <= 0 || w <= 0 || a <= 0) return null;

    const bmi = w / ((h / 100) * (h / 100));
    let category = "Healthy";
    let color = colors.emerald;
    if (bmi < 18.5) {
      category = "Underweight";
      color = colors.blue;
    } else if (bmi >= 25 && bmi < 30) {
      category = "Overweight";
      color = colors.amber;
    } else if (bmi >= 30) {
      category = "Obese";
      color = colors.rose;
    }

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

    return { bmi: bmi.toFixed(1), category, color, calories, protein, carbs, fats };
  }, [gender, age, height, weight, activity, goal]);

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - (duration > 0 ? secondsLeft / duration : 0));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>TRAINING TOOLKIT</Text>
        <Text style={styles.title}>Workouts &amp; Tools</Text>

        {/* Segmented Control */}
        <View style={styles.segment}>
          {[
            { key: "programs", label: "Workouts", icon: "barbell" },
            { key: "timer", label: "Timer", icon: "timer" },
            { key: "calculator", label: "BMI", icon: "calculator" },
          ].map((item) => {
            const active = tab === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.segBtn, active && styles.segBtnActive]}
                onPress={() => setTab(item.key)}
                activeOpacity={0.85}
              >
                <Ionicons
                  name={item.icon}
                  size={15}
                  color={active ? "#fff" : colors.muted}
                />
                <Text style={[styles.segText, active && { color: "#fff" }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* WORKOUTS */}
        {tab === "programs" &&
          PROGRAMS.map((program) => {
            const open = expandedId === program.id;
            const doneCount = program.exercises.filter((e) => completed.includes(e.id)).length;
            const pct = Math.round((doneCount / program.exercises.length) * 100);
            return (
              <View key={program.id} style={styles.card}>
                <TouchableOpacity
                  onPress={() => setExpandedId(open ? "" : program.id)}
                  activeOpacity={0.8}
                >
                  <View style={styles.progTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.progLevel}>
                        {program.level} · {program.duration} · {program.kcal}
                      </Text>
                      <Text style={styles.progTitle}>{program.title}</Text>
                      <Text style={styles.progDesc}>{program.description}</Text>
                    </View>
                    <Ionicons
                      name={open ? "chevron-up" : "chevron-down"}
                      size={20}
                      color={colors.muted}
                    />
                  </View>
                  <View style={styles.progressRow}>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${pct}%` }]} />
                    </View>
                    <Text style={styles.progressLabel}>
                      {doneCount}/{program.exercises.length}
                    </Text>
                  </View>
                </TouchableOpacity>

                {open && (
                  <View style={styles.exList}>
                    {program.exercises.map((ex) => {
                      const done = completed.includes(ex.id);
                      return (
                        <TouchableOpacity
                          key={ex.id}
                          style={[styles.exRow, done && styles.exRowDone]}
                          onPress={() => toggleExercise(ex.id)}
                          activeOpacity={0.8}
                        >
                          <View style={[styles.checkBox, done && styles.checkBoxDone]}>
                            {done && <Ionicons name="checkmark" size={14} color="#fff" />}
                          </View>
                          <Text style={[styles.exName, done && styles.exNameDone]} numberOfLines={1}>
                            {ex.name}
                          </Text>
                          <View style={{ alignItems: "flex-end" }}>
                            <Text style={styles.exSets}>{ex.sets}</Text>
                            <Text style={styles.exRest}>Rest {ex.rest}</Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                    {doneCount > 0 && (
                      <TouchableOpacity style={styles.resetLink} onPress={() => resetProgram(program)}>
                        <Ionicons name="refresh" size={14} color={colors.muted} />
                        <Text style={styles.resetLinkText}>Reset checklist</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })}

        {/* TIMER */}
        {tab === "timer" && (
          <View style={styles.timerCard}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
              {TIMER_PRESETS.map((sec) => {
                const active = duration === sec;
                return (
                  <TouchableOpacity
                    key={sec}
                    style={[styles.presetBtn, active && styles.presetBtnActive]}
                    onPress={() => selectPreset(sec)}
                  >
                    <Text style={[styles.presetText, active && { color: colors.orangeLight }]}>
                      {sec >= 60 ? `${sec / 60}m${sec % 60 ? ` ${sec % 60}s` : ""}` : `${sec}s`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.ringWrap}>
              <Svg width={200} height={200} style={{ transform: [{ rotate: "-90deg" }] }}>
                <Circle
                  cx={100}
                  cy={100}
                  r={radius}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={12}
                  fill="none"
                />
                <Circle
                  cx={100}
                  cy={100}
                  r={radius}
                  stroke={secondsLeft === 0 ? colors.emerald : colors.orange}
                  strokeWidth={12}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </Svg>
              <View style={styles.ringCenter}>
                <Text style={styles.timerDigits}>{formatTimer(secondsLeft)}</Text>
                <Text style={styles.timerState}>
                  {secondsLeft === 0 ? "Done!" : running ? "Resting..." : "Ready"}
                </Text>
              </View>
            </View>

            <View style={styles.timerControls}>
              <TouchableOpacity
                style={styles.ctrlSecondary}
                onPress={() => {
                  setRunning(false);
                  setSecondsLeft(duration);
                }}
              >
                <Ionicons name="refresh" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ctrlPrimary}
                onPress={() => {
                  if (secondsLeft === 0) setSecondsLeft(duration);
                  setRunning((prev) => !prev);
                }}
              >
                <Ionicons name={running ? "pause" : "play"} size={20} color="#fff" />
                <Text style={styles.ctrlPrimaryText}>
                  {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ctrlSecondary}
                onPress={() => {
                  const next = secondsLeft + 15;
                  setSecondsLeft(next);
                  setDuration((prev) => Math.max(prev, next));
                }}
              >
                <Text style={{ color: colors.textSecondary, fontWeight: "700", fontSize: 12 }}>
                  +15s
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* BMI & MACROS */}
        {tab === "calculator" && (
          <View style={styles.card}>
            <Text style={styles.calcTitle}>Body Metrics</Text>
            <View style={styles.genderRow}>
              {[
                ["male", "Male"],
                ["female", "Female"],
              ].map(([val, label]) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.genderBtn, gender === val && styles.genderBtnActive]}
                  onPress={() => setGender(val)}
                >
                  <Text style={[styles.genderText, gender === val && { color: colors.orangeLight }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Age</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={age}
                  onChangeText={setAge}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={height}
                  onChangeText={setHeight}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={weight}
                  onChangeText={setWeight}
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>Goal</Text>
            <View style={styles.goalRow}>
              {[
                ["cut", "Fat Loss"],
                ["maintain", "Maintain"],
                ["bulk", "Bulk"],
              ].map(([val, label]) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.goalBtn, goal === val && styles.goalBtnActive]}
                  onPress={() => setGoal(val)}
                >
                  <Text style={[styles.goalText, goal === val && { color: colors.orangeLight }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Activity</Text>
            <View style={styles.actWrap}>
              {[
                ["1.2", "Sedentary"],
                ["1.375", "Light (1–3d)"],
                ["1.55", "Moderate (3–5d)"],
                ["1.725", "Active (6–7d)"],
              ].map(([val, label]) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.actBtn, activity === val && styles.goalBtnActive]}
                  onPress={() => setActivity(val)}
                >
                  <Text style={[styles.goalText, activity === val && { color: colors.orangeLight }]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {metrics && (
              <View style={styles.results}>
                <View style={styles.resCard}>
                  <Text style={styles.resLabel}>BMI</Text>
                  <Text style={styles.resValue}>{metrics.bmi}</Text>
                  <Text style={[styles.resSub, { color: metrics.color }]}>{metrics.category}</Text>
                </View>
                <View style={[styles.resCard, { borderColor: colors.orangeBorder, backgroundColor: colors.orangeSoft }]}>
                  <Text style={[styles.resLabel, { color: colors.orangeLight }]}>Daily kcal</Text>
                  <Text style={styles.resValue}>{metrics.calories.toLocaleString()}</Text>
                  <Text style={styles.resSub}>kcal / day</Text>
                </View>
              </View>
            )}

            {metrics && (
              <View style={styles.macroRow}>
                <View style={styles.macroCard}>
                  <Text style={styles.resLabel}>Protein</Text>
                  <Text style={[styles.macroVal, { color: colors.emerald }]}>{metrics.protein}g</Text>
                </View>
                <View style={styles.macroCard}>
                  <Text style={styles.resLabel}>Carbs</Text>
                  <Text style={[styles.macroVal, { color: colors.blue }]}>{metrics.carbs}g</Text>
                </View>
                <View style={styles.macroCard}>
                  <Text style={styles.resLabel}>Fats</Text>
                  <Text style={[styles.macroVal, { color: colors.amber }]}>{metrics.fats}g</Text>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 2, color: colors.orangeLight },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 4 },
  segment: {
    flexDirection: "row",
    gap: 6,
    padding: 5,
    borderRadius: 16,
    backgroundColor: colors.rail,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: 18,
  },
  segBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  segBtnActive: { backgroundColor: colors.orange },
  segText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  progTop: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  progLevel: { fontSize: 11, fontWeight: "700", color: colors.orangeLight },
  progTitle: { fontSize: 17, fontWeight: "800", color: colors.text, marginTop: 4 },
  progDesc: { fontSize: 12, color: colors.muted, marginTop: 3 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  progressTrack: { flex: 1, height: 6, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.06)", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999, backgroundColor: colors.emerald },
  progressLabel: { fontSize: 11, fontWeight: "700", color: colors.muted },
  exList: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border, gap: 8 },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exRowDone: { borderColor: "rgba(16,185,129,0.28)", backgroundColor: "rgba(16,185,129,0.08)" },
  checkBox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  checkBoxDone: { backgroundColor: colors.emerald, borderColor: colors.emerald },
  exName: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.text },
  exNameDone: { color: colors.muted, textDecorationLine: "line-through" },
  exSets: { fontSize: 12, fontWeight: "700", color: colors.orangeLight },
  exRest: { fontSize: 10, color: colors.subtle },
  resetLink: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginTop: 6 },
  resetLinkText: { fontSize: 12, color: colors.muted, fontWeight: "600" },
  timerCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 20,
    alignItems: "center",
  },
  presetRow: { gap: 8, paddingBottom: 10 },
  presetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
  },
  presetBtnActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  presetText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  ringWrap: { width: 200, height: 200, alignItems: "center", justifyContent: "center", marginVertical: 20 },
  ringCenter: { position: "absolute", alignItems: "center" },
  timerDigits: { fontSize: 40, fontWeight: "800", color: colors.text },
  timerState: { fontSize: 12, color: colors.muted, marginTop: 2 },
  timerControls: { flexDirection: "row", alignItems: "center", gap: 12 },
  ctrlSecondary: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.input,
    alignItems: "center",
    justifyContent: "center",
  },
  ctrlPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 30,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.orange,
  },
  ctrlPrimaryText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  calcTitle: { fontSize: 17, fontWeight: "800", color: colors.text, marginBottom: 14 },
  genderRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  genderBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    alignItems: "center",
  },
  genderBtnActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  genderText: { fontSize: 13, fontWeight: "700", color: colors.muted },
  inputRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  inputLabel: { fontSize: 11, fontWeight: "700", color: colors.muted, marginBottom: 6 },
  input: {
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  goalRow: { flexDirection: "row", gap: 8 },
  goalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    alignItems: "center",
  },
  goalBtnActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  goalText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  actWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  actBtn: {
    width: "48%",
    flexGrow: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    alignItems: "center",
  },
  results: { flexDirection: "row", gap: 10, marginTop: 18 },
  resCard: {
    flex: 1,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  resLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", color: colors.subtle },
  resValue: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 4 },
  resSub: { fontSize: 11, fontWeight: "700", color: colors.muted, marginTop: 2 },
  macroRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  macroCard: {
    flex: 1,
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  macroVal: { fontSize: 17, fontWeight: "800", marginTop: 3 },
});
