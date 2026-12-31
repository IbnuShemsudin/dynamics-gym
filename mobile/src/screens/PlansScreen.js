import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";
import { gymService } from "../services/api";
import { SHOWCASE_PLANS } from "../data/gymData";
import { colors } from "../theme/colors";

export default function PlansScreen({ navigation }) {
  const { isAuthenticated } = useAuth();
  const [plans, setPlans] = useState(SHOWCASE_PLANS);

  useEffect(() => {
    if (!isAuthenticated) {
      setPlans(SHOWCASE_PLANS);
      return;
    }

    let cancelled = false;
    gymService
      .getPlans()
      .then((res) => {
        if (!cancelled && res?.success && res?.data?.plans?.length) {
          setPlans(res.data.plans);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>MEMBERSHIPS</Text>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Flexible plans built for consistency, coaching, and real progress.
        </Text>

        {plans.map((plan) => (
          <View
            key={plan._id}
            style={[styles.card, plan.popular && styles.cardPopular]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}
            <Text style={styles.planName}>{plan.name}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>{Number(plan.price || 0).toLocaleString()}</Text>
              <Text style={styles.currency}>
                {plan.currency || "ETB"} / {plan.duration || 1} {plan.durationUnit || "month"}
              </Text>
            </View>
            {plan.description ? (
              <Text style={styles.planDesc}>{plan.description}</Text>
            ) : null}

            <View style={styles.features}>
              {(plan.features || []).map((feat, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.emerald} />
                  <Text style={styles.featureText}>{feat}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.ctaBtn, !plan.popular && styles.ctaBtnSecondary]}
              onPress={() => navigation.navigate(isAuthenticated ? "Account" : "Register")}
              activeOpacity={0.85}
            >
              <Text style={styles.ctaText}>
                {isAuthenticated ? "Activate at Front Desk" : "Get Started"}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 2, color: colors.orangeLight },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 4 },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 6, marginBottom: 20 },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
  },
  cardPopular: { borderColor: colors.orangeBorder, backgroundColor: "#211d1b" },
  popularBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.orange,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  popularText: { color: "#fff", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  planName: { fontSize: 20, fontWeight: "800", color: colors.text },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 10 },
  price: { fontSize: 32, fontWeight: "900", color: colors.text },
  currency: { fontSize: 13, color: colors.muted, fontWeight: "600" },
  planDesc: { fontSize: 13, color: colors.muted, marginTop: 8, lineHeight: 19 },
  features: { marginTop: 16, gap: 9 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  featureText: { fontSize: 13, color: colors.textSecondary, flex: 1 },
  ctaBtn: {
    marginTop: 18,
    backgroundColor: colors.orange,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  ctaBtnSecondary: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  ctaText: { color: "#fff", fontSize: 14, fontWeight: "800" },
});
