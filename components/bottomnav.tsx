import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";
import {
  LayoutGrid,
  Hammer,
  Activity,
  UserCircle,
  X,
  ChevronRight,
} from "lucide-react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInLeft,
  SlideOutLeft,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

type NavItemID = "home" | "forge" | "pulse" | "profile";

interface NavItem {
  id: NavItemID;
  label: string;
  desc: string;
  path: string;
  icon: React.ElementType;
}

export default function BurgerNav({ active }: { active: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const navItems: NavItem[] = [
    {
      id: "home",
      label: "Home",
      desc: "Overview & navigation",
      path: "/(tabs)/home",
      icon: LayoutGrid,
    },
    {
      id: "forge",
      label: "Forge",
      desc: "Innovation intelligence",
      path: "/(tabs)/forge",
      icon: Hammer,
    },
    {
      id: "pulse",
      label: "Pulse",
      desc: "Safety & risk insights",
      path: "/(tabs)/pulse",
      icon: Activity,
    },
    {
      id: "profile",
      label: "Profile",
      desc: "Account & identity",
      path: "/(tabs)/profile",
      icon: UserCircle,
    },
  ];

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    setTimeout(() => router.push(path as any), 150);
  };

  return (
    <View>
      {/* BURGER BUTTON */}
      <Pressable onPress={() => setIsOpen(true)} style={styles.burgerTrigger}>
        <View style={styles.triggerInner}>
          <View style={styles.burgerLine} />
          <View style={[styles.burgerLine, { width: 14 }]} />
        </View>
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          {/* BACKDROP */}
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(200)}
            style={styles.backdrop}
          >
            <Pressable style={{ flex: 1 }} onPress={() => setIsOpen(false)} />
          </Animated.View>

          {/* DRAWER */}
          <Animated.View
            entering={SlideInLeft.duration(300)}
            exiting={SlideOutLeft.duration(250)}
            style={[styles.drawer, { paddingTop: insets.top + 20 }]}
          >
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />

            <View style={styles.drawerContent}>
              {/* BRAND */}
              <View style={styles.brandHeader}>
                <View style={styles.brandLeft}>
                  <Image
                    source={require("../assets/images/logo.jpg")}
                    style={styles.logo}
                  />
                  <Text style={styles.brandName}>PERKART</Text>
                </View>

                <Pressable onPress={() => setIsOpen(false)}>
                  <X size={22} color="#888" />
                </Pressable>
              </View>

              <Text style={styles.brandTagline}>
                Smarter innovation. Safer progress.
              </Text>

              <View style={styles.divider} />

              {/* NAVIGATION */}
              <View style={styles.navList}>
                {navItems.map((item) => {
                  const isActive = active === item.id;
                  const Icon = item.icon;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => handleNavigate(item.path)}
                      style={[styles.navItem, isActive && styles.navItemActive]}
                    >
                      <View style={styles.navMain}>
                        <Icon
                          size={20}
                          color={isActive ? "#FFF" : "#666"}
                        />

                        <View>
                          <Text
                            style={[
                              styles.label,
                              isActive && styles.labelActive,
                            ]}
                          >
                            {item.label}
                          </Text>
                          <Text style={styles.desc}>{item.desc}</Text>
                        </View>
                      </View>

                      <ChevronRight size={16} color="#333" />
                    </Pressable>
                  );
                })}
              </View>

              {/* FOOTER */}
              <View style={[styles.footer, { paddingBottom: insets.bottom + 30 }]}>
                <Text style={styles.footerText}>Perkart v2.1</Text>
                <Text style={styles.footerSub}>
                  Secure • Encrypted • Global Intelligence
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  burgerTrigger: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },

  triggerInner: { gap: 5, alignItems: "flex-start" },
  burgerLine: { height: 2, width: 20, backgroundColor: "#FFF" },

  modalOverlay: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.6)" },

  drawer: {
    width: width * 0.82,
    height: "100%",
    backgroundColor: "#000",
  },

  drawerContent: { flex: 1, paddingHorizontal: 24 },

  brandHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 70,
  },

  brandLeft: { flexDirection: "row", alignItems: "center", gap: 12 },

  logo: { width: 36, height: 36, borderRadius: 10 },

  brandName: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 2,
  },

  brandTagline: {
    color: "#888",
    marginTop: 6,
    fontSize: 13,
  },

  divider: { height: 1, backgroundColor: "#222", marginVertical: 24 },

  navList: { flex: 1 },

  navItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#111",
  },

  navItemActive: { backgroundColor: "rgba(255,255,255,0.03)" },

  navMain: { flexDirection: "row", gap: 14, alignItems: "center" },

  label: { fontSize: 16, color: "#FFF", fontWeight: "600" },

  labelActive: { fontWeight: "800" },

  desc: { fontSize: 12, color: "#777", marginTop: 2 },

  footer: { marginTop: "auto" },

  footerText: { color: "#555", fontSize: 12 },

  footerSub: { color: "#333", fontSize: 11, marginTop: 4 },
});