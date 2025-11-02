import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { THEME } from '../constants/theme';

const SystemCard = ({ system, onComplete, onDelete }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (system.verified) {
      // If verified, show delete option
      handleVerifiedPress();
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Confirm before completing
    Alert.alert(
      '✓ Mark as Done?',
      `Complete: ${system.text}`,
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Done!',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onComplete(system.id);
          },
        },
      ]
    );
  };

  const handleVerifiedPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    Alert.alert(
      '🗑️ Remove Completed Task?',
      'This will hide the task but keep your analytics.',
      [
        { text: 'Keep It', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onDelete(system.id);
          },
        },
      ]
    );
  };

  const handleLongPress = () => {
    if (system.verified) {
      handleVerifiedPress();
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    Alert.alert(
      'Edit System',
      system.text,
      [
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(system.id),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <Animated.View 
      style={[
        { transform: [{ scale: scaleAnim }] },
        system.verified && styles.verifiedWrapper
      ]}
    >
      <TouchableOpacity
        style={styles.container}
        onPress={handlePress}
        onLongPress={handleLongPress}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={system.verified ? ['#2A2A2A', '#1F1F1F'] : ['#343434', '#2A2A2A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            {/* Checkbox */}
            <View style={styles.checkboxWrapper}>
              {!system.verified ? (
                <View style={styles.checkboxEmpty}>
                  <LinearGradient
                    colors={THEME.colors.gradientRed}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.checkboxRing}
                  />
                </View>
              ) : (
                <LinearGradient
                  colors={THEME.colors.gradientGold}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.checkboxFilled}
                >
                  <Text style={styles.checkmark}>✓</Text>
                </LinearGradient>
              )}
            </View>
            
            {/* Text */}
            <View style={styles.textContainer}>
              <Text style={[styles.title, system.verified && styles.titleVerified]}>
                {system.text}
              </Text>
              
              {system.verified && (
                <View style={styles.doneBadge}>
                  <Text style={styles.doneText}>✓ Completed</Text>
                </View>
              )}
            </View>

            {/* Action */}
            {!system.verified ? (
              <View style={styles.tapHint}>
                <Text style={styles.tapText}>Tap</Text>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.deleteHint}
                onPress={handleVerifiedPress}
              >
                <Text style={styles.deleteText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    ...THEME.shadows.medium,
  },
  verifiedWrapper: {
    opacity: 0.7,
  },
  gradient: {
    borderRadius: THEME.borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  checkboxWrapper: {
    marginRight: 14,
  },
  checkboxEmpty: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxFilled: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#000000',
    fontSize: 22,
    fontWeight: 'bold',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.colors.text,
    lineHeight: 22,
  },
  titleVerified: {
    color: THEME.colors.textMuted,
    textDecorationLine: 'line-through',
  },
  doneBadge: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  doneText: {
    fontSize: 11,
    color: THEME.colors.accent,
    fontWeight: '600',
  },
  tapHint: {
    backgroundColor: 'rgba(229, 9, 20, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  tapText: {
    fontSize: 11,
    color: THEME.colors.primary,
    fontWeight: '700',
  },
  deleteHint: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  deleteText: {
    fontSize: 18,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
});

export default React.memo(SystemCard);