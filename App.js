import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';

import AppNavigator from './src/navigation/AppNavigator';
import { 
  requestPermissions, 
  scheduleSmartNotifications,
  askCollegeStatus,
} from './src/utils/notifications';
import { clearOldSystems } from './src/utils/storage';

export default function App() {
  useEffect(() => {
    initializeApp();
    
    // Listen for notification interactions
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification tapped:', response);
      // App will open automatically
    });
    
    return () => subscription.remove();
  }, []);

  const initializeApp = async () => {
    console.log('🚀 Systemify Starting...');
    
    try {
      // Request permissions with alert
      const hasPermission = await requestPermissions();
      
      if (hasPermission) {
        console.log('✅ Notifications enabled');
        
        // Ask about college status
        await askCollegeStatus();
        
        // Schedule notifications
        await scheduleSmartNotifications();
      }
      
      // Clean up old data
      await clearOldSystems();
      
      console.log('✅ App initialized successfully');
    } catch (error) {
      console.error('❌ Initialization error:', error);
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor="#000000" />
        <AppNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});