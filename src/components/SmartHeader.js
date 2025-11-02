import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MOTIVATIONAL_QUOTES } from '../constants/quotes';
import { THEME } from '../constants/theme';

const SmartHeader = ({ onSettingsPress }) => {
  const [quote, setQuote] = useState(MOTIVATIONAL_QUOTES[0]);

  useEffect(() => {
    const today = new Date().toDateString();
    const seed = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = seed % MOTIVATIONAL_QUOTES.length;
    setQuote(MOTIVATIONAL_QUOTES[index]);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.name}>Vaibhav</Text>
        </View>
        
        <TouchableOpacity onPress={onSettingsPress}>
          <LinearGradient
            colors={['#343434', '#2A2A2A']}
            style={styles.settingsButton}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      
      <LinearGradient
        colors={THEME.colors.gradientAccent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.quoteCard}
      >
        <View style={styles.quoteContent}>
          <Text style={styles.quoteEmoji}>{quote.emoji}</Text>
          <Text style={styles.quoteText}>"{quote.text}"</Text>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '500',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  name: {
    ...THEME.typography.h1,
    color: THEME.colors.text,
  },
  settingsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    ...THEME.shadows.small,
  },
  settingsIcon: {
    fontSize: 22,
  },
  quoteCard: {
    borderRadius: THEME.borderRadius.xl,
    padding: 20,
    ...THEME.shadows.glow,
  },
  quoteContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quoteEmoji: {
    fontSize: 28,
    marginRight: 12,
  },
  quoteText: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
    lineHeight: 24,
    fontStyle: 'italic',
  },
});

export default React.memo(SmartHeader);