import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import { NOTIFICATION_MESSAGES } from '../constants/quotes';
import { getCollegeMode, setCollegeMode } from './storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const requestPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      Alert.alert(
        '🔔 Notifications Required',
        'Systemify needs notifications to keep you accountable. This is NOT optional - you need someone to push you.',
        [
          {
            text: 'Enable Notifications',
            onPress: async () => {
              const { status } = await Notifications.requestPermissionsAsync();
              finalStatus = status;
            },
          },
        ],
        { cancelable: false }
      );
      
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      Alert.alert(
        '⚠️ Warning',
        'Without notifications, you\'re on your own. This defeats the purpose of accountability.',
        [{ text: 'I Understand' }]
      );
      return false;
    }
    
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('systemify-reminders', {
          name: 'Systemify Reminders',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#ffffff',
          sound: true,
          enableVibrate: true,
        });
        
        await Notifications.setNotificationChannelAsync('systemify-urgent', {
          name: 'Urgent Reminders',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#ffffff',
          sound: true,
          enableVibrate: true,
          enableLights: true,
        });
      } catch (error) {
        console.warn('Channel setup limited in Expo Go');
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting permissions:', error);
    return false;
  }
};

// Check if user is in college and should receive notifications
export const shouldSendNotification = async () => {
  try {
    const collegeMode = await getCollegeMode();
    
    // If in college mode and end time hasn't passed
    if (collegeMode.isInCollege && collegeMode.collegeEndTime) {
      const endTime = new Date(collegeMode.collegeEndTime);
      const now = new Date();
      
      if (now < endTime) {
        console.log('⏸️ In college mode - notifications paused until', endTime);
        return false;
      } else {
        // College ended, reset mode
        await setCollegeMode(false, null);
        return true;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error checking notification status:', error);
    return true;
  }
};

// Ask user about college status
export const askCollegeStatus = () => {
  return new Promise((resolve) => {
    Alert.alert(
      '🎓 Quick Check',
      'Are you in college right now?',
      [
        {
          text: 'Yes, I\'m in College',
          onPress: () => {
            askCollegeEndTime(resolve);
          },
        },
        {
          text: 'No, I\'m Free',
          onPress: () => {
            setCollegeMode(false, null);
            resolve(true);
          },
        },
      ],
      { cancelable: false }
    );
  });
};

const askCollegeEndTime = (resolve) => {
  Alert.alert(
    '⏰ When does college end?',
    'I\'ll pause notifications until then.',
    [
      {
        text: 'In 2 hours',
        onPress: () => {
          const endTime = new Date();
          endTime.setHours(endTime.getHours() + 2);
          setCollegeMode(true, endTime.toISOString());
          resolve(false);
        },
      },
      {
        text: 'In 4 hours',
        onPress: () => {
          const endTime = new Date();
          endTime.setHours(endTime.getHours() + 4);
          setCollegeMode(true, endTime.toISOString());
          resolve(false);
        },
      },
      {
        text: 'At 5 PM',
        onPress: () => {
          const endTime = new Date();
          endTime.setHours(17, 0, 0, 0);
          setCollegeMode(true, endTime.toISOString());
          resolve(false);
        },
      },
      {
        text: 'At 6 PM',
        onPress: () => {
          const endTime = new Date();
          endTime.setHours(18, 0, 0, 0);
          setCollegeMode(true, endTime.toISOString());
          resolve(false);
        },
      },
    ],
    { cancelable: false }
  );
};

export const scheduleSmartNotifications = async () => {
  try {
    await cancelAllNotifications();
    
    // Schedule check-in notifications
    const intervals = [2, 4, 6, 8]; // hours
    
    for (const hours of intervals) {
      const randomMessage = NOTIFICATION_MESSAGES[
        Math.floor(Math.random() * NOTIFICATION_MESSAGES.length)
      ];
      
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '⚡ Systems Check',
            body: randomMessage,
            sound: true,
            priority: Notifications.AndroidNotificationPriority.MAX,
            data: { 
              type: 'system_reminder',
              action: 'open_app',
            },
          },
          trigger: {
            seconds: hours * 60 * 60,
          },
        });
      } catch (error) {
        console.warn('Notification scheduling limited in Expo Go');
      }
    }
    
    console.log('✅ Smart notifications scheduled');
    return true;
  } catch (error) {
    console.error('Error scheduling notifications:', error);
    return false;
  }
};

export const sendUrgentReminder = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 Systems Incomplete',
        body: 'You have pending systems. Open the app NOW and complete them.',
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: null,
    });
    return true;
  } catch (error) {
    console.error('Error sending urgent reminder:', error);
    return false;
  }
};

export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('🗑️ All notifications cancelled');
    return true;
  } catch (error) {
    console.error('Error canceling notifications:', error);
    return false;
  }
};