import { BlurView } from "expo-blur";
import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
  Dimensions,
  Modal,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  ShieldCheck,
  AlertTriangle,
  Info,
  Dna,
  Car,
  HardHat,
  Sprout,
  Plane,
  Factory,
  ChevronDown,
  RefreshCw,
  ArrowRight,
  Bot,
  Search,
} from "lucide-react-native";
import { LucideIcon } from "lucide-react-native";
import BurgerNav from "../../components/bottomnav";
import axios, { AxiosError } from "axios";

const { width } = Dimensions.get("window");

// ─── Config ────────────────────────────────────────────────────────────────────
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://api.perkart.in/api/ai";
const NEWS_LIMIT = 10;

// ─── Types ─────────────────────────────────────────────────────────────────────
interface NewsArticle {
  id: number;
  title: string;
  summary?: string;
  sector?: string;
  published_at?: string;
}

interface Pagination {
  total_pages: number;
  page: number;
  total: number;
  limit: number;
}

interface NewsResponse {
  success: boolean;
  news: NewsArticle[];
  pagination?: Pagination;
  error?: string;
}

interface StartSessionResponse {
  success: boolean;
  conversation_id: number | string;
  title?: string;
  summary?: string;
  error?: string;
}

interface Domain {
  name: string;
  sector: string;
  icon: LucideIcon;
  color: string;
}

// ─── Domain definitions ────────────────────────────────────────────────────────
const DOMAINS: Domain[] = [
  { name: "Bioscience",              sector: "Biopharma",               icon: Dna,     color: "#34D399" },
  { name: "Automotive",              sector: "Automotive",              icon: Car,     color: "#60A5FA" },
  { name: "Engineering",             sector: "Engineering",             icon: HardHat, color: "#FBBF24" },
  { name: "Artificial Intelligence", sector: "Artificial Intelligence", icon: Bot,     color: "#F87171" },
  { name: "Aviation",                sector: "Aviation",                icon: Plane,   color: "#22D3EE" },
  { name: "Manufacturing",           sector: "Manufacturing",           icon: Factory, color: "#A78BFA" },
];

// ─── API helpers ───────────────────────────────────────────────────────────────
const fetchNews = async (
  sector: string,
  page: number = 1,
  limit: number = NEWS_LIMIT
): Promise<NewsResponse> => {
  
  const response = await axios.get<NewsResponse>(`${BASE_URL}/news`, {
    params: { sector, page, limit },
    timeout: 30000,
  });
  return response.data;
};

const startNewsSession = async (
  user_id: string,
  news_id: number
): Promise<StartSessionResponse> => {
  const token = await AsyncStorage.getItem("token");  // ← this line must be present

  const response = await axios.post<StartSessionResponse>(
    `${BASE_URL}/start-news-session`,
    { user_id, news_id },
    {
      timeout: 30000,
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return response.data;
};

const formatDate = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// ─── News Item ─────────────────────────────────────────────────────────────────
interface NewsItemProps {
  item: NewsArticle;
  index: number;
  accentColor: string;
  onPress: (item: NewsArticle) => void;
  isLoading: boolean;
}

const NewsItem: React.FC<NewsItemProps> = ({ item, index, accentColor, onPress, isLoading }) => (
  <Animated.View entering={FadeInDown.delay(index * 55).duration(400)}>
    <Pressable
      style={({ pressed }) => [styles.newsItem, pressed && styles.newsItemPressed]}
      onPress={() => onPress(item)}
      disabled={isLoading}
    >
      <View style={[styles.newsAccent, { backgroundColor: accentColor }]} />

      <View style={{ flex: 1 }}>
        <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
        {item.summary ? (
          <Text style={styles.newsSummary} numberOfLines={2}>{item.summary}</Text>
        ) : null}
        <View style={styles.newsMeta}>
          {item.sector ? (
            <View style={[styles.newsSectorPill, { borderColor: `${accentColor}33`, backgroundColor: `${accentColor}0D` }]}>
              <Text style={[styles.newsSectorText, { color: accentColor }]}>{item.sector}</Text>
            </View>
          ) : null}
          {item.published_at ? (
            <Text style={styles.newsDate}>{formatDate(item.published_at)}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.newsArrow}>
        {isLoading ? (
          <ActivityIndicator size="small" color={accentColor} />
        ) : (
          <ArrowRight size={14} color="rgba(255,255,255,0.2)" />
        )}
      </View>
    </Pressable>
  </Animated.View>
);

// ─── News Feed ─────────────────────────────────────────────────────────────────
interface NewsFeedProps {
  domain: Domain;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ domain }) => {
  const router = useRouter();

  const [news, setNews]                     = useState<NewsArticle[]>([]);
  const [page, setPage]                     = useState<number>(1);
  const [loading, setLoading]               = useState<boolean>(false);
  const [hasMore, setHasMore]               = useState<boolean>(true);
  const [error, setError]                   = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState<number | null>(null);

  const loadNews = useCallback(async (pageNum: number = 1) => {
    if (loading) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchNews(domain.sector, pageNum, NEWS_LIMIT);
      if (data.success) {
        const incoming = data.news ?? [];
        setNews(prev => (pageNum === 1 ? incoming : [...prev, ...incoming]));
        setHasMore(
          data.pagination
            ? pageNum < data.pagination.total_pages
            : incoming.length === NEWS_LIMIT
        );
        setPage(pageNum);
      } else {
        setError(data.error ?? "Failed to load news.");
      }
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      setError(axiosErr.response?.data?.error ?? axiosErr.message ?? "Network error.");
    } finally {
      setLoading(false);
    }
  }, [domain.sector]);

  useEffect(() => { loadNews(1); }, [domain.sector]);

  const handleNewsPress = async (item: NewsArticle): Promise<void> => {
    if (sessionLoading !== null) return;
    try {
      setSessionLoading(item.id);
      const userId =
        (await AsyncStorage.getItem("user_id")) ??
        (await AsyncStorage.getItem("userId")) ??
        (await AsyncStorage.getItem("id"));
      if (!userId) { setError("User not found. Please log in again."); return; }
      const session = await startNewsSession(userId, item.id);
      if (session.success) {
        const params = new URLSearchParams({
          conversation_id: String(session.conversation_id),
          title: session.title ?? item.title,
          summary: session.summary ?? "",
          news_id: String(item.id),
          accent_color: domain.color,
        }).toString();
        (router as any).push(`/news-chat?${params}`);
      } else {
        setError(session.error ?? "Could not open article.");
      }
    } catch (err: unknown) {
      const axiosErr = err as AxiosError<{ error?: string }>;
      const msg = axiosErr.response?.data?.error ?? axiosErr.message ?? "";
      if (msg && !msg.includes("navigation") && !msg.includes("route")) {
        setError(msg || "Failed to open article.");
      }
    } finally {
      setSessionLoading(null);
    }
  };

  if (loading && news.length === 0) {
    return (
      <View style={styles.feedCenter}>
        <ActivityIndicator color={domain.color} size="small" />
        <Text style={styles.feedHint}>Loading {domain.name} intelligence…</Text>
      </View>
    );
  }

  if (error !== null && news.length === 0) {
    return (
      <View style={styles.feedCenter}>
        <AlertTriangle size={20} color="#FBBF24" />
        <Text style={styles.feedHint}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={() => loadNews(1)}>
          <RefreshCw size={13} color="#FFF" />
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      {error !== null && (
        <View style={styles.inlineError}>
          <AlertTriangle size={13} color="#FBBF24" />
          <Text style={styles.inlineErrorText}>{error}</Text>
        </View>
      )}

      {news.map((item, i) => (
        <NewsItem
          key={String(item.id)}
          item={item}
          index={i}
          accentColor={domain.color}
          onPress={handleNewsPress}
          isLoading={sessionLoading === item.id}
        />
      ))}

      {hasMore && (
        <Pressable
          style={[styles.loadMoreBtn, { borderColor: `${domain.color}2A` }]}
          onPress={() => loadNews(page + 1)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={domain.color} size="small" />
          ) : (
            <>
              <ChevronDown size={15} color={domain.color} />
              <Text style={[styles.loadMoreText, { color: domain.color }]}>Load More</Text>
            </>
          )}
        </Pressable>
      )}

      {!hasMore && news.length > 0 && (
        <Text style={styles.endHint}>— end of feed —</Text>
      )}
    </>
  );
};

// ─── Tutorial step dots ────────────────────────────────────────────────────────
function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 26 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === current ? 18 : 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: i === current ? "#FFF" : "rgba(255,255,255,0.15)",
          }}
        />
      ))}
    </View>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function Pulse(): React.ReactElement {
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const [step, setStep]                 = useState<number>(0);
  const [activeDomain, setActiveDomain] = useState<Domain>(DOMAINS[0]);
  const [pulseSearch, setPulseSearch]     = useState<string>("");
const [searchResults, setSearchResults] = useState<NewsArticle[]>([]);
const [searchLoading, setSearchLoading] = useState<boolean>(false);
const [searchActive, setSearchActive]   = useState<boolean>(false);
const router = useRouter();

  useEffect(() => {
    (async () => {
      const visited = await AsyncStorage.getItem("pulse_first");
      if (!visited) setShowTutorial(true);
    })();
  }, []);

  const tutorialSteps = [
    {
      icon: "🌐",
      title: "Global\nIntelligence",
      text: "Pulse captures, verifies, and structures data on failed and successful trials worldwide — turning scattered outcomes into shared institutional memory.",
    },
    {
      icon: "🔍",
      title: "Eliminate\nRepetition",
      text: "Stop reinventing the wheel. Every past experiment is searchable, structured, and actionable — so your team never repeats a costly mistake.",
    },
    {
      icon: "🛡",
      title: "Safer\nInnovation",
      text: "Significantly reduce preventable risk to human and animal life across research, engineering, and policy — before you commit.",
    },
  ];

  const nextStep = async (): Promise<void> => {
    if (step < tutorialSteps.length - 1) {
      setStep(step + 1);
    } else {
      setShowTutorial(false);
      await AsyncStorage.setItem("pulse_first", "true");
    }
  };

  const closeTutorial = async () => {
    setShowTutorial(false);
    await AsyncStorage.setItem("pulse_first", "true");
  };

  const handlePulseSearch = async () => {
  if (!pulseSearch.trim()) return;
  setSearchLoading(true);
  setSearchActive(true);
  try {
    const response = await axios.get<NewsResponse>(`${BASE_URL}/news`, {
      params: { search: pulseSearch.trim(), limit: 20 },
      timeout: 30000,
    });
    if (response.data.success) {
      setSearchResults(response.data.news ?? []);
    } else {
      Alert.alert("Search Error", response.data.error ?? "No results found.");
      setSearchResults([]);
    }
  } catch (err: unknown) {
    const axiosErr = err as AxiosError<{ error?: string }>;
    Alert.alert("Search Error", axiosErr.response?.data?.error ?? "Failed to search.");
    setSearchResults([]);
  } finally {
    setSearchLoading(false);
  }
};

const clearSearch = () => {
  setPulseSearch("");
  setSearchResults([]);
  setSearchActive(false);
};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.ambientGlow} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>

        {/* ── HEADER ── */}
        <View style={styles.header}>
          <BurgerNav active="pulse" />
          <Pressable
            onPress={() => { setStep(0); setShowTutorial(true); }}
            style={styles.infoBtn}
            hitSlop={12}
          >
            <Info size={16} color="rgba(255,255,255,0.35)" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 110 }}
        >

          {/* ── PULSE SEARCH ── */}
<Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.section}>
  <View style={styles.searchDivider}>
    <View style={styles.searchDividerLine} />
    <Text style={styles.searchDividerText}>Pulse Search</Text>
    <View style={styles.searchDividerLine} />
  </View>

  <Text style={styles.searchHint}>
    Search past research, experiments, risks, and outcomes.
  </Text>

  <View style={styles.searchBar}>
    <Search size={16} color="rgba(52,211,153,0.5)" />
    <TextInput
      style={styles.searchInput}
      placeholder="Search Pulse intelligence..."
      placeholderTextColor="rgba(255,255,255,0.2)"
      value={pulseSearch}
      onChangeText={(text) => {
        setPulseSearch(text);
        if (text === "") clearSearch();
      }}
      onSubmitEditing={handlePulseSearch}
      returnKeyType="search"
    />
    {pulseSearch.length > 0 && (
      <Pressable onPress={searchActive ? clearSearch : handlePulseSearch} style={styles.searchBtn}>
        <Text style={styles.searchBtnText}>{searchActive ? "✕" : "→"}</Text>
      </Pressable>
    )}
  </View>

  {/* Search Results */}
  {searchLoading && (
    <View style={{ paddingVertical: 20, alignItems: "center" }}>
      <ActivityIndicator color="#34D399" />
      <Text style={[styles.feedHint, { marginTop: 8 }]}>Searching Pulse…</Text>
    </View>
  )}

  {searchActive && !searchLoading && searchResults.length === 0 && (
    <View style={{ paddingVertical: 20, alignItems: "center" }}>
      <Text style={styles.feedHint}>No results found for "{pulseSearch}"</Text>
    </View>
  )}

  {searchActive && !searchLoading && searchResults.length > 0 && (
    <View style={{ marginTop: 16 }}>
      <Text style={[styles.sectionLabel, { marginBottom: 12 }]}>
        {searchResults.length} RESULTS
      </Text>
      {searchResults.map((item, i) => (
        <NewsItem
          key={String(item.id)}
          item={item}
          index={i}
          accentColor="#34D399"
          onPress={async (article) => {
            try {
              const userId =
                (await AsyncStorage.getItem("user_id")) ??
                (await AsyncStorage.getItem("userId")) ??
                (await AsyncStorage.getItem("id"));
              if (!userId) return;
              const session = await startNewsSession(userId, article.id);
              if (session.success) {
                const params = new URLSearchParams({
                  conversation_id: String(session.conversation_id),
                  title: session.title ?? article.title,
                  summary: session.summary ?? "",
                  news_id: String(article.id),
                  accent_color: "#34D399",
                }).toString();
                (router as any).push(`/news-chat?${params}`);
              }
            } catch {}
          }}
          isLoading={false}
        />
      ))}
    </View>
  )}
</Animated.View>


          {/* ── HERO ── */}
          <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
            <View style={styles.eyebrow}>
              <View style={[styles.eyebrowDot, { backgroundColor: "#34D399" }]} />
              <Text style={styles.eyebrowText}>Safety Intelligence</Text>
            </View>

            <Text style={styles.heroTitle}>Learn From{"\n"}The Past.</Text>

            <Text style={styles.heroSubtitle}>
              Global failure data, structured and searchable — so your next idea starts where others left off.
            </Text>
          </Animated.View>

          {/* ── STATUS BANNER ── */}
          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.section}>
            <BlurView intensity={20} tint="dark" style={styles.statusCard}>
              <View style={styles.statusIconWrap}>
                <ShieldCheck size={20} color="#34D399" strokeWidth={1.8} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusTitle}>All Systems Monitoring</Text>
                <Text style={styles.statusSub}>1.2M failure reports indexed · Updated live</Text>
              </View>
              <View style={styles.statusPulse}>
                <View style={styles.statusPulseDot} />
              </View>
            </BlurView>
          </Animated.View>

          {/* ── ABOUT STRIP ── */}
          <Animated.View entering={FadeInDown.delay(160).duration(500)} style={styles.section}>
            <View style={styles.aboutCard}>
              <Text style={styles.aboutText}>
                Perkart Pulse transforms scattered experimental data into{" "}
                <Text style={styles.aboutAccent}>shared institutional memory</Text>
                {" "}— enabling safer, faster, and more responsible innovation worldwide.
              </Text>
            </View>
          </Animated.View>

          {/* ── DOMAIN SELECTOR ── */}
          <Animated.View entering={FadeInDown.delay(220).duration(500)} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>DOMAINS</Text>
              <Text style={styles.sectionCount}>{DOMAINS.length} active</Text>
            </View>

            <View style={styles.domainGrid}>
              {DOMAINS.map((domain, i) => {
                const isActive = activeDomain.sector === domain.sector;
                const DomainIcon = domain.icon;
                return (
                  <Animated.View
                    key={domain.sector}
                    entering={FadeInDown.delay(i * 60 + 240).duration(400)}
                  >
                    <Pressable
                      style={[
                        styles.domainCard,
                        isActive && {
                          borderColor: `${domain.color}40`,
                          backgroundColor: `${domain.color}0C`,
                        },
                      ]}
                      onPress={() => setActiveDomain(domain)}
                    >
                      <View style={[
                        styles.domainIconWrap,
                        { backgroundColor: isActive ? `${domain.color}18` : "rgba(255,255,255,0.04)" },
                      ]}>
                        <DomainIcon
                          size={17}
                          color={isActive ? domain.color : "rgba(255,255,255,0.25)"}
                          strokeWidth={1.8}
                        />
                      </View>
                      <Text style={[
                        styles.domainName,
                        isActive && { color: domain.color },
                      ]}>
                        {domain.name}
                      </Text>
                    </Pressable>
                  </Animated.View>
                );
              })}
            </View>
          </Animated.View>

          {/* ── NEWS FEED ── */}
          <View style={styles.section}>
            <View style={styles.feedHeader}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>{activeDomain.name.toUpperCase()}</Text>
                <View style={[styles.liveTag, { backgroundColor: `${activeDomain.color}18` }]}>
                  <View style={[styles.liveDot, { backgroundColor: activeDomain.color }]} />
                  <Text style={[styles.liveText, { color: activeDomain.color }]}>LIVE</Text>
                </View>
              </View>
            </View>

            <NewsFeed key={activeDomain.sector} domain={activeDomain} />
          </View>

          
        </ScrollView>
      </SafeAreaView>

      {/* ── TUTORIAL MODAL ── */}
      <Modal visible={showTutorial} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />

          <Animated.View
            entering={FadeInUp.duration(400).springify()}
            style={styles.modalCard}
          >
            <View style={styles.modalIconWrap}>
              <Text style={styles.modalIcon}>{tutorialSteps[step].icon}</Text>
            </View>

            <Text style={styles.modalStep}>
              {step + 1} of {tutorialSteps.length}
            </Text>

            <Text style={styles.modalTitle}>{tutorialSteps[step].title}</Text>
            <Text style={styles.modalDesc}>{tutorialSteps[step].text}</Text>

            <StepDots total={tutorialSteps.length} current={step} />

            <Pressable style={styles.modalBtn} onPress={nextStep}>
              <Text style={styles.modalBtnText}>
                {step === tutorialSteps.length - 1 ? "Get Started" : "Continue"}
              </Text>
            </Pressable>

            {step < tutorialSteps.length - 1 && (
              <Pressable onPress={closeTutorial} hitSlop={12} style={{ marginTop: 16 }}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080808" },

  ambientGlow: {
    position: "absolute",
    top: -120,
    alignSelf: "center",
    width: width * 1.3,
    height: width * 1.3,
    borderRadius: width * 0.65,
    backgroundColor: "rgba(52,211,153,0.025)",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 10,
  },

  infoBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
  },

  hero: {
    paddingHorizontal: 26,
    marginTop: 44,
    marginBottom: 34,
  },

  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 16,
  },

  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  eyebrowText: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.38)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },

  heroTitle: {
    fontSize: 42,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -1,
    lineHeight: 50,
    marginBottom: 14,
  },

  heroSubtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.38)",
    lineHeight: 23,
    letterSpacing: 0.1,
    maxWidth: "90%",
  },

  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  sectionLabel: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.8,
  },

  sectionCount: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 0.4,
  },

  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 20,
    backgroundColor: "rgba(52,211,153,0.04)",
    borderWidth: 1,
    borderColor: "rgba(52,211,153,0.12)",
    gap: 14,
    overflow: "hidden",
  },

  statusIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(52,211,153,0.1)",
    borderWidth: 1,
    borderColor: "rgba(52,211,153,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  statusTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },

  statusSub: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 12,
    marginTop: 2,
    letterSpacing: 0.1,
  },

  statusPulse: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  statusPulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#34D399",
  },

  aboutCard: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    backgroundColor: "rgba(255,255,255,0.025)",
  },

  aboutText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.38)",
    lineHeight: 22,
    letterSpacing: 0.1,
  },

  aboutAccent: {
    color: "rgba(255,255,255,0.7)",
    fontWeight: "600",
  },

  domainGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  domainCard: {
    width: (width - 50) / 2,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    backgroundColor: "rgba(255,255,255,0.03)",
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  domainIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  domainName: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
    letterSpacing: -0.1,
  },

  feedHeader: { marginBottom: 0 },

  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },

  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },

  liveText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  newsItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.025)",
    padding: 16,
    borderRadius: 18,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 0,
  },

  newsItemPressed: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: "rgba(255,255,255,0.1)",
  },

  newsAccent: {
    width: 3,
    borderRadius: 2,
    marginRight: 14,
    alignSelf: "stretch",
    minHeight: 38,
    opacity: 0.8,
  },

  newsTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    letterSpacing: -0.1,
  },

  newsSummary: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 13,
    marginTop: 5,
    lineHeight: 18,
  },

  newsMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  newsSectorPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },

  newsSectorText: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  newsDate: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 11,
  },

  newsArrow: {
    width: 26,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  feedCenter: {
    alignItems: "center",
    paddingVertical: 36,
    gap: 10,
  },

  feedHint: {
    color: "rgba(255,255,255,0.25)",
    fontSize: 13,
    textAlign: "center",
  },

  inlineError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: "rgba(251,191,36,0.06)",
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(251,191,36,0.15)",
  },

  inlineErrorText: {
    color: "#FBBF24",
    fontSize: 12,
    flex: 1,
  },

  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  retryText: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "600",
  },

  loadMoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
    backgroundColor: "rgba(255,255,255,0.02)",
  },

  loadMoreText: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },

  endHint: {
    color: "rgba(255,255,255,0.1)",
    fontSize: 12,
    textAlign: "center",
    paddingVertical: 20,
    letterSpacing: 0.5,
  },

  // ── Pulse Search
  searchDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  searchDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  searchDividerText: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  searchHint: {
    fontSize: 13,
    color: "rgba(255,255,255,0.3)",
    marginBottom: 12,
    lineHeight: 19,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(52,211,153,0.04)",
    borderWidth: 1,
    borderColor: "rgba(52,211,153,0.12)",
    paddingHorizontal: 16,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: "#FFF",
    fontSize: 15,
  },

  searchBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#34D399",
    alignItems: "center",
    justifyContent: "center",
  },

  searchBtnText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "700",
  },

  // ── Tutorial Modal
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 40,
    paddingHorizontal: 16,
  },

  modalCard: {
    backgroundColor: "#111",
    padding: 28,
    paddingBottom: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
  },

  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  modalIcon: { fontSize: 22 },

  modalStep: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  modalTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    textAlign: "center",
    lineHeight: 32,
    marginBottom: 12,
  },

  modalDesc: {
    fontSize: 15,
    color: "rgba(255,255,255,0.42)",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 28,
    maxWidth: "90%",
  },

  modalBtn: {
    width: "100%",
    height: 52,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  modalBtnText: {
    fontWeight: "700",
    fontSize: 15,
    color: "#080808",
    letterSpacing: 0.1,
  },

  skipText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.22)",
    fontWeight: "500",
  },
});