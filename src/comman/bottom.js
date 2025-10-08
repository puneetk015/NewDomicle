import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import Icon1 from 'react-native-vector-icons/Entypo';
import Icon2 from 'react-native-vector-icons/MaterialCommunityIcons';
import {View, Text, Image, KeyboardAvoidingView} from 'react-native';
import Home from '../scrrens/home';
import Plan from '../scrrens/plan';
import Booking from '../scrrens/booking';
import Inbox from '../scrrens/inbox';
import Profile from '../scrrens/profile';
import Loader from '../helper/Loader';
import homeActiveImage from '../assests/images/home-active.png';
import planActiveImage from '../assests/images/plan-active.png';
import inboxActiveImage from '../assests/images/inbox-active.png';
import BookingImage from '../assests/images/books.png';
import profileActiveImage from '../assests/images/home-active.png';
import userinbox from '../scrrens/userinbox';
import {useLanguage} from '../contexts/LanguageContext';
const Tab = createBottomTabNavigator();
const CustomTabBarLabel = ({label, focused}) => (
  <Text
    style={{
      fontSize: 12,
      marginTop: 2,
      color: focused ? '#FC9176' : 'black',
      allowFontScaling: false,
      fontFamily: 'Montserrat-SemiBold',
    }}>
    {label}
  </Text>
);

export default function Bottom() {
  const {t} = useLanguage();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: 'orange',
        tabBarInactiveTintColor: '#000',
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: '#fff',
          paddingVertical: 5,
        },
        tabBarLabelStyle: {
          fontSize: 14,
          marginTop: 2,
        },
      }}>
      <Tab.Screen
        name="Name"
        component={Home}
        options={({route}) => ({
          tabBarIcon: ({focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              {focused ? (
                <Image
                  source={homeActiveImage}
                  style={{width: 24, height: 24}}
                />
              ) : (
                <Icon name="home" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => (
            <CustomTabBarLabel {...props} label={t('Home')} />
          ),
        })}
      />

      <Tab.Screen
        name="Plan"
        component={Plan}
        options={({route}) => ({
          tabBarIcon: ({focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              {focused ? (
                <Image
                  source={planActiveImage}
                  style={{width: 24, height: 24}}
                />
              ) : (
                <Icon1 name="paper-plane" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => <CustomTabBarLabel {...props} label="Plan" />,
        })}
      />
       <Tab.Screen
        name="Booking"
        component={Booking}
        options={({route}) => ({
          tabBarIcon: ({focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              {focused ? (
                <Image
                  source={BookingImage}
                  style={{width: 24, height: 24}}
                />
              ) : (
                <Icon name="calendar" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => <CustomTabBarLabel {...props} label="Bookings" />,
        })}
      />

      <Tab.Screen
        name="Inbox"
        component={userinbox}
        options={({route}) => ({
          tabBarIcon: ({focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              {focused ? (
                <Image
                  source={inboxActiveImage}
                  style={{width: 24, height: 24}}
                />
              ) : (
                <Icon1 name="mail" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => <CustomTabBarLabel {...props} label="Inbox" />,
        })}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={({route}) => ({
          tabBarIcon: ({color, focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              <Icon2
                name="account"
                size={24}
                color={focused ? '#FC9176' : color}
              />
            </View>
          ),
          tabBarLabel: props => (
            <CustomTabBarLabel {...props} label="Profile" />
          ),
        })}
      />
    </Tab.Navigator>
  );
}
