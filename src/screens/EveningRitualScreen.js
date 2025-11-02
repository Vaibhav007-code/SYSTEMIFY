import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';

import {
  getTomorrowSystems,
  addSystemForTomorrow,
  deleteSystem,
  markEveningRitualDone,
} from '../utils/storage';

import { THEME } from '../constants/theme';
import { SYSTEM_TEMPLATES } from '../constants/quotes';

const EveningRitualScreen = ({ navigation }) => {
  const [newSystemText, setNewSystemText] = useState('');
  const [tomorrowSystems, setTomorrowSystems] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadTomorrowSystems();
    }, [])
  );

  const loadTomorrowSystems = async () => {
    const systems = await getTomorrowSystems();
    setTomorrowSystems(systems);
  };

  const handleAddSystem = async () => {
    if (!newSystemText.trim()) {
      Alert.alert('Empty', 'Please enter a system first.');
      return;
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    await addSystemForTomorrow(newSystemText.trim(), 30);
    setNewSystemText('');
    await loadTomorrowSystems();
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDeleteSystem = async (systemId) => {
    await deleteSystem(systemId);
    await loadTomorrowSystems();
  };

  const handleCompleteRitual = async () => {
    if (tomorrowSystems.length === 0) {
      Alert.alert(
        'No Systems',
        'Add at least one system for tomorrow.',
        [{ text: 'OK' }]
      );
      return;
    }
    
    await markEveningRitualDone();
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    Alert.alert(
      '✨ Ritual Complete',
      `${tomorrowSystems.length} system${tomorrowSystems.length > 1 ? 's' : ''} set for tomorrow. Rest well!`,
      [{ 
        text: 'Good Night 🌙',
        onPress: () => navigation.navigate('Home')
      }]
    );
  };

  const renderTemplate = ({ item }) => (
    <TouchableOpacity
      style={styles.templateChip}
      onPress={() => setNewSystemText(item)}
    >
      <Text style={styles.templateText}>{item}</Text>
    </TouchableOpacity>
  );

  const renderSystem = ({ item }) => (
    <View style={styles.systemCard}>
      <BlurView intensity={20} tint="dark" style={styles.systemBlur}>
        <View style={styles.systemContent}>
          <Text style={styles.systemText}>{item.text}</Text>
          <TouchableOpacity onPress={() => handleDeleteSystem(item.id)}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <Text style={styles.title}>🌙 Evening Ritual</Text>
            <Text style={styles.subtitle}>
              Plan tomorrow's systems. What will you commit to?
            </Text>
          </View>

          {/* Input Section */}
          <View style={styles.inputSection}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Add a system for tomorrow..."
                placeholderTextColor={THEME.colors.textMuted}
                value={newSystemText}
                onChangeText={setNewSystemText}
                returnKeyType="done"
                onSubmitEditing={handleAddSystem}
              />
              
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddSystem}
              >
                <BlurView intensity={40} tint="light" style={styles.addBlur}>
                  <Text style={styles.addButtonText}>+</Text>
                </BlurView>
              </TouchableOpacity>
            </View>
          </View>

          {/* Templates */}
          <View style={styles.templatesSection}>
            <Text style={styles.sectionTitle}>Quick Templates</Text>
            <FlatList
              data={SYSTEM_TEMPLATES}
              renderItem={renderTemplate}
              keyExtractor={(item, index) => index.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.templatesList}
            />
          </View>

          {/* Tomorrow's Systems */}
          <View style={styles.systemsSection}>
            <Text style={styles.sectionTitle}>
              Tomorrow's Systems ({tomorrowSystems.length})
            </Text>
            
            {tomorrowSystems.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>📝</Text>
                <Text style={styles.emptyText}>
                  No systems added yet. Start planning!
                </Text>
              </View>
            ) : (
              <FlatList
                data={tomorrowSystems}
                renderItem={renderSystem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.systemsList}
              />
            )}
          </View>

          {/* Complete Button */}
          {tomorrowSystems.length > 0 && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.completeCard}
                onPress={handleCompleteRitual}
              >
                <BlurView intensity={40} tint="light" style={styles.completeBlur}>
                  <Text style={styles.completeText}>✓ Complete Ritual</Text>
                </BlurView>
              </TouchableOpacity>
            </View>
          )}
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: THEME.colors.textSecondary,
    lineHeight: 22,
  },
  inputSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    borderRadius: THEME.borderRadius.lg,
    padding: 16,
    fontSize: 16,
    color: THEME.colors.text,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  addBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 28,
    color: '#000000',
    fontWeight: '300',
  },
  templatesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  templatesList: {
    paddingHorizontal: 20,
  },
  templateChip: {
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: THEME.borderRadius.md,
    marginRight: 8,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  templateText: {
    fontSize: 14,
    color: THEME.colors.textSecondary,
    fontWeight: '500',
  },
  systemsSection: {
    flex: 1,
  },
  systemsList: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  systemCard: {
    marginBottom: 8,
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  systemBlur: {
    overflow: 'hidden',
  },
  systemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  systemText: {
    flex: 1,
    fontSize: 16,
    color: THEME.colors.text,
    fontWeight: '500',
  },
  deleteText: {
    fontSize: 20,
    color: THEME.colors.textMuted,
    paddingLeft: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: THEME.colors.textMuted,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 100,
  },
  completeCard: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  completeBlur: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  completeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
});

export default EveningRitualScreen;