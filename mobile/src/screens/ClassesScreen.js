import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";

import {
  CATEGORIES,
  CLASSES_DATA,
  COACHES,
  DAYS,
  getTodayKey,
} from "../data/gymData";
import { colors } from "../theme/colors";

const SAVED_KEY = "dynamics_saved_classes";

export default function ClassesScreen() {
  const [selectedDay, setSelectedDay] = useState(getTodayKey);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem(SAVED_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedIds(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const toggleSave = async (id) => {
    Haptics.selectionAsync().catch(() => {});
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const visibleClasses = useMemo(
    () =>
      CLASSES_DATA.filter((item) => {
        if (showSavedOnly) return savedIds.includes(item.id);
        return (
          item.day === selectedDay &&
          (selectedCategory === "All" || item.category === selectedCategory)
        );
      }),
    [selectedDay, selectedCategory, showSavedOnly, savedIds]
  );

  const todayKey = getTodayKey();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>WEEKLY SCHEDULE</Text>
            <Text style={styles.title}>Group Classes</Text>
          </View>
          <TouchableOpacity
            style={[styles.savedBtn, showSavedOnly && styles.savedBtnActive]}
            onPress={() => setShowSavedOnly((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={showSavedOnly ? "bookmark" : "bookmark-outline"}
              size={15}
              color={showSavedOnly ? colors.orangeLight : colors.muted}
            />
            <Text style={[styles.savedText, showSavedOnly && { color: colors.orangeLight }]}>
              {savedIds.length}
            </Text>
          </TouchableOpacity>
        </View>

        {!showSavedOnly && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
              {DAYS.map((day) => {
                const active = day.key === selectedDay;
                const isToday = day.key === todayKey;
                return (
                  <TouchableOpacity
                    key={day.key}
                    style={[styles.dayPill, active && styles.dayPillActive]}
                    onPress={() => setSelectedDay(day.key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.dayText, active && { color: "#fff" }]}>{day.short}</Text>
                    {isToday && (
                      <View style={[styles.todayDot, active && { backgroundColor: "#fff" }]} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
              {CATEGORIES.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catPill, active && styles.catPillActive]}
                    onPress={() => setSelectedCategory(cat)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.catText, active && { color: colors.orangeLight }]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )}

        <Text style={styles.sectionMeta}>
          {showSavedOnly
            ? `${visibleClasses.length} Saved`
            : `${visibleClasses.length} Session${visibleClasses.length === 1 ? "" : "s"}`}
        </Text>

        {visibleClasses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={28} color={colors.subtle} />
            <Text style={styles.emptyTitle}>
              {showSavedOnly ? "No saved classes yet" : "No classes match"}
            </Text>
            <Text style={styles.emptySub}>
              {showSavedOnly
                ? "Bookmark classes to build your weekly plan."
                : "Try selecting another category or day."}
            </Text>
          </View>
        ) : (
          visibleClasses.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const fillPct = Math.min(
              100,
              Math.round(((item.capacity - item.spotsLeft) / item.capacity) * 100)
            );
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.badgeRow}>
                      <View style={styles.timeBadge}>
                        <Text style={styles.timeBadgeText}>{item.time}</Text>
                      </View>
                      <View style={styles.levelBadge}>
                        <Text style={styles.levelText}>{item.level}</Text>
                      </View>
                    </View>
                    <Text style={styles.classTitle}>{item.title}</Text>
                    <Text style={styles.trainer}>
                      {item.trainer} · {item.category}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.bookmarkBtn, isSaved && styles.bookmarkBtnActive]}
                    onPress={() => toggleSave(item.id)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isSaved ? "checkmark" : "bookmark-outline"}
                      size={18}
                      color={isSaved ? colors.orangeLight : colors.muted}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={13} color={colors.subtle} />
                    <Text style={styles.metaText}>{item.duration} min</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="flame-outline" size={13} color={colors.orange} />
                    <Text style={styles.metaText}>~{item.kcal} kcal</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="location-outline" size={13} color={colors.subtle} />
                    <Text style={styles.metaText}>{item.room}</Text>
                  </View>
                </View>

                <View style={styles.fillWrap}>
                  <View style={styles.fillHeader}>
                    <Text style={styles.fillLabel}>{item.spotsLeft} spots left</Text>
                    <Text style={styles.fillPct}>{fillPct}% full</Text>
                  </View>
                  <View style={styles.fillTrack}>
                    <View
                      style={[
                        styles.fillBar,
                        {
                          width: `${fillPct}%`,
                          backgroundColor: item.spotsLeft <= 3 ? colors.rose : colors.orange,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            );
          })
        )}

        {/* Coaches */}
        <Text style={[styles.title, { fontSize: 18, marginTop: 22, marginBottom: 12 }]}>
          Meet Our Coaches
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {COACHES.map((coach) => (
            <View key={coach.name} style={styles.coachCard}>
              <View style={styles.coachIcon}>
                <Ionicons name="barbell" size={18} color="#fff" />
              </View>
              <Text style={styles.coachName}>{coach.name}</Text>
              <Text style={styles.coachRole}>{coach.role}</Text>
              <Text style={styles.coachSpec}>{coach.specialty}</Text>
              <Text style={styles.coachExp}>{coach.experience} experience</Text>
            </View>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 18, paddingBottom: 32 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 2, color: colors.orangeLight },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 4 },
  savedBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  savedBtnActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  savedText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  dayRow: { gap: 8, paddingVertical: 16 },
  dayPill: {
    width: 60,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  dayPillActive: { backgroundColor: colors.orange, borderColor: colors.orange },
  dayText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  todayDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.orange, marginTop: 5 },
  catRow: { gap: 8, paddingBottom: 14 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.border,
  },
  catPillActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  catText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  sectionMeta: { fontSize: 11, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase", color: colors.subtle, marginBottom: 10 },
  emptyCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 32,
    alignItems: "center",
  },
  emptyTitle: { color: colors.text, fontWeight: "700", fontSize: 15, marginTop: 10 },
  emptySub: { color: colors.subtle, fontSize: 12, marginTop: 4, textAlign: "center" },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  badgeRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  timeBadge: { backgroundColor: colors.orangeSoft, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  timeBadgeText: { color: colors.orangeLight, fontSize: 11, fontWeight: "800" },
  levelBadge: { backgroundColor: "rgba(255,255,255,0.06)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  levelText: { color: colors.textSecondary, fontSize: 10, fontWeight: "600" },
  classTitle: { color: colors.text, fontSize: 16, fontWeight: "800", marginTop: 10 },
  trainer: { color: colors.muted, fontSize: 12, marginTop: 2 },
  bookmarkBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    alignItems: "center",
    justifyContent: "center",
  },
  bookmarkBtnActive: { backgroundColor: colors.orangeSoft, borderColor: colors.orangeBorder },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginTop: 14 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  metaText: { color: colors.muted, fontSize: 11 },
  fillWrap: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  fillHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  fillLabel: { color: colors.muted, fontSize: 11 },
  fillPct: { color: colors.subtle, fontSize: 11 },
  fillTrack: { height: 5, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.06)", overflow: "hidden" },
  fillBar: { height: "100%", borderRadius: 999 },
  coachCard: {
    width: 190,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  coachIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  coachName: { color: colors.text, fontSize: 14, fontWeight: "800" },
  coachRole: { color: colors.orangeLight, fontSize: 11, fontWeight: "600", marginTop: 2 },
  coachSpec: { color: colors.muted, fontSize: 11, marginTop: 8 },
  coachExp: { color: colors.subtle, fontSize: 10, marginTop: 10, fontWeight: "700" },
});
