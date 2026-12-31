import { useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { CLASSES_DATA, getTodayKey } from "../data/gymData";
import { colors } from "../theme/colors";

export default function HomeScreen({ navigation }) {
  const { user, dashboard, isAuthenticated, refresh } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const hour = new Date().getHours();
  const isOpen = hour >= 5 && hour < 22;
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const todayKey = getTodayKey();
  const todayClasses = CLASSES_DATA.filter((c) => c.day === todayKey).slice(0, 3);
  const activeSub = dashboard?.sections?.member?.subscription;
  const adminOverview = dashboard?.sections?.overview;

  const quickTiles = [
    { label: "Classes", desc: "Weekly schedule", icon: "calendar", color: colors.orange, onPress: () => navigation.navigate("Classes") },
    { label: "Workouts", desc: "Guided plans", icon: "barbell", color: colors.emerald, onPress: () => navigation.navigate("Workouts", { tab: "programs" }) },
    { label: "Rest Timer", desc: "Set countdown", icon: "timer", color: colors.blue, onPress: () => navigation.navigate("Workouts", { tab: "timer" }) },
    { label: "BMI & Macros", desc: "Daily targets", icon: "calculator", color: colors.amber, onPress: () => navigation.navigate("Workouts", { tab: "calculator" }) },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.orange}
          />
        }
      >
        {/* Top Greeting Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandTag}>DYNAMICS GYM</Text>
            <Text style={styles.greeting}>
              {isAuthenticated ? `${greeting}, ${user?.firstName || "Athlete"}` : `${greeting}!`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.avatarBtn}
            onPress={() => navigation.navigate("Account")}
            activeOpacity={0.8}
          >
            <Text style={styles.avatarText}>
              {isAuthenticated
                ? `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "D"
                : "D"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Live Open Status */}
        <View style={[styles.statusPill, !isOpen && styles.statusPillClosed]}>
          <View style={[styles.statusDot, !isOpen && { backgroundColor: colors.muted }]} />
          <Text style={[styles.statusText, !isOpen && { color: colors.muted }]}>
            {isOpen ? "Gym Open Now · 5:00 AM – 10:00 PM" : "Closed · Opens at 5:00 AM"}
          </Text>
        </View>

        {/* Hero Membership / Admin / Guest Card */}
        {isAuthenticated && activeSub ? (
          <View style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View>
                <Text style={styles.heroEyebrow}>ACTIVE MEMBERSHIP</Text>
                <Text style={styles.heroTitle}>{activeSub.plan?.name || "Dynamics Plan"}</Text>
              </View>
              <View style={styles.badgeActive}>
                <Text style={styles.badgeActiveText}>ACTIVE</Text>
              </View>
            </View>
            <Text style={styles.heroSub}>
              Valid until{" "}
              {new Date(activeSub.endDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Text>
          </View>
        ) : isAuthenticated && adminOverview ? (
          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>ADMIN SNAPSHOT</Text>
            <View style={styles.adminGrid}>
              <View style={styles.adminStat}>
                <Text style={styles.adminValue}>{adminOverview.totalMembers ?? 0}</Text>
                <Text style={styles.adminLabel}>Members</Text>
              </View>
              <View style={styles.adminStat}>
                <Text style={styles.adminValue}>{adminOverview.activeSubscriptions ?? 0}</Text>
                <Text style={styles.adminLabel}>Active Subs</Text>
              </View>
              <View style={styles.adminStat}>
                <Text style={styles.adminValue}>{adminOverview.todayCheckIns ?? 0}</Text>
                <Text style={styles.adminLabel}>Check-ins</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>TRAIN. PERFORM. EVOLVE.</Text>
            <Text style={styles.heroTitle}>
              {isAuthenticated ? "Activate your membership" : "Unlock your full gym pass"}
            </Text>
            <Text style={styles.heroSub}>
              {isAuthenticated
                ? "Pick a membership plan to start booking classes and tracking attendance."
                : "Sign in or create an account to view your digital pass, plan, and check-ins."}
            </Text>
            <View style={styles.heroActions}>
              {!isAuthenticated ? (
                <>
                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => navigation.navigate("Register")}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.primaryBtnText}>Join Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => navigation.navigate("Login")}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.secondaryBtnText}>Sign In</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => navigation.navigate("Plans")}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>View Plans</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Quick Launch Tiles */}
        <Text style={styles.sectionTitle}>Quick Tools</Text>
        <View style={styles.tileGrid}>
          {quickTiles.map((tile) => (
            <TouchableOpacity
              key={tile.label}
              style={styles.tile}
              onPress={tile.onPress}
              activeOpacity={0.8}
            >
              <View style={[styles.tileIcon, { backgroundColor: `${tile.color}20` }]}>
                <Ionicons name={tile.icon} size={20} color={tile.color} />
              </View>
              <Text style={styles.tileLabel}>{tile.label}</Text>
              <Text style={styles.tileDesc}>{tile.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Classes Preview */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Classes</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Classes")}>
            <Text style={styles.linkText}>See all</Text>
          </TouchableOpacity>
        </View>

        {todayClasses.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.classCard}
            onPress={() => navigation.navigate("Classes")}
            activeOpacity={0.8}
          >
            <View style={styles.classTimeBox}>
              <Text style={styles.classTime}>{item.time.replace(" AM", "").replace(" PM", "")}</Text>
              <Text style={styles.classPeriod}>{item.time.includes("PM") ? "PM" : "AM"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.classTitle}>{item.title}</Text>
              <Text style={styles.classMeta}>
                {item.trainer} · {item.duration} min · {item.room}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.subtle} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 18, paddingBottom: 32 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandTag: { fontSize: 10, fontWeight: "800", letterSpacing: 2, color: colors.orangeLight },
  greeting: { marginTop: 4, fontSize: 24, fontWeight: "800", color: colors.text },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  statusPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.emeraldSoft,
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.25)",
  },
  statusPillClosed: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: colors.border,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.emerald },
  statusText: { fontSize: 12, fontWeight: "600", color: colors.emerald },
  heroCard: {
    marginTop: 18,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.orangeBorder,
    padding: 20,
  },
  heroRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroEyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.5, color: colors.orangeLight },
  heroTitle: { marginTop: 6, fontSize: 20, fontWeight: "800", color: colors.text },
  heroSub: { marginTop: 6, fontSize: 13, lineHeight: 19, color: colors.muted },
  heroActions: { flexDirection: "row", gap: 10, marginTop: 16 },
  primaryBtn: {
    flex: 1,
    backgroundColor: colors.orange,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryBtnText: { color: colors.text, fontWeight: "700", fontSize: 14 },
  badgeActive: {
    backgroundColor: colors.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeActiveText: { color: colors.emerald, fontSize: 10, fontWeight: "800" },
  adminGrid: { flexDirection: "row", gap: 10, marginTop: 14 },
  adminStat: {
    flex: 1,
    backgroundColor: colors.input,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  adminValue: { color: colors.text, fontSize: 20, fontWeight: "800" },
  adminLabel: { color: colors.subtle, fontSize: 11, marginTop: 2 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { marginTop: 24, marginBottom: 12, fontSize: 17, fontWeight: "800", color: colors.text },
  linkText: { marginTop: 12, color: colors.orangeLight, fontSize: 13, fontWeight: "700" },
  tileGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  tileIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  tileLabel: { marginTop: 12, fontSize: 15, fontWeight: "700", color: colors.text },
  tileDesc: { marginTop: 2, fontSize: 12, color: colors.subtle },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  classTimeBox: {
    width: 58,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.orangeSoft,
    alignItems: "center",
  },
  classTime: { color: colors.orangeLight, fontSize: 14, fontWeight: "800" },
  classPeriod: { color: colors.orangeLight, fontSize: 10, fontWeight: "700" },
  classTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  classMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
