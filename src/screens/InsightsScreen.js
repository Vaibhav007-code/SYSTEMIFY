import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useFocusEffect } from '@react-navigation/native';

import { storage } from '../utils/storage';
import { THEME } from '../constants/theme';

const InsightsScreen = () => {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [analytics, setAnalytics] = useState({
    totalCompleted: 0,
    completedByCategory: {},
    completionHistory: [],
  });
  const [tasks, setTasks] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const [analyticsData, tasksData] = await Promise.all([
        storage.getAnalytics(),
        storage.getTasks(),
      ]);
      
      setCurrentStreak(analyticsData?.currentStreak || 0);
      setBestStreak(analyticsData?.bestStreak || 0);
      setAnalytics(analyticsData || {
        totalCompleted: 0,
        completedByCategory: {},
        completionHistory: [],
      });
      setTasks(tasksData || []);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // Calculate statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const activeTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Get category with most completions
  const getMostProductiveCategory = () => {
    if (!analytics.completedByCategory || Object.keys(analytics.completedByCategory).length === 0) {
      return { name: 'None', count: 0, icon: '📋' };
    }

    const categories = {
      personal: { icon: '👤', name: 'Personal' },
      work: { icon: '💼', name: 'Work' },
      health: { icon: '💪', name: 'Health' },
      learning: { icon: '📚', name: 'Learning' },
    };

    let maxCategory = null;
    let maxCount = 0;

    Object.entries(analytics.completedByCategory).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxCategory = cat;
      }
    });

    if (!maxCategory) return { name: 'None', count: 0, icon: '📋' };

    return {
      name: categories[maxCategory]?.name || maxCategory,
      count: maxCount,
      icon: categories[maxCategory]?.icon || '📋',
    };
  };

  const topCategory = getMostProductiveCategory();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Text style={styles.title}>📊 Your Stats</Text>
          <Text style={styles.subtitle}>
            Track your progress and stay consistent
          </Text>

          {/* Streak Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Streak</Text>
            
            <View style={styles.row}>
              <View style={styles.statCard}>
                <BlurView intensity={20} tint="dark" style={styles.statBlur}>
                  <View style={styles.statContent}>
                    <Text style={styles.statNumber}>{currentStreak}</Text>
                    <Text style={styles.statLabel}>Current Streak</Text>
                    <Text style={styles.statEmoji}>🔥</Text>
                  </View>
                </BlurView>
              </View>

              <View style={styles.statCard}>
                <BlurView intensity={20} tint="dark" style={styles.statBlur}>
                  <View style={styles.statContent}>
                    <Text style={styles.statNumber}>{bestStreak}</Text>
                    <Text style={styles.statLabel}>Best Streak</Text>
                    <Text style={styles.statEmoji}>⭐</Text>
                  </View>
                </BlurView>
              </View>
            </View>
          </View>

          {/* Task Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Task Overview</Text>
            
            <View style={styles.row}>
              <View style={styles.statCard}>
                <BlurView intensity={20} tint="dark" style={styles.statBlur}>
                  <View style={styles.statContent}>
                    <Text style={styles.statNumber}>{activeTasks}</Text>
                    <Text style={styles.statLabel}>Active Tasks</Text>
                    <Text style={styles.statEmoji}>📋</Text>
                  </View>
                </BlurView>
              </View>

              <View style={styles.statCard}>
                <BlurView intensity={20} tint="dark" style={styles.statBlur}>
                  <View style={styles.statContent}>
                    <Text style={styles.statNumber}>{completionRate}%</Text>
                    <Text style={styles.statLabel}>Completion Rate</Text>
                    <Text style={styles.statEmoji}>📈</Text>
                  </View>
                </BlurView>
              </View>
            </View>
          </View>

          {/* Completion Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>All Time Achievements</Text>
            
            <View style={styles.bigStatCard}>
              <BlurView intensity={20} tint="dark" style={styles.bigStatBlur}>
                <View style={styles.bigStatContent}>
                  <Text style={styles.bigStatNumber}>{analytics.totalCompleted || 0}</Text>
                  <Text style={styles.bigStatLabel}>Total Tasks Completed</Text>
                  <Text style={styles.bigStatEmoji}>✅</Text>
                </View>
              </BlurView>
            </View>
          </View>

          {/* Top Category */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Most Productive Category</Text>
            
            <View style={styles.bigStatCard}>
              <BlurView intensity={20} tint="dark" style={styles.bigStatBlur}>
                <View style={styles.bigStatContent}>
                  <Text style={styles.bigStatEmoji}>{topCategory.icon}</Text>
                  <Text style={styles.categoryName}>{topCategory.name}</Text>
                  <Text style={styles.categoryCount}>{topCategory.count} tasks</Text>
                </View>
              </BlurView>
            </View>
          </View>

          {/* Category Breakdown */}
          {analytics.completedByCategory && Object.keys(analytics.completedByCategory).length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category Breakdown</Text>
              
              <View style={styles.categoryBreakdownCard}>
                <BlurView intensity={20} tint="dark" style={styles.categoryBlur}>
                  <View style={styles.categoryBreakdownContent}>
                    {Object.entries(analytics.completedByCategory).map(([cat, count]) => {
                      const icons = {
                        personal: '👤',
                        work: '💼',
                        health: '💪',
                        learning: '📚',
                      };
                      return (
                        <View key={cat} style={styles.categoryItem}>
                          <View style={styles.categoryItemLeft}>
                            <Text style={styles.categoryItemIcon}>{icons[cat] || '📋'}</Text>
                            <Text style={styles.categoryItemName}>
                              {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </Text>
                          </View>
                          <Text style={styles.categoryItemCount}>{count}</Text>
                        </View>
                      );
                    })}
                  </View>
                </BlurView>
              </View>
            </View>
          )}

          {/* Motivational Quote */}
          <View style={styles.quoteCard}>
            <BlurView intensity={20} tint="dark" style={styles.quoteBlur}>
              <View style={styles.quoteContent}>
                <Text style={styles.quote}>
                  "The secret of getting ahead is getting started."
                </Text>
                <Text style={styles.quoteAuthor}>— Mark Twain</Text>
              </View>
            </BlurView>
          </View>
        </ScrollView>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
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
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  statBlur: {
    overflow: 'hidden',
  },
  statContent: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginTop: 8,
  },
  bigStatCard: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  bigStatBlur: {
    overflow: 'hidden',
  },
  bigStatContent: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  bigStatNumber: {
    fontSize: 56,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  bigStatLabel: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '600',
    marginTop: 8,
  },
  bigStatEmoji: {
    fontSize: 32,
    marginTop: 12,
  },
  categoryName: {
    fontSize: 24,
    fontWeight: '700',
    color: THEME.colors.text,
    marginTop: 12,
  },
  categoryCount: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '600',
    marginTop: 4,
  },
  categoryBreakdownCard: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  categoryBlur: {
    overflow: 'hidden',
  },
  categoryBreakdownContent: {
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  categoryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryItemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  categoryItemName: {
    fontSize: 16,
    color: THEME.colors.text,
    fontWeight: '500',
  },
  categoryItemCount: {
    fontSize: 18,
    color: THEME.colors.text,
    fontWeight: '700',
  },
  quoteCard: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginTop: 20,
  },
  quoteBlur: {
    overflow: 'hidden',
  },
  quoteContent: {
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  quote: {
    fontSize: 16,
    fontStyle: 'italic',
    color: THEME.colors.text,
    lineHeight: 24,
    marginBottom: 12,
  },
  quoteAuthor: {
    fontSize: 14,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
});

export default InsightsScreen;