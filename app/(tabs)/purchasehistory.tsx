import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  Package,
  Receipt,
  XCircle,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://api.perkart.in/api";

// ── Types ──────────────────────────────────────────────────────────────────
interface Purchase {
  id: string;
  plan_type: string;
  product_id: string;
  transaction_id: string;
  status: "active" | "expired" | "cancelled" | "pending";
  amount: string;
  currency: string;
  created_at: string;
  expires_at?: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────
const planLabel: Record<string, string> = {
  premium: "Premium Plan",
  pro: "Pro Plan",
  free: "Free Plan",
  enterprise: "Enterprise Plan",
};

const planColor: Record<string, string> = {
  premium: "#FBBF24",
  pro: "#A78BFA",
  free: "#6B7280",
  enterprise: "#34D399",
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTxId(txId: string) {
  if (!txId) return "—";
  if (txId.length <= 16) return txId;
  return `${txId.slice(0, 8)}...${txId.slice(-8)}`;
}

// ── Status Badge ───────────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: Purchase["status"] }) => {
  const config = {
    active: { color: "#34D399", bg: "rgba(52,211,153,0.1)", icon: CheckCircle, label: "Active" },
    expired: { color: "#6B7280", bg: "rgba(107,114,128,0.1)", icon: Clock, label: "Expired" },
    cancelled: { color: "#EF4444", bg: "rgba(239,68,68,0.1)", icon: XCircle, label: "Cancelled" },
    pending: { color: "#FBBF24", bg: "rgba(251,191,36,0.1)", icon: Clock, label: "Pending" },
  };
  const c = config[status] ?? config.pending;
  const Icon = c.icon;

  return (
    <View style={[badge.wrap, { backgroundColor: c.bg }]}>
      <Icon size={11} color={c.color} />
      <Text style={[badge.text, { color: c.color }]}>{c.label}</Text>
    </View>
  );
};

const badge = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  text: { fontSize: 11, fontWeight: "700" },
});

// ── Purchase Card ──────────────────────────────────────────────────────────
const PurchaseCard = ({ item, index }: { item: Purchase; index: number }) => {
  const color = planColor[item.plan_type] ?? "#FFF";
  const [expanded, setExpanded] = useState(false);

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(500)}>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          setExpanded(!expanded);
        }}
        style={styles.card}
      >
        <BlurView intensity={12} tint="dark" style={StyleSheet.absoluteFill} />

        {/* Top row */}
        <View style={styles.cardTop}>
          <View style={[styles.planDot, { backgroundColor: color }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.planName}>
              {planLabel[item.plan_type] ?? item.plan_type}
            </Text>
            <Text style={styles.cardDate}>{formatDate(item.created_at)}</Text>
          </View>
          <StatusBadge status={item.status} />
        </View>

        {/* Amount row */}
        <View style={styles.amountRow}>
          <View style={styles.amountBox}>
            <CreditCard size={13} color="#555" />
            <Text style={styles.amountText}>
              {item.currency === "INR" ? "₹" : "$"}{item.amount}
            </Text>
          </View>
          {item.expires_at && (
            <View style={styles.amountBox}>
              <Clock size={13} color="#555" />
              <Text style={styles.expiryText}>
                Expires {formatDate(item.expires_at)}
              </Text>
            </View>
          )}
        </View>

        {/* Expanded details */}
        {expanded && (
          <Animated.View
            entering={FadeInDown.duration(300)}
            style={styles.expandedSection}
          >
            <View style={styles.divider} />

            <DetailRow label="Transaction ID" value={formatTxId(item.transaction_id)} mono />
            <DetailRow label="Product ID" value={item.product_id} mono />
            <DetailRow label="Purchase Date" value={formatDate(item.created_at)} />
            {item.expires_at && (
              <DetailRow label="Expiry Date" value={formatDate(item.expires_at)} />
            )}
            <DetailRow label="Status" value={item.status.toUpperCase()} />
          </Animated.View>
        )}

        {/* Tap hint */}
        <Text style={styles.tapHint}>
          {expanded ? "Tap to collapse" : "Tap for details"}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const DetailRow = ({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={[styles.detailValue, mono && { fontVariant: ["tabular-nums"], fontSize: 11 }]}>
      {value}
    </Text>
  </View>
);

// ── Empty State ────────────────────────────────────────────────────────────
const EmptyState = () => (
  <Animated.View entering={FadeInDown.duration(600)} style={styles.emptyWrap}>
    <View style={styles.emptyIconWrap}>
      <Receipt size={32} color="#333" />
    </View>
    <Text style={styles.emptyTitle}>No Purchases Yet</Text>
    <Text style={styles.emptySubtitle}>
      Your purchase history will appear here once you subscribe to a plan.
    </Text>
  </Animated.View>
);

// ── Main Screen ────────────────────────────────────────────────────────────
export default function PurchaseHistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = await AsyncStorage.getItem("token");
      const userId = await AsyncStorage.getItem("user_id");

      if (!token || !userId) {
        setError("Authentication required.");
        return;
      }

      const res = await fetch(`${API_URL}/subscriptions/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || "Failed to load history");

      setPurchases(data.purchases ?? data ?? []);
    } catch (err: any) {
      console.log("Purchase history error:", err);
      setError(err?.message || "Could not load purchase history.");
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = purchases
    .filter((p) => p.status !== "cancelled")
    .reduce((sum, p) => sum + parseFloat(p.amount || "0"), 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.glow} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color="rgba(255,255,255,0.6)" />
        </Pressable>
        <Text style={styles.headerTitle}>PURCHASE HISTORY</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#FFF" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingWrap}>
          <XCircle size={40} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={loadHistory} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary card */}
          {purchases.length > 0 && (
            <Animated.View entering={FadeInDown.duration(500)} style={styles.summaryCard}>
              <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Package size={16} color="#777" />
                  <Text style={styles.summaryValue}>{purchases.length}</Text>
                  <Text style={styles.summaryLabel}>Total Orders</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <CreditCard size={16} color="#777" />
                  <Text style={styles.summaryValue}>₹{totalSpent.toLocaleString("en-IN")}</Text>
                  <Text style={styles.summaryLabel}>Total Spent</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <CheckCircle size={16} color="#777" />
                  <Text style={styles.summaryValue}>
                    {purchases.filter((p) => p.status === "active").length}
                  </Text>
                  <Text style={styles.summaryLabel}>Active</Text>
                </View>
              </View>
            </Animated.View>
          )}

          {/* Purchase list */}
          {purchases.length === 0 ? (
            <EmptyState />
          ) : (
            <View style={styles.list}>
              {purchases.map((item, index) => (
                <PurchaseCard key={item.id ?? index} item={item} index={index} />
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  glow: {
    position: "absolute",
    top: -100,
    alignSelf: "center",
    width: width * 0.8,
    height: 280,
    borderRadius: 200,
    backgroundColor: "rgba(255,255,255,0.03)",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    height: 60,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 3,
    opacity: 0.5,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },

  content: { padding: 20, paddingBottom: 60 },

  // Summary
  summaryCard: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    marginBottom: 24,
    padding: 20,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryItem: { flex: 1, alignItems: "center", gap: 6 },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  summaryValue: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  summaryLabel: {
    color: "#444",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // List
  list: { gap: 12 },

  // Card
  card: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 20,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  planDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  planName: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  cardDate: {
    color: "#444",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  amountRow: {
    flexDirection: "row",
    gap: 16,
    flexWrap: "wrap",
  },
  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  amountText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  expiryText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "500",
  },

  // Expanded
  expandedSection: { marginTop: 16 },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.03)",
  },
  detailLabel: {
    color: "#444",
    fontSize: 12,
    fontWeight: "600",
  },
  detailValue: {
    color: "#888",
    fontSize: 12,
    fontWeight: "500",
    maxWidth: "60%",
    textAlign: "right",
  },
  tapHint: {
    color: "rgba(255,255,255,0.1)",
    fontSize: 11,
    textAlign: "center",
    marginTop: 14,
    fontWeight: "500",
  },

  // Empty
  emptyWrap: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  emptySubtitle: {
    color: "#444",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },

  // Loading / Error
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  loadingText: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 14,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  retryText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
});