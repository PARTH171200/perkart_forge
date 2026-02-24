import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { 
  ShieldAlert, 
  Search, 
  History, 
  Zap, 
  Skull, 
  Binary, 
  ChevronRight,
  Filter
} from 'lucide-react-native';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';

// --- Hardcoded "Pulse" Intelligence Data ---
const RISK_DATABASE = [
  {
    id: '1',
    sector: 'BIOPHARMA',
    incident: 'Cytokine Storm in TGN1412 Trial',
    lesson: 'Micro-dosing is mandatory for high-affinity antibodies.',
    impact: 'Fatalities Narrowly Avoided',
    severity: 'CRITICAL',
    color: '#ff4444'
  },
  {
    id: '2',
    sector: 'AEROSPACE',
    incident: 'Ariane 5 Flight 501',
    lesson: 'Integer overflow in legacy code integration.',
    impact: '$370M Loss',
    severity: 'HIGH',
    color: '#ffbb33'
  },
  {
    id: '3',
    sector: 'STRUCTURAL',
    incident: 'Hyatt Regency Walkway Collapse',
    lesson: 'Minor design changes in load-bearing rods can double the stress.',
    impact: '114 Lives Lost',
    severity: 'CRITICAL',
    color: '#ff4444'
  }
];

export default function PerkartPulse() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={styles.container}>
      {/* 1. TOP STATUS BAR */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.statusText}>SYSTEM_PULSE: <Text style={{color: '#00ff00'}}>ACTIVE</Text></Text>
          <Text style={styles.title}>Safety Forensics</Text>
        </View>
        <View style={styles.checkButton}>
          <ShieldAlert color="#fff" size={20} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* 2. THE "QUICK CHECK" TOOL (The 'How it Works' part) */}
        <View style={styles.searchSection}>
          <Text style={styles.label}>RUN SAFETY CROSS-CHECK</Text>
          <View style={styles.searchBox}>
            <TextInput 
              style={styles.input}
              placeholder="Paste your Forge idea here (e.g. mRNA delivery...)"
              placeholderTextColor="#444"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <Pressable style={styles.scanButton}>
              <Search color="#000" size={18} />
            </Pressable>
          </View>
          <Text style={styles.hint}>Pulse will scan 50 years of failure data to find risks.</Text>
        </View>

        {/* 3. LIVE INCIDENT FEED */}
        <View style={styles.feedHeader}>
          <Text style={styles.sectionTitle}>HISTORICAL_AUTOPSIES</Text>
          <Filter color="#71717a" size={16} />
        </View>

        {RISK_DATABASE.map((item, index) => (
          <Animated.View 
            key={item.id} 
            entering={FadeIn.delay(index * 200)}
            style={styles.incidentCard}
          >
            <View style={styles.incidentSideBar}>
              <View style={[styles.severityDot, { backgroundColor: item.color }]} />
              <View style={styles.line} />
            </View>

            <View style={styles.incidentContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.sectorText}>{item.sector}</Text>
                <Text style={[styles.severityText, { color: item.color }]}>{item.severity}</Text>
              </View>
              
              <Text style={styles.incidentTitle}>{item.incident}</Text>
              
              <View style={styles.lessonBox}>
                <History size={14} color="#00ff00" />
                <Text style={styles.lessonText}>{item.lesson}</Text>
              </View>

              <View style={styles.footer}>
                <Text style={styles.impactText}>IMPACT: {item.impact}</Text>
                <ChevronRight size={16} color="#444" />
              </View>
            </View>
          </Animated.View>
        ))}

        {/* 4. DATA METRICS */}
        <View style={styles.statsContainer}>
            <View style={styles.statBox}>
                <Binary size={20} color="#71717a" />
                <Text style={styles.statNum}>1.2M+</Text>
                <Text style={styles.statLabel}>Failed Trials</Text>
            </View>
            <View style={styles.statBox}>
                <Skull size={20} color="#71717a" />
                <Text style={styles.statNum}>45k</Text>
                <Text style={styles.statLabel}>Risk Patterns</Text>
            </View>
            <View style={styles.statBox}>
                <Zap size={20} color="#71717a" />
                <Text style={styles.statNum}>Real-time</Text>
                <Text style={styles.statLabel}>Forge Sync</Text>
            </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505', paddingHorizontal: 20 },
  topBar: { marginTop: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  statusText: { color: '#444', fontSize: 10, fontWeight: 'bold', letterSpacing: 2 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800' },
  checkButton: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#ff4444', justifyContent: 'center', alignItems: 'center' },
  
  searchSection: { backgroundColor: '#0f0f0f', padding: 20, borderRadius: 20, borderLeftWidth: 4, borderLeftColor: '#ff4444' },
  label: { color: '#ff4444', fontSize: 10, fontWeight: '900', marginBottom: 12 },
  searchBox: { flexDirection: 'row', backgroundColor: '#1a1a1a', borderRadius: 12, padding: 4 },
  input: { flex: 1, color: '#fff', paddingHorizontal: 12, fontSize: 14 },
  scanButton: { backgroundColor: '#fff', padding: 10, borderRadius: 10 },
  hint: { color: '#444', fontSize: 11, marginTop: 10, fontStyle: 'italic' },

  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, marginBottom: 20, alignItems: 'center' },
  sectionTitle: { color: '#71717a', fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },
  
  incidentCard: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#0f0f0f', borderRadius: 15, padding: 15, borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  incidentSideBar: { alignItems: 'center', marginRight: 15 },
  severityDot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  line: { flex: 1, width: 1, backgroundColor: '#222', marginTop: 10 },
  
  incidentContent: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  sectorText: { color: '#444', fontSize: 10, fontWeight: 'bold' },
  severityText: { fontSize: 10, fontWeight: 'bold' },
  incidentTitle: { color: '#eee', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  
  lessonBox: { flexDirection: 'row', gap: 8, backgroundColor: '#00ff0010', padding: 10, borderRadius: 8, alignItems: 'center' },
  lessonText: { color: '#00ff00', fontSize: 12, flex: 1, lineHeight: 18 },
  
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, alignItems: 'center' },
  impactText: { color: '#71717a', fontSize: 11, fontWeight: '600' },

  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 40 },
  statBox: { alignItems: 'center', backgroundColor: '#0f0f0f', padding: 15, borderRadius: 15, width: '30%' },
  statNum: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 8 },
  statLabel: { color: '#444', fontSize: 10, marginTop: 4 }
});