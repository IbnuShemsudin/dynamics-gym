import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../services/api";
import { colors } from "../theme/colors";

export default function AccountScreen({ navigation }) {
  const { user, dashboard, loading, isAuthenticated, logout } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={colors.orange} />
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.guestContainer}>
          <View style={styles.guestIcon}>
            <Ionicons name="person" size={30} color={colors.orangeLight} />
          </View>
          <Text style={styles.title}>Your Dynamics Account</Text>
          <Text style={styles.subtitle}>
            Sign in to view your digital member pass, active subscription, and check-in history.
          </Text>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate("Login")}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => navigation.navigate("Register")}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryBtnText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Backend API Endpoint</Text>
            <Text style={styles.infoValue}>{API_BASE_URL}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Member";
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "D";
  const memberData = dashboard?.sections?.member;
  const recentAttendance = memberData?.recentAttendance || [];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ACCOUNT</Text>
        <Text style={styles.title}>Member Pass</Text>

        {/* Digital Pass Card */}
        <View style={styles.passCard}>
          <View style={styles.passTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.passName}>{fullName}</Text>
              <Text style={styles.passEmail}>{user?.email}</Text>
            </View>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{(user?.role || "member").toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.passDivider} />

          <View style={styles.passBottom}>
            <View>
              <Text style={styles.passLabel}>MEMBER ID</Text>
              <Text style={styles.passCode}>
                {user?.memberId ? `DYN-${String(user.memberId).slice(-6).toUpperCase()}` : "STAFF PASS"}
              </Text>
            </View>
            <Ionicons name="qr-code-outline" size={40} color={colors.orangeLight} />
          </View>
        </View>

        {/* Subscription */}
        {memberData?.subscription && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Active Subscription</Text>
            <Text style={styles.subName}>{memberData.subscription.plan?.name || "Active Plan"}</Text>
            <Text style={styles.cardSub}>
              Expires{" "}
              {new Date(memberData.subscription.endDate).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </Text>
          </View>
        )}

        {/* Recent Check-ins */}
        {recentAttendance.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Check-ins</Text>
            {recentAttendance.map((item) => (
              <View key={item._id} style={styles.attRow}>
                <Ionicons name="checkmark-circle" size={16} color={colors.emerald} />
                <Text style={styles.attText}>
                  {new Date(item.checkIn).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Phone</Text>
            <Text style={styles.detailVal}>{user?.phone || "Not provided"}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>API Server</Text>
            <Text style={[styles.detailVal, { fontSize: 11 }]} numberOfLines={1}>
              {API_BASE_URL}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color={colors.rose} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 18, paddingBottom: 32 },
  guestContainer: { padding: 24, flexGrow: 1, justifyContent: "center", alignItems: "center" },
  guestIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.orangeSoft,
    borderWidth: 1,
    borderColor: colors.orangeBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 2, color: colors.orangeLight },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 4 },
  subtitle: { fontSize: 14, color: colors.muted, textAlign: "center", marginTop: 8, marginBottom: 24, lineHeight: 20 },
  primaryBtn: { width: "100%", backgroundColor: colors.orange, borderRadius: 14, paddingVertical: 15, alignItems: "center", marginBottom: 10 },
  primaryBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  secondaryBtn: { width: "100%", backgroundColor: colors.card, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  secondaryBtnText: { color: colors.text, fontSize: 15, fontWeight: "700" },
  infoBox: { marginTop: 24, padding: 14, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, width: "100%" },
  infoTitle: { fontSize: 10, fontWeight: "800", letterSpacing: 1, textTransform: "uppercase", color: colors.subtle },
  infoValue: { fontSize: 12, color: colors.muted, marginTop: 4 },
  passCard: {
    marginTop: 18,
    marginBottom: 14,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.orangeBorder,
    padding: 20,
  },
  passTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  passName: { color: colors.text, fontSize: 16, fontWeight: "800" },
  passEmail: { color: colors.muted, fontSize: 12, marginTop: 2 },
  roleBadge: { backgroundColor: colors.orangeSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  roleText: { color: colors.orangeLight, fontSize: 9, fontWeight: "800" },
  passDivider: { height: 1, backgroundColor: colors.border, marginVertical: 16 },
  passBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  passLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 1.5, color: colors.subtle },
  passCode: { fontSize: 20, fontWeight: "900", color: colors.text, marginTop: 3, letterSpacing: 1 },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2, textTransform: "uppercase", color: colors.subtle, marginBottom: 10 },
  subName: { fontSize: 17, fontWeight: "800", color: colors.text },
  cardSub: { fontSize: 12, color: colors.muted, marginTop: 3 },
  attRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  attText: { fontSize: 13, color: colors.textSecondary },
  detailRow: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 6 },
  detailLabel: { fontSize: 13, color: colors.muted },
  detailVal: { fontSize: 13, fontWeight: "600", color: colors.text, maxWidth: "65%" },
  logoutBtn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.3)",
    backgroundColor: colors.roseSoft,
  },
  logoutText: { color: colors.rose, fontSize: 14, fontWeight: "800" },
});
