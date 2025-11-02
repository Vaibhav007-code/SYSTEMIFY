import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const StreakCounter = ({ currentStreak, bestStreak }) => {
  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.streakBox}>
        <Text style={styles.streakNumber}>{currentStreak}</Text>
        <Text style={styles.streakLabel}>Day Streak</Text>
        <Text style={styles.fire}>🔥</Text>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.streakBox}>
        <Text style={styles.streakNumber}>{bestStreak}</Text>
        <Text style={styles.streakLabel}>Best Streak</Text>
        <Text style={styles.fire}>⭐</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginVertical: 16,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  streakBox: {
    alignItems: 'center',
    flex: 1,
  },
  streakNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    fontWeight: '600',
  },
  fire: {
    fontSize: 24,
    marginTop: 8,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 16,
  },
});

export default StreakCounter;