import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { THEME } from '../constants/theme';

const FocusModeScreen = () => {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(25); // minutes
  
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
      
      // Pulse animation while running
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => {
      clearInterval(interval);
    };
  }, [isRunning]);

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setIsRunning(true);
  };

  const handlePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(false);
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(false);
    setSeconds(0);
  };

  const durations = [5, 10, 15, 25, 30, 45, 60];

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Focus Timer</Text>
            <Text style={styles.subtitle}>Deep work session tracker</Text>
          </View>

          {/* Main Timer Display */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <LinearGradient
              colors={isRunning ? THEME.colors.gradientRed : THEME.colors.gradientGold}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.timerCircle}
            >
              <View style={styles.timerInner}>
                <Text style={styles.timerText}>{formatTime(seconds)}</Text>
                <Text style={styles.timerLabel}>
                  {isRunning ? 'In Progress' : 'Ready'}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Controls */}
          <View style={styles.controls}>
            {!isRunning ? (
              <TouchableOpacity onPress={handleStart}>
                <LinearGradient
                  colors={THEME.colors.gradientRed}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>▶ Start</Text>
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handlePause}>
                <LinearGradient
                  colors={THEME.colors.gradientGold}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>⏸ Pause</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {seconds > 0 && (
              <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Durations */}
          <View style={styles.durationsSection}>
            <Text style={styles.sectionTitle}>Quick Sessions</Text>
            <View style={styles.durationsGrid}>
              {durations.map(duration => (
                <TouchableOpacity
                  key={duration}
                  style={[
                    styles.durationChip,
                    selectedDuration === duration && styles.durationChipActive
                  ]}
                  onPress={() => {
                    setSelectedDuration(duration);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={[
                    styles.durationText,
                    selectedDuration === duration && styles.durationTextActive
                  ]}>
                    {duration}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tips */}
          <View style={styles.tipsSection}>
            <LinearGradient
              colors={['#343434', '#2A2A2A']}
              style={styles.tipsCard}
            >
              <Text style={styles.tipsTitle}>🧘 Focus Tips</Text>
              <View style={styles.tipsList}>
                <Text style={styles.tip}>• Remove all distractions before starting</Text>
                <Text style={styles.tip}>• Take deep breaths, center yourself</Text>
                <Text style={styles.tip}>• One task at a time, full attention</Text>
                <Text style={styles.tip}>• Rest between sessions</Text>
              </View>
            </LinearGradient>
          </View>

          {/* Stats */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Session Stats</Text>
            <View style={styles.statsGrid}>
              <LinearGradient
                colors={THEME.colors.gradientRed}
                style={styles.statCard}
              >
                <Text style={styles.statNumber}>{Math.floor(seconds / 60)}</Text>
                <Text style={styles.statLabel}>Minutes</Text>
              </LinearGradient>
              
              <LinearGradient
                colors={THEME.colors.gradientGold}
                style={styles.statCard}
              >
                <Text style={styles.statNumber}>1</Text>
                <Text style={styles.statLabel}>Session</Text>
              </LinearGradient>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 32,
  },
  title: {
    ...THEME.typography.h1,
    color: THEME.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    ...THEME.typography.body,
    color: THEME.colors.textSecondary,
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    ...THEME.shadows.glow,
  },
  timerInner: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#1F1F1F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 64,
    fontWeight: '800',
    color: THEME.colors.text,
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: 16,
    color: THEME.colors.textMuted,
    marginTop: 8,
    fontWeight: '600',
  },
  controls: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 40,
  },
  primaryButton: {
    paddingVertical: 20,
    borderRadius: THEME.borderRadius.xl,
    alignItems: 'center',
    ...THEME.shadows.medium,
  },
  primaryButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  resetButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 16,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
  durationsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    ...THEME.typography.h3,
    color: THEME.colors.text,
    marginBottom: 16,
  },
  durationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  durationChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#2A2A2A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  durationChipActive: {
    backgroundColor: '#343434',
    borderColor: THEME.colors.primary,
  },
  durationText: {
    fontSize: 16,
    color: THEME.colors.textSecondary,
    fontWeight: '600',
  },
  durationTextActive: {
    color: THEME.colors.primary,
  },
  tipsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  tipsCard: {
    padding: 24,
    borderRadius: THEME.borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: 16,
  },
  tipsList: {
    gap: 12,
  },
  tip: {
    fontSize: 15,
    color: THEME.colors.textSecondary,
    lineHeight: 22,
  },
  statsSection: {
    paddingHorizontal: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: THEME.borderRadius.xl,
    alignItems: 'center',
    ...THEME.shadows.medium,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#000000',
    opacity: 0.8,
  },
});

export default FocusModeScreen;