import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MOTIVATIONAL_QUOTES } from '../constants/quotes';

const MotivationalHeader = () => {
  const [quote, setQuote] = useState('');

  useEffect(() => {
    // Get daily quote (same quote for the whole day)
    const today = new Date().toDateString();
    const seed = today.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const index = seed % MOTIVATIONAL_QUOTES.length;
    setQuote(MOTIVATIONAL_QUOTES[index]);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hey Vaibhav 👋</Text>
      <Text style={styles.quote}>"{quote}"</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  quote: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#667eea',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 24,
  },
});

export default MotivationalHeader;