import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_KEY = '@tasks';
const ANALYTICS_KEY = '@analytics';
const SETTINGS_KEY = '@settings';

// Main storage object
export const storage = {
  // Tasks
  async getTasks() {
    try {
      const tasks = await AsyncStorage.getItem(TASKS_KEY);
      return tasks ? JSON.parse(tasks) : [];
    } catch (error) {
      console.error('Error getting tasks:', error);
      return [];
    }
  },

  async saveTasks(tasks) {
    try {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error('Error saving tasks:', error);
      return false;
    }
  },

  async addTask(task) {
    try {
      const tasks = await this.getTasks();
      const newTask = {
        id: Date.now().toString(),
        title: task.title,
        category: task.category || 'personal',
        completed: false,
        createdAt: new Date().toISOString(),
        scheduledFor: task.scheduledFor || new Date().toISOString(),
      };
      tasks.push(newTask);
      await this.saveTasks(tasks);
      return newTask;
    } catch (error) {
      console.error('Error adding task:', error);
      return null;
    }
  },

  async updateTask(taskId, updates) {
    try {
      const tasks = await this.getTasks();
      const taskIndex = tasks.findIndex(t => t.id === taskId);
      
      if (taskIndex !== -1) {
        const oldTask = tasks[taskIndex];
        tasks[taskIndex] = { ...oldTask, ...updates };
        
        // If task is being completed, save to analytics
        if (updates.completed && !oldTask.completed) {
          tasks[taskIndex].completedAt = new Date().toISOString();
          await this.saveCompletedTaskToAnalytics(tasks[taskIndex]);
        }
        
        await this.saveTasks(tasks);
        return tasks[taskIndex];
      }
      return null;
    } catch (error) {
      console.error('Error updating task:', error);
      return null;
    }
  },

  async deleteTask(taskId) {
    try {
      const tasks = await this.getTasks();
      const filteredTasks = tasks.filter(t => t.id !== taskId);
      await this.saveTasks(filteredTasks);
      return true;
    } catch (error) {
      console.error('Error deleting task:', error);
      return false;
    }
  },

  async toggleTaskComplete(taskId) {
    try {
      const tasks = await this.getTasks();
      const task = tasks.find(t => t.id === taskId);
      
      if (task) {
        const isCompleting = !task.completed;
        return await this.updateTask(taskId, { 
          completed: isCompleting,
          completedAt: isCompleting ? new Date().toISOString() : null
        });
      }
      return null;
    } catch (error) {
      console.error('Error toggling task:', error);
      return null;
    }
  },

  // Analytics
  async getAnalytics() {
    try {
      const analytics = await AsyncStorage.getItem(ANALYTICS_KEY);
      return analytics ? JSON.parse(analytics) : {
        totalCompleted: 0,
        currentStreak: 0,
        bestStreak: 0,
        completedByCategory: {},
        completionHistory: [],
        lastCompletionDate: null,
      };
    } catch (error) {
      console.error('Error getting analytics:', error);
      return {
        totalCompleted: 0,
        currentStreak: 0,
        bestStreak: 0,
        completedByCategory: {},
        completionHistory: [],
        lastCompletionDate: null,
      };
    }
  },

  async saveAnalytics(analytics) {
    try {
      await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
      return true;
    } catch (error) {
      console.error('Error saving analytics:', error);
      return false;
    }
  },

  async saveCompletedTaskToAnalytics(task) {
    try {
      const analytics = await this.getAnalytics();
      
      // Update total completed
      analytics.totalCompleted = (analytics.totalCompleted || 0) + 1;
      
      // Update category stats
      if (!analytics.completedByCategory) {
        analytics.completedByCategory = {};
      }
      analytics.completedByCategory[task.category] = 
        (analytics.completedByCategory[task.category] || 0) + 1;
      
      // Update completion history
      if (!analytics.completionHistory) {
        analytics.completionHistory = [];
      }
      analytics.completionHistory.push({
        taskId: task.id,
        title: task.title,
        category: task.category,
        completedAt: task.completedAt || new Date().toISOString(),
      });
      
      // Update streaks
      const today = new Date().toDateString();
      const lastDate = analytics.lastCompletionDate 
        ? new Date(analytics.lastCompletionDate).toDateString() 
        : null;
      
      if (lastDate === today) {
        // Same day, don't update streak
      } else if (this.isConsecutiveDay(lastDate, today)) {
        analytics.currentStreak = (analytics.currentStreak || 0) + 1;
      } else {
        analytics.currentStreak = 1;
      }
      
      analytics.lastCompletionDate = new Date().toISOString();
      analytics.bestStreak = Math.max(
        analytics.bestStreak || 0, 
        analytics.currentStreak || 0
      );
      
      await this.saveAnalytics(analytics);
      return analytics;
    } catch (error) {
      console.error('Error saving to analytics:', error);
      return null;
    }
  },

  isConsecutiveDay(lastDateString, todayString) {
    if (!lastDateString) return false;
    
    const lastDate = new Date(lastDateString);
    const today = new Date(todayString);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    return lastDate.toDateString() === yesterday.toDateString();
  },

  async recalculateStreaks() {
    try {
      const analytics = await this.getAnalytics();
      
      if (!analytics.completionHistory || analytics.completionHistory.length === 0) {
        analytics.currentStreak = 0;
        analytics.bestStreak = 0;
        await this.saveAnalytics(analytics);
        return analytics;
      }
      
      // Sort by date
      const sorted = [...analytics.completionHistory].sort(
        (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
      );
      
      let currentStreak = 0;
      let bestStreak = 0;
      let lastDate = null;
      
      // Group by date
      const byDate = {};
      sorted.forEach(item => {
        const date = new Date(item.completedAt).toDateString();
        if (!byDate[date]) byDate[date] = [];
        byDate[date].push(item);
      });
      
      const dates = Object.keys(byDate).sort(
        (a, b) => new Date(a) - new Date(b)
      );
      
      dates.forEach(dateString => {
        if (!lastDate || this.isConsecutiveDay(lastDate, dateString)) {
          currentStreak++;
        } else {
          currentStreak = 1;
        }
        bestStreak = Math.max(bestStreak, currentStreak);
        lastDate = dateString;
      });
      
      // Check if streak is still active
      const today = new Date().toDateString();
      const lastCompletionDate = dates[dates.length - 1];
      
      if (lastCompletionDate !== today && 
          !this.isConsecutiveDay(lastCompletionDate, today)) {
        currentStreak = 0;
      }
      
      analytics.currentStreak = currentStreak;
      analytics.bestStreak = bestStreak;
      
      await this.saveAnalytics(analytics);
      return analytics;
    } catch (error) {
      console.error('Error recalculating streaks:', error);
      return null;
    }
  },

  // Settings
  async getSettings() {
    try {
      const settings = await AsyncStorage.getItem(SETTINGS_KEY);
      return settings ? JSON.parse(settings) : {
        notifications: true,
        dailyGoal: 5,
        theme: 'dark',
        soundEnabled: true,
        collegeMode: false,
      };
    } catch (error) {
      console.error('Error getting settings:', error);
      return {
        notifications: true,
        dailyGoal: 5,
        theme: 'dark',
        soundEnabled: true,
        collegeMode: false,
      };
    }
  },

  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Error saving settings:', error);
      return false;
    }
  },

  async updateSettings(updates) {
    try {
      const settings = await this.getSettings();
      const newSettings = { ...settings, ...updates };
      await this.saveSettings(newSettings);
      return newSettings;
    } catch (error) {
      console.error('Error updating settings:', error);
      return null;
    }
  },

  // College Mode
  async setCollegeMode(enabled) {
    try {
      return await this.updateSettings({ collegeMode: enabled });
    } catch (error) {
      console.error('Error setting college mode:', error);
      return null;
    }
  },

  async getCollegeMode() {
    try {
      const settings = await this.getSettings();
      return settings.collegeMode || false;
    } catch (error) {
      console.error('Error getting college mode:', error);
      return false;
    }
  },

  // Clear all data
  async clearAllData() {
    try {
      await AsyncStorage.multiRemove([TASKS_KEY, ANALYTICS_KEY, SETTINGS_KEY]);
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  },
};

// Named exports for backwards compatibility with your notifications.js
export const getTasks = () => storage.getTasks();
export const saveTasks = (tasks) => storage.saveTasks(tasks);
export const addTask = (task) => storage.addTask(task);
export const updateTask = (taskId, updates) => storage.updateTask(taskId, updates);
export const deleteTask = (taskId) => storage.deleteTask(taskId);
export const toggleTaskComplete = (taskId) => storage.toggleTaskComplete(taskId);

export const getAnalytics = () => storage.getAnalytics();
export const saveAnalytics = (analytics) => storage.saveAnalytics(analytics);
export const recalculateStreaks = () => storage.recalculateStreaks();

export const getSettings = () => storage.getSettings();
export const saveSettings = (settings) => storage.saveSettings(settings);
export const updateSettings = (updates) => storage.updateSettings(updates);

// College Mode named exports
export const setCollegeMode = (enabled) => storage.setCollegeMode(enabled);
export const getCollegeMode = () => storage.getCollegeMode();

export const clearAllData = () => storage.clearAllData();

// Legacy function names (if your app uses these anywhere)
export const getStreak = async () => {
  const analytics = await storage.getAnalytics();
  return analytics?.currentStreak || 0;
};

export const getBestStreak = async () => {
  const analytics = await storage.getAnalytics();
  return analytics?.bestStreak || 0;
};

export const clearOldSystems = async () => {
  // Compatibility function - does nothing since we don't have old systems
  console.log('✅ No old systems to clear');
  return true;
};

// Legacy system-based functions (for backwards compatibility)
export const getTomorrowSystems = async () => {
  // Return tomorrow's tasks formatted as "systems" for backwards compatibility
  try {
    const tasks = await storage.getTasks();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toDateString();
    
    const tomorrowTasks = tasks.filter(task => {
      const taskDate = new Date(task.scheduledFor).toDateString();
      return taskDate === tomorrowStr;
    });
    
    // Format as old "systems" structure if needed
    return tomorrowTasks.map(task => ({
      id: task.id,
      name: task.title,
      category: task.category,
      completed: task.completed,
      scheduledFor: task.scheduledFor,
    }));
  } catch (error) {
    console.error('Error getting tomorrow systems:', error);
    return [];
  }
};

export const getTodaySystems = async () => {
  // Return today's tasks formatted as "systems" for backwards compatibility
  try {
    const tasks = await storage.getTasks();
    const today = new Date().toDateString();
    
    const todayTasks = tasks.filter(task => {
      const taskDate = new Date(task.scheduledFor).toDateString();
      return taskDate === today;
    });
    
    // Format as old "systems" structure if needed
    return todayTasks.map(task => ({
      id: task.id,
      name: task.title,
      category: task.category,
      completed: task.completed,
      scheduledFor: task.scheduledFor,
    }));
  } catch (error) {
    console.error('Error getting today systems:', error);
    return [];
  }
};

export const getActiveSystems = async () => {
  // Return active (incomplete) tasks
  try {
    const tasks = await storage.getTasks();
    return tasks.filter(task => !task.completed);
  } catch (error) {
    console.error('Error getting active systems:', error);
    return [];
  }
};