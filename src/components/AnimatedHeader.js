import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';

const AnimatedHeader = ({ onSettingsPress, quote }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(20, 20, 20, 1)', 'rgba(20, 20, 20, 0.98)']}
        style={styles.gradient}
      >
        <View style={styles.topRow}>
          <View style={styles.titleSection}>
            <Text style={styles.greeting}>Breathe. Focus. Execute.</Text>
            <Text style={styles.name}>Vaibhav 🧘‍♂️</Text>
          </View>
          
          <TouchableOpacity onPress={onSettingsPress} activeOpacity={0.7}>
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
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: 44, // Reduced from 50
  },
  gradient: {
    paddingHorizontal: 20,
    paddingBottom: 16, // Reduced from 20
    borderBottomLeftRadius: THEME.borderRadius.xl,
    borderBottomRightRadius: THEME.borderRadius.xl,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12, // Reduced from 16
  },
  titleSection: {
    flex: 1,
    marginRight: 12,
  },
  greeting: {
    fontSize: 11, // Reduced from 12
    color: THEME.colors.accent,
    fontWeight: '600',
    marginBottom: 2, // Reduced from 4
    letterSpacing: 0.5,
    fontStyle: 'italic',
  },
  name: {
    fontSize: 26, // Reduced from 28
    fontWeight: '800',
    color: THEME.colors.text,
  },
  settingsButton: {
    width: 42, // Reduced from 44
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingsIcon: {
    fontSize: 19, // Reduced from 20
  },
  quoteCard: {
    borderRadius: THEME.borderRadius.md,
    padding: 12, // Reduced from 14
  },
  quoteContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quoteEmoji: {
    fontSize: 18, // Reduced from 20
    marginRight: 10,
  },
  quoteText: {
    flex: 1,
    fontSize: 12, // Reduced from 13
    color: '#000000',
    fontWeight: '600',
    lineHeight: 18, // Reduced from 20
    fontStyle: 'italic',
  },
});

export default AnimatedHeader;