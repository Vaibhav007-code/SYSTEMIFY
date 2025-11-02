import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { THEME } from '../constants/theme';

const TimerModal = ({ visible, system, onComplete, onCancel }) => {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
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

  const handleComplete = () => {
    const minutes = Math.ceil(seconds / 60);
    
    if (minutes < 5) {
      Alert.alert(
        '⏱️ Too Quick!',
        'You need at least 5 minutes to verify completion. Keep going!',
        [{ text: 'Continue' }]
      );
      return;
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete(minutes);
    setSeconds(0);
    setIsRunning(false);
  };

  const handleCancel = () => {
    if (isRunning && seconds > 60) {
      Alert.alert(
        'Cancel Timer?',
        'Your progress will be lost. Are you sure?',
        [
          { text: 'Keep Going', style: 'cancel' },
          {
            text: 'Cancel',
            style: 'destructive',
            onPress: () => {
              setSeconds(0);
              setIsRunning(false);
              onCancel();
            },
          },
        ]
      );
    } else {
      setSeconds(0);
      setIsRunning(false);
      onCancel();
    }
  };

  if (!system) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <BlurView intensity={80} tint="dark" style={styles.blur}>
            <View style={styles.content}>
              <Text style={styles.title}>⚡ Focus Mode</Text>
              <Text style={styles.systemText}>{system.text}</Text>
              
              <View style={styles.timerContainer}>
                <Text style={styles.timer}>{formatTime(seconds)}</Text>
                <Text style={styles.timerLabel}>
                  {isRunning ? 'Time Elapsed' : 'Ready to Start'}
                </Text>
              </View>
              
              {!isRunning ? (
                <TouchableOpacity style={styles.startButton} onPress={handleStart}>
                  <BlurView intensity={40} tint="light" style={styles.buttonBlur}>
                    <Text style={styles.buttonText}>🚀 Start Timer</Text>
                  </BlurView>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
                  <BlurView intensity={40} tint="light" style={styles.buttonBlur}>
                    <Text style={styles.buttonText}>✓ Complete & Verify</Text>
                  </BlurView>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelText}>
                  {isRunning ? 'Cancel' : 'Close'}
                </Text>
              </TouchableOpacity>
              
              <View style={styles.hintContainer}>
                <Text style={styles.hint}>
                  💡 Minimum 5 minutes required to verify
                </Text>
                <Text style={styles.hint}>
                  No cheating - build real consistency!
                </Text>
              </View>
            </View>
          </BlurView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  container: {
    height: '75%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  blur: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 32,
    paddingBottom: 48,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: THEME.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  systemText: {
    fontSize: 16,
    color: THEME.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  timer: {
    fontSize: 72,
    fontWeight: '800',
    color: THEME.colors.primary,
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    marginTop: 8,
  },
  startButton: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  completeButton: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  buttonBlur: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
  hintContainer: {
    marginTop: 24,
    gap: 8,
  },
  hint: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    textAlign: 'center',
  },
});

export default TimerModal;