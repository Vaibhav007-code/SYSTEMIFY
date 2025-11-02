import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Dimensions,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Notifications from 'expo-notifications';
import { storage } from '../utils/storage';
import DigitalClock from '../components/DigitalClock';
import TimePickerModal from '../components/TimePickerModal';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('personal');
  const [isForTomorrow, setIsForTomorrow] = useState(false);

  const categories = [
    { id: 'personal', label: 'Personal', icon: '👤' },
    { id: 'work', label: 'Work', icon: '💼' },
    { id: 'health', label: 'Health', icon: '💪' },
    { id: 'learning', label: 'Learning', icon: '📚' },
  ];

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      const [loadedTasks, loadedAnalytics] = await Promise.all([
        storage.getTasks(),
        storage.getAnalytics(),
      ]);
      setTasks(loadedTasks || []);
      setAnalytics(loadedAnalytics);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const getTodayTasks = () => {
    const today = new Date().toDateString();
    return tasks.filter(task => {
      const taskDate = new Date(task.scheduledFor).toDateString();
      return taskDate === today;
    });
  };

  const getTomorrowTasks = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toDateString();
    
    return tasks.filter(task => {
      const taskDate = new Date(task.scheduledFor).toDateString();
      return taskDate === tomorrowStr;
    });
  };

  const handleSetReminderTime = async (hour, minute) => {
    try {
      // Cancel existing notifications
      await Notifications.cancelAllScheduledNotificationsAsync();

      // Schedule daily notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⚡ Task Reminder',
          body: 'Time to check your tasks!',
          sound: true,
        },
        trigger: {
          hour: hour,
          minute: minute,
          repeats: true,
        },
      });

      Alert.alert(
        '✅ Reminder Set',
        `You'll receive daily reminders at ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      );
    } catch (error) {
      console.error('Error setting reminder:', error);
      Alert.alert('Error', 'Failed to set reminder');
    }
  };

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    const scheduledDate = new Date();
    if (isForTomorrow) {
      scheduledDate.setDate(scheduledDate.getDate() + 1);
    }

    const newTask = await storage.addTask({
      title: newTaskTitle.trim(),
      category: selectedCategory,
      scheduledFor: scheduledDate.toISOString(),
    });

    if (newTask) {
      setTasks(prev => [...prev, newTask]);
      setNewTaskTitle('');
      setSelectedCategory('personal');
      setIsForTomorrow(false);
      setShowAddTask(false);
    } else {
      Alert.alert('Error', 'Failed to add task');
    }
  };

  const handleToggleTask = async (taskId) => {
    const updatedTask = await storage.toggleTaskComplete(taskId);
    if (updatedTask) {
      setTasks(prev =>
        prev.map(task => (task.id === taskId ? updatedTask : task))
      );
      loadData();
    }
  };

  const handleDeleteTask = async (taskId) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await storage.deleteTask(taskId);
            if (success) {
              setTasks(prev => prev.filter(task => task.id !== taskId));
            }
          },
        },
      ]
    );
  };

  const todayTasks = getTodayTasks();
  const tomorrowTasks = getTomorrowTasks();
  const completedToday = todayTasks.filter(t => t.completed).length;
  const totalToday = todayTasks.length;
  const progressPercentage = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, Vaibhav 👋</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Digital Clock */}
        <DigitalClock onPress={() => setShowTimePicker(true)} />

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <BlurView intensity={20} tint="dark" style={styles.statCard}>
            <Text style={styles.statValue}>{analytics?.currentStreak || 0}</Text>
            <Text style={styles.statLabel}>🔥 Current Streak</Text>
          </BlurView>

          <BlurView intensity={20} tint="dark" style={styles.statCard}>
            <Text style={styles.statValue}>{analytics?.bestStreak || 0}</Text>
            <Text style={styles.statLabel}>🏆 Best Streak</Text>
          </BlurView>
        </View>

        {/* Progress Card */}
        <BlurView intensity={20} tint="dark" style={styles.progressCard}>
          <Text style={styles.progressTitle}>Today's Progress</Text>
          <Text style={styles.progressText}>
            {completedToday} of {totalToday} tasks completed
          </Text>
          <View style={styles.progressBarContainer}>
            <View
              style={[styles.progressBar, { width: `${progressPercentage}%` }]}
            />
          </View>
          <Text style={styles.progressPercentage}>
            {Math.round(progressPercentage)}%
          </Text>
        </BlurView>

        {/* Today's Tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          <TouchableOpacity onPress={() => {
            setIsForTomorrow(false);
            setShowAddTask(true);
          }}>
            <Text style={styles.addButton}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {todayTasks.length === 0 ? (
          <BlurView intensity={20} tint="dark" style={styles.emptyCard}>
            <Text style={styles.emptyText}>No tasks for today</Text>
            <Text style={styles.emptySubtext}>Tap + Add to create one</Text>
          </BlurView>
        ) : (
          todayTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
            />
          ))
        )}

        {/* Tomorrow's Tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tomorrow's Plan</Text>
          <TouchableOpacity onPress={() => {
            setIsForTomorrow(true);
            setShowAddTask(true);
          }}>
            <Text style={styles.addButton}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {tomorrowTasks.length === 0 ? (
          <BlurView intensity={20} tint="dark" style={styles.emptyCard}>
            <Text style={styles.emptyText}>No tasks planned</Text>
            <Text style={styles.emptySubtext}>Plan ahead for tomorrow</Text>
          </BlurView>
        ) : (
          tomorrowTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
            />
          ))
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Time Picker Modal */}
      <TimePickerModal
        visible={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        onSelectTime={handleSetReminderTime}
        title="⏰ Set Daily Reminder"
        subtitle="Choose when you want to be reminded about your tasks"
      />

      {/* Add Task Modal */}
      <Modal
        visible={showAddTask}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddTask(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={() => setShowAddTask(false)}
          >
            <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
              <BlurView intensity={40} tint="dark" style={styles.modalContent}>
                <Text style={styles.modalTitle}>
                  {isForTomorrow ? 'Plan for Tomorrow' : 'Add Task for Today'}
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="What do you want to do?"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={newTaskTitle}
                  onChangeText={setNewTaskTitle}
                  autoFocus
                />

                <Text style={styles.categoryLabel}>Category</Text>
                <View style={styles.categoriesContainer}>
                  {categories.map(category => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryButton,
                        selectedCategory === category.id && styles.categoryButtonActive,
                      ]}
                      onPress={() => setSelectedCategory(category.id)}
                    >
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                      <Text
                        style={[
                          styles.categoryText,
                          selectedCategory === category.id && styles.categoryTextActive,
                        ]}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalButtonCancel}
                    onPress={() => {
                      setShowAddTask(false);
                      setNewTaskTitle('');
                      setSelectedCategory('personal');
                    }}
                  >
                    <Text style={styles.modalButtonText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.modalButtonAdd}
                    onPress={handleAddTask}
                  >
                    <Text style={styles.modalButtonTextAdd}>Add Task</Text>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </TouchableOpacity>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function TaskCard({ task, onToggle, onDelete }) {
  const categoryIcons = {
    personal: '👤',
    work: '💼',
    health: '💪',
    learning: '📚',
  };

  return (
    <BlurView intensity={20} tint="dark" style={styles.taskCard}>
      <TouchableOpacity
        style={styles.taskContent}
        onPress={() => onToggle(task.id)}
        activeOpacity={0.7}
      >
        <View style={styles.taskLeft}>
          <View
            style={[
              styles.checkbox,
              task.completed && styles.checkboxCompleted,
            ]}
          >
            {task.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <View style={styles.taskInfo}>
            <Text
              style={[
                styles.taskTitle,
                task.completed && styles.taskTitleCompleted,
              ]}
            >
              {task.title}
            </Text>
            <Text style={styles.taskCategory}>
              {categoryIcons[task.category]} {task.category}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {task.completed && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(task.id)}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      )}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    backgroundColor: '#000',
  },
  greeting: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  progressCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 16,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  progressPercentage: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'right',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  addButton: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  taskCard: {
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskContent: {
    flex: 1,
    padding: 16,
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#fff',
    borderColor: '#fff',
  },
  checkmark: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
    fontWeight: '500',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  taskCategory: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'capitalize',
  },
  deleteButton: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteIcon: {
    fontSize: 20,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
  },
  bottomSpacer: {
    height: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: width - 48,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#fff',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  categoryLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 12,
    fontWeight: '600',
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: '#fff',
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButtonCancel: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  modalButtonAdd: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextAdd: {
    color: '#000',
    fontSize: 16,
    fontWeight: '700',
  },
});