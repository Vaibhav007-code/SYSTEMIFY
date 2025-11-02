import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import { getNotificationSettings, saveNotificationSettings } from '../utils/storage';

const SettingsModal = ({ visible, onClose }) => {
  const [settings, setSettings] = useState({
    enabled: true,
    startTime: '08:00',
    endTime: '22:00',
    interval: 2,
  });

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);

  const loadSettings = async () => {
    const loaded = await getNotificationSettings();
    setSettings(loaded);
  };

  const handleSave = async () => {
    await saveNotificationSettings(settings);
    onClose();
  };

  const timeOptions = [
    { label: '6 AM', value: '06:00' },
    { label: '7 AM', value: '07:00' },
    { label: '8 AM', value: '08:00' },
    { label: '9 AM', value: '09:00' },
  ];

  const endTimeOptions = [
    { label: '8 PM', value: '20:00' },
    { label: '9 PM', value: '21:00' },
    { label: '10 PM', value: '22:00' },
    { label: '11 PM', value: '23:00' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={['#2A2A2A', '#1F1F1F']}
            style={styles.gradient}
          >
            <ScrollView 
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>⚙️ Settings</Text>
                <Text style={styles.subtitle}>Customize your experience</Text>
              </View>

              {/* Notifications Toggle */}
              <View style={styles.section}>
                <View style={styles.row}>
                  <View>
                    <Text style={styles.label}>Notifications</Text>
                    <Text style={styles.description}>Get reminded to complete systems</Text>
                  </View>
                  <Switch
                    value={settings.enabled}
                    onValueChange={(val) => setSettings({...settings, enabled: val})}
                    trackColor={{ false: '#343434', true: THEME.colors.primary }}
                    thumbColor={THEME.colors.text}
                  />
                </View>
              </View>

              {/* Start Time */}
              {settings.enabled && (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Start Time</Text>
                    <View style={styles.optionsGrid}>
                      {timeOptions.map(opt => (
                        <TouchableOpacity
                          key={opt.value}
                          style={[
                            styles.option,
                            settings.startTime === opt.value && styles.optionActive
                          ]}
                          onPress={() => setSettings({...settings, startTime: opt.value})}
                        >
                          <Text style={[
                            styles.optionText,
                            settings.startTime === opt.value && styles.optionTextActive
                          ]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* End Time */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>End Time</Text>
                    <View style={styles.optionsGrid}>
                      {endTimeOptions.map(opt => (
                        <TouchableOpacity
                          key={opt.value}
                          style={[
                            styles.option,
                            settings.endTime === opt.value && styles.optionActive
                          ]}
                          onPress={() => setSettings({...settings, endTime: opt.value})}
                        >
                          <Text style={[
                            styles.optionText,
                            settings.endTime === opt.value && styles.optionTextActive
                          ]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Interval */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Reminder Interval</Text>
                    <View style={styles.intervalGrid}>
                      {[1, 2, 3, 4].map(hours => (
                        <TouchableOpacity
                          key={hours}
                          style={[
                            styles.intervalOption,
                            settings.interval === hours && styles.intervalActive
                          ]}
                          onPress={() => setSettings({...settings, interval: hours})}
                        >
                          <Text style={[
                            styles.intervalText,
                            settings.interval === hours && styles.intervalTextActive
                          ]}>
                            {hours}h
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </>
              )}

              {/* Info */}
              <View style={styles.infoCard}>
                <Text style={styles.infoText}>
                  💡 Notifications help you stay accountable to your systems
                </Text>
              </View>
            </ScrollView>

            {/* Footer Buttons */}
            <View style={styles.footer}>
              <TouchableOpacity onPress={handleSave}>
                <LinearGradient
                  colors={THEME.colors.gradientRed}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.saveButton}
                >
                  <Text style={styles.saveText}>Save Settings</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'flex-end',
  },
  container: {
    height: '90%',
    borderTopLeftRadius: THEME.borderRadius.xxl,
    borderTopRightRadius: THEME.borderRadius.xxl,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    borderTopLeftRadius: THEME.borderRadius.xxl,
    borderTopRightRadius: THEME.borderRadius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    padding: 24,
    paddingBottom: 160,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    ...THEME.typography.h1,
    color: THEME.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    ...THEME.typography.body,
    color: THEME.colors.textSecondary,
  },
  section: {
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#343434',
    padding: 20,
    borderRadius: THEME.borderRadius.lg,
  },
  label: {
    ...THEME.typography.bodyBold,
    color: THEME.colors.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: THEME.colors.textMuted,
  },
  sectionTitle: {
    ...THEME.typography.h3,
    color: THEME.colors.text,
    marginBottom: 16,
  },
  optionsGrid: {
    gap: 10,
  },
  option: {
    backgroundColor: '#343434',
    padding: 16,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionActive: {
    backgroundColor: '#1F1F1F',
    borderColor: THEME.colors.primary,
  },
  optionText: {
    fontSize: 16,
    color: THEME.colors.textSecondary,
    fontWeight: '600',
  },
  optionTextActive: {
    color: THEME.colors.primary,
  },
  intervalGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  intervalOption: {
    flex: 1,
    backgroundColor: '#343434',
    padding: 16,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  intervalActive: {
    backgroundColor: '#1F1F1F',
    borderColor: THEME.colors.primary,
  },
  intervalText: {
    fontSize: 16,
    color: THEME.colors.textSecondary,
    fontWeight: '600',
  },
  intervalTextActive: {
    color: THEME.colors.primary,
  },
  infoCard: {
    backgroundColor: '#343434',
    padding: 16,
    borderRadius: THEME.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: THEME.colors.accent,
  },
  infoText: {
    fontSize: 14,
    color: THEME.colors.textSecondary,
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: 40,
    backgroundColor: '#1F1F1F',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  saveButton: {
    paddingVertical: 18,
    borderRadius: THEME.borderRadius.lg,
    alignItems: 'center',
    marginBottom: 12,
    ...THEME.shadows.medium,
  },
  saveText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000000',
  },
  closeButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeText: {
    fontSize: 16,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
});

export default SettingsModal;