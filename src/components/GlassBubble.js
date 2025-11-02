import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { THEME } from '../constants/theme';

const GlassBubble = ({ 
  children, 
  style, 
  intensity = 80, 
  padding = 20,
  borderRadius = THEME.borderRadius.lg,
}) => {
  return (
    <View style={[styles.container, { borderRadius }, style]}>
      <BlurView intensity={intensity} tint="dark" style={[styles.blur, { borderRadius }]}>
        <View style={[styles.content, { padding, borderRadius }]}>
          {children}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: THEME.colors.borderBright,
    backgroundColor: THEME.colors.glass,
    ...THEME.shadows.medium,
  },
  blur: {
    overflow: 'hidden',
  },
  content: {
    backgroundColor: THEME.colors.glass,
  },
});

export default React.memo(GlassBubble);