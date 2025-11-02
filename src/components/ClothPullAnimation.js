import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';

const ClothPullAnimation = ({ refreshing }) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (refreshing) {
      // Spinning animation
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ).start();

      // Pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleValue, {
            toValue: 1.1,
            duration: 750,
            useNativeDriver: true,
          }),
          Animated.timing(scaleValue, {
            toValue: 1,
            duration: 750,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      spinValue.setValue(0);
      scaleValue.setValue(1);
    }
  }, [refreshing]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (!refreshing) return null;

  return (
    <View style={styles.container}>
      {/* Wrinkle Effects */}
      <View style={styles.wrinkleLayer}>
        <LinearGradient
          colors={['transparent', 'rgba(212, 175, 55, 0.15)', 'transparent']}
          style={styles.wrinkle}
        />
        <LinearGradient
          colors={['transparent', 'rgba(229, 9, 20, 0.1)', 'transparent']}
          style={[styles.wrinkle, { marginTop: 8 }]}
        />
        <LinearGradient
          colors={['transparent', 'rgba(212, 175, 55, 0.15)', 'transparent']}
          style={[styles.wrinkle, { marginTop: 8 }]}
        />
      </View>

      {/* Meditation Icon */}
      <Animated.View 
        style={[
          styles.iconContainer,
          {
            transform: [
              { rotate: spin },
              { scale: scaleValue }
            ],
          }
        ]}
      >
        <LinearGradient
          colors={THEME.colors.gradientGold}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconCircle}
        >
          <Text style={styles.icon}>🧘‍♂️</Text>
        </LinearGradient>
      </Animated.View>

      <Text style={styles.text}>Refreshing practice...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginTop: 20,
  },
  wrinkleLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    opacity: 0.5,
  },
  wrinkle: {
    height: 2,
    width: '100%',
  },
  iconContainer: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    ...THEME.shadows.glow,
  },
  icon: {
    fontSize: 36,
  },
  text: {
    position: 'absolute',
    bottom: 5,
    fontSize: 13,
    color: THEME.colors.accent,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});

export default ClothPullAnimation;