import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  Alert,
  Modal,
  PermissionsAndroid,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import querystring from 'querystring';
import API_BASE_URL from '../comman/baseurl';
import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

// Screens
import Splash from './Splash';
import signin from '../scrrens/signin';
import signup from '../scrrens/signup';
import otp from '../scrrens/otp';
import home from '../scrrens/home';
import home1 from '../scrrens/home1';
import bottom from '../comman/bottom';
import bottom1 from '../comman/bottom1';
import plan from '../scrrens/plan';
import inbox from '../scrrens/inbox';
import profile from '../scrrens/profile';
import menu from '../scrrens/menu';
import form from '../scrrens/form';
import forget from '../scrrens/forget';
import support from '../scrrens/support';
import changePassword from '../scrrens/changePassword';
import wallet from '../scrrens/wallet';
import setting from '../scrrens/setting';
import booking from '../scrrens/booking';
import payment from '../scrrens/payment';
import forgetPassword from '../scrrens/forgetPassword';
import booking1 from '../scrrens/booking1';
import paymetn1 from '../scrrens/paymetn1';
import chat from '../scrrens/chat';
import search from '../scrrens/search';
import menu1 from '../scrrens/menu1';
import businessHours from '../scrrens/businessHours';
import form1 from '../scrrens/form1';
import support1 from '../scrrens/support1';
import achievement from '../scrrens/achievement';
import walt from '../scrrens/walt';
import test from '../scrrens/test';
import editachievement from '../scrrens/editachievement';
import aftersearch from '../scrrens/aftersearch';
import aftersearchexpertviewdetail from '../scrrens/aftersearchexpertviewdetail';
import booknow from '../scrrens/booknow';
import thankyou from '../scrrens/thankyou';
import afterjob from '../scrrens/afterjob';
import jobafter from '../scrrens/jobafter';
import userinbox from '../scrrens/userinbox';
import expertinbox from '../scrrens/expertinbox';
import expertchat from '../scrrens/expertchat';
import booknow1 from '../scrrens/booknow1';
import blogdetail from '../scrrens/blogdetail';
import quikbook from '../scrrens/quikbook';
import profile1 from '../scrrens/Profile1';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const [showModal, setShowModal] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: '',
    body: '',
    jobId: '',
    type: '',
    booking:'',
    userName:'',
    address:''
  });
  console.log('dfsdfd',notificationData,'dfdfdfdf')
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const parsed = JSON.parse(userData);
        setUserId(parsed?.data?.id);
      }
    };
    setAppReady(true);
    loadUser();
  }, []);

useEffect(() => {
  const checkInitialNotification = async () => {
    const remoteMessage = await messaging().getInitialNotification();
    const type = remoteMessage?.data?.type;

    if (type === 'BOOKING_QUICK') {
      const { booking_id, user, booking_details } = remoteMessage.data;

      // Parse user and booking_details
      const userData = user ? JSON.parse(user) : {};
      const bookingData = booking_details ? JSON.parse(booking_details) : {};

      const title = remoteMessage.notification?.title || '';
      const body = remoteMessage.notification?.body || '';
      const userName = userData.name || 'Kavendra';
      const booking = bookingData.category_name || 'plumbing';
      const address = bookingData.address || 'noida';

      setTimeout(() => {
        if (appReady) {
          setNotificationData({
            title,
            body,
            jobId: booking_id || '',
            type,
            userName,
            booking,
            address,
          });
          setShowModal(true);
        }
      }, 1000);
    }

    messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage?.data?.type === 'BOOKING_QUICK') {
        const { booking_id, user, booking_details } = remoteMessage.data;

        const userData = user ? JSON.parse(user) : {};
        const bookingData = booking_details ? JSON.parse(booking_details) : {};

        const title = remoteMessage.notification?.title || '';
        const body = remoteMessage.notification?.body || '';
        const userName = userData.name || 'Kavendra';
        const booking = bookingData.category_name || 'plumbing';
        const address = bookingData.address || 'noida';

        setNotificationData({
          title,
          body,
          jobId: booking_id || '',
          type: remoteMessage.data?.type || '',
          userName,
          booking,
          address,
        });
        setShowModal(true);
      }
    });
  };

  if (appReady) checkInitialNotification();
}, [appReady]);


useEffect(() => {
  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('🔥 Foreground Notification:', JSON.stringify(remoteMessage, null, 2));

    const { type, booking_id, user, booking_details } = remoteMessage?.data || {};

    const userData = user ? JSON.parse(user) : {};
    const bookingData = booking_details ? JSON.parse(booking_details) : {};

    const title = remoteMessage.notification?.title || 'Notification';
    const body = remoteMessage.notification?.body || 'You have a new message';
    const userName = userData.name || 'Kavendra';
    const booking = bookingData.category_name || 'plumbing';
    const address = bookingData.address || 'noida';

    console.log('MODAL OPEN TRIGGER —', userName, booking, address);

    if (type === 'BOOKING_QUICK') {
      setNotificationData({ title, body, jobId: booking_id, type, userName, booking, address });
      setShowModal(true);  // 🔥 THIS SHOULD FIRE
    } else {
      Alert.alert(title, body, [{ text: 'OK' }]);
    }
  });

  return unsubscribe;
}, []);



useEffect(() => {
  const checkInitialNotification = async () => {
    const remoteMessage = await messaging().getInitialNotification();
    const type = remoteMessage?.data?.type;

    if (type === 'BOOKING_QUICK') {
      const { booking_id, user, booking_details } = remoteMessage.data;

      // Parse user and booking_details
      const userData = user ? JSON.parse(user) : {};
      const bookingData = booking_details ? JSON.parse(booking_details) : {};

      const title = remoteMessage.notification?.title || '';
      const body = remoteMessage.notification?.body || '';
      const userName = userData.name || 'Kavendra';
      const booking = bookingData.category_name || 'plumbing';
      const address = bookingData.address || 'noida';

      setTimeout(() => {
        if (appReady) {
          setNotificationData({
            title,
            body,
            jobId: booking_id || '',
            type,
            userName,
            booking,
            address,
          });
          setShowModal(true);
        }
      }, 1000);
    }

    messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage?.data?.type === 'BOOKING_QUICK') {
        const { booking_id, user, booking_details } = remoteMessage.data;

        const userData = user ? JSON.parse(user) : {};
        const bookingData = booking_details ? JSON.parse(booking_details) : {};

        const title = remoteMessage.notification?.title || '';
        const body = remoteMessage.notification?.body || '';
        const userName = userData.name || 'Kavendra';
        const booking = bookingData.category_name || 'plumbing';
        const address = bookingData.address || 'noida';

        setNotificationData({
          title,
          body,
          jobId: booking_id || '',
          type: remoteMessage.data?.type || '',
          userName,
          booking,
          address,
        });
        setShowModal(true);
      }
    });
  };

  if (appReady) checkInitialNotification();
}, [appReady]);


  useEffect(() => {
    const requestPermission = async () => {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;
      if (!enabled) {
        Alert.alert(
          'Notification Permission Required',
          'Enable notifications to receive job alerts.',
          [{ text: 'OK' }]
        );
      }
    };
    requestPermission();
  }, []);

  useEffect(() => {
    const getAndroidPermission = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission denied');
        }
      }
    };
    getAndroidPermission();
  }, []);

  const handleSubmit = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData);
      console.log('~~~~~~~~~',parsedUserData);
      const token = parsedUserData?.data?.api_token;

      const payload = {
        // type: notificationData.type,
        type:'quick',
        booking_id: notificationData.jobId,
        user_id: userId,
        action: 'accept',
      };
      console.log('!!!!',payload,'~~~~~')

      const url = `${API_BASE_URL}chanageBookingStatus`;
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200) {
        Alert.alert('Success', response.data.message);
       if (response.status === 200) {
  Alert.alert(
    'Success',
    response.data.message,
    [
      {
        text: 'OK',
        onPress: () => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('Plan');
          }
        },
      },
    ],
    { cancelable: false }
  );
}

      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  return (
    <>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="splash" component={Splash} />
          <Stack.Screen name="signin" component={signin} />
          <Stack.Screen name="signup" component={signup} />
          <Stack.Screen name="otp" component={otp} />
          <Stack.Screen name="home" component={home} />
          <Stack.Screen name="home1" component={home1} />
          <Stack.Screen name="bottom" component={bottom} />
          <Stack.Screen name="bottom1" component={bottom1} />
          <Stack.Screen name="plan" component={plan} />
          <Stack.Screen name="inbox" component={inbox} />
          <Stack.Screen name="profile" component={profile} />
          <Stack.Screen name="menu" component={menu} />
          <Stack.Screen name="form" component={form} />
          <Stack.Screen name="forget" component={forget} />
          <Stack.Screen name="support" component={support} />
          <Stack.Screen name="changePassword" component={changePassword} />
          <Stack.Screen name="wallet" component={wallet} />
          <Stack.Screen name="setting" component={setting} />
          <Stack.Screen name="booking" component={booking} />
          <Stack.Screen name="payment" component={payment} />
          <Stack.Screen name="forgetPassword" component={forgetPassword} />
          <Stack.Screen name="booking1" component={booking1} />
          <Stack.Screen name="payment1" component={paymetn1} />
          <Stack.Screen name="chat" component={chat} />
          <Stack.Screen name="search" component={search} />
          <Stack.Screen name="menu1" component={menu1} />
          <Stack.Screen name="businessHours" component={businessHours} />
          <Stack.Screen name="form1" component={form1} />
          <Stack.Screen name="support1" component={support1} />
          <Stack.Screen name="achievement" component={achievement} />
          <Stack.Screen name="walt" component={walt} />
          <Stack.Screen name="test" component={test} />
          <Stack.Screen name="editachievement" component={editachievement} />
          <Stack.Screen name="aftersearch" component={aftersearch} />
          <Stack.Screen name="booknow" component={booknow} />
          <Stack.Screen name="thankyou" component={thankyou} />
          <Stack.Screen name="afterjob" component={afterjob} />
          <Stack.Screen name="jobafter" component={jobafter} />
          <Stack.Screen name="userinbox" component={userinbox} />
          <Stack.Screen name="expertinbox" component={expertinbox} />
          <Stack.Screen name="expertchat" component={expertchat} />
          <Stack.Screen name="booknow1" component={booknow1} />
          <Stack.Screen name="blogdetail" component={blogdetail} />
          <Stack.Screen name="quikbook" component={quikbook} />
          <Stack.Screen name="profile1" component={profile1} />
          <Stack.Screen name="aftersearchexpertviewdetail" component={aftersearchexpertviewdetail} />
        </Stack.Navigator>
      </NavigationContainer>

      <Modal
        transparent
        visible={showModal}
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{notificationData.title}</Text>
            <Text style={styles.modalText}>{notificationData.body}</Text>
            <Text style={styles.modalText}>Name: {notificationData.userName}</Text>
            <Text style={styles.modalText}>Category_name: {notificationData.booking}</Text>
            <Text style={styles.modalText}>Address: {notificationData.address}</Text>
            {notificationData.type === 'BOOKING_QUICK' && (
              <Text style={styles.modalText}>Booking ID: {notificationData.jobId}</Text>
            )}

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.buttonText}>
                  {notificationData.type === 'BOOKING_QUICK' ? 'Reject' : 'OK'}
                </Text>
              </TouchableOpacity>

              {notificationData.type === 'BOOKING_QUICK' && (
                <TouchableOpacity
                  style={styles.acceptButton}
                  onPress={() => {
                    setShowModal(false);
                    handleSubmit();
                  }}
                >
                  <Text style={styles.buttonText}>Accept</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default AppNavigator;

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    marginVertical: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  acceptButton: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
    width: '45%',
  },
  rejectButton: {
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 5,
    width: '45%',
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
  },
});
