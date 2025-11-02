import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';

const TimePickerModal = ({ visible, onClose, onSelectTime, title, subtitle }) => {
  const [selectedHour, setSelectedHour] = useState(8);
  const [selectedMinute, setSelectedMinute] = useState(0);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 15, 30, 45];

  const handleConfirm = () => {
    onSelectTime(selectedHour, selectedMinute);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <LinearGradient
          colors={['#2A2A2A', '#1F1F1F']}
          style={styles.container}
        >
          <Text style={styles.title}>{title || '⏰ Set Time'}</Text>
          <Text style={styles.subtitle}>
            {subtitle || 'Choose when to receive reminders'}
          </Text>

          <View style={styles.pickerContainer}>
            {/* Hours */}
            <View style={styles.pickerColumn}>
              <Text style={styles.columnLabel}>Hour</Text>
              <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {hours.map((hour) => (
                  <TouchableOpacity
                    key={hour}
                    style={[
                      styles.timeOption,
                      selectedHour === hour && styles.timeOptionSelected,
                    ]}
                    onPress={() => setSelectedHour(hour)}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        selectedHour === hour && styles.timeTextSelected,
                      ]}
                    >
                      {hour.toString().padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <Text style={styles.separator}>:</Text>

            {/* Minutes */}
            <View style={styles.pickerColumn}>
              <Text style={styles.columnLabel}>Minute</Text>
              <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {minutes.map((minute) => (
                  <TouchableOpacity
                    key={minute}
                    style={[
                      styles.timeOption,
                      selectedMinute === minute && styles.timeOptionSelected,
                    ]}
                    onPress={() => setSelectedMinute(minute)}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        selectedMinute === minute && styles.timeTextSelected,
                      ]}
                    >
                      {minute.toString().padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Preview */}
          <View style={styles.preview}>
            <Text style={styles.previewLabel}>Selected Time:</Text>
            <Text style={styles.previewTime}>
              {selectedHour.toString().padStart(2, '0')}:{selectedMinute.toString().padStart(2, '0')}
            </Text>
          </View>

          {/* Buttons */}
          <TouchableOpacity onPress={handleConfirm}>
            <LinearGradient
              colors={THEME.colors.gradientRed}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.confirmButton}
            >
              <Text style={styles.confirmText}>Set Reminder Time</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
  },
  container: {
    borderTopLeftRadius: THEME.borderRadius.xxl,
    borderTopRightRadius: THEME.borderRadius.xxl,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.colors.textSecondary,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  pickerColumn: {
    flex: 1,
  },
  columnLabel: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  scrollView: {
    height: 200,
  },
  timeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 2,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
  },
  timeOptionSelected: {
    backgroundColor: THEME.colors.primary,
  },
  timeText: {
    fontSize: 20,
    fontWeight: '600',
    color: THEME.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  timeTextSelected: {
    color: '#000000',
    fontWeight: '800',
  },
  separator: {
    fontSize: 32,
    fontWeight: '800',
    color: THEME.colors.text,
    marginHorizontal: 16,
    marginTop: 30,
  },
  preview: {
    backgroundColor: '#0d0d0d',
    padding: 16,
    borderRadius: THEME.borderRadius.md,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  previewLabel: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginBottom: 4,
  },
  previewTime: {
    fontSize: 36,
    fontWeight: '800',
    color: THEME.colors.accent,
    fontVariant: ['tabular-nums'],
  },
  confirmButton: {
    paddingVertical: 16,
    borderRadius: THEME.borderRadius.lg,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  cancelButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.textMuted,
  },
});

export default TimePickerModal;