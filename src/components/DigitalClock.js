import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';

const DigitalClock = ({ onPress }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatDate = (date) => {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    const day = days[date.getDay()];
    const month = months[date.getMonth()];
    const dateNum = date.getDate();
    
    return `${day}, ${month} ${dateNum}`;
  };

  const seconds = time.getSeconds();

  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      onPress={onPress}
      style={styles.container}
    >
      <BlurView intensity={20} tint="dark" style={styles.blur}>
        <View style={styles.content}>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(time)}</Text>
            <View style={styles.secondsContainer}>
              <Text style={styles.secondsText}>{seconds.toString().padStart(2, '0')}</Text>
            </View>
          </View>
          
          <Text style={styles.dateText}>{formatDate(time)}</Text>
          
          <View style={styles.hint}>
            <Text style={styles.hintText}>⏰ Tap to set reminder time</Text>
          </View>
        </View>
      </BlurView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  blur: {
    overflow: 'hidden',
  },
  content: {
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 56,
    fontWeight: '800',
    color: '#fff',
    fontVariant: ['tabular-nums'],
    letterSpacing: -2,
  },
  secondsContainer: {
    marginLeft: 8,
    marginBottom: 8,
  },
  secondsText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    opacity: 0.6,
    fontVariant: ['tabular-nums'],
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 12,
  },
  hint: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  hintText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default DigitalClock;