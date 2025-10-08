import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import Icon1 from 'react-native-vector-icons/Entypo';
import Icon2 from 'react-native-vector-icons/MaterialCommunityIcons';
import {View, Text, Image} from 'react-native';
import Home from '../scrrens/home1';
import Plan from '../scrrens/booking1';
import Inbox from '../scrrens/paymetn1';
import Profile1 from '../scrrens/Profile1';
import homeActiveImage from '../assests/images/home-active.png';
import planActiveImage from '../assests/images/books.png';
import inboxActiveImage from '../assests/images/2.png';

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
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: 'orange',
        tabBarInactiveTintColor: '#000',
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
        name="Home"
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
          tabBarLabel: props => <CustomTabBarLabel {...props} label="Home" />,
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
                  style={{width: 22, height: 22}}
                />
              ) : (
                <Icon name="calendar" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => (
            <CustomTabBarLabel {...props} label="Bookings" />
          ),
        })}
      />

      <Tab.Screen
        name="Inbox"
        component={Inbox}
        options={({route}) => ({
          tabBarIcon: ({focused}) => (
            <View style={{width: '80%', alignItems: 'center'}}>
              {focused ? (
                <Image
                  source={inboxActiveImage}
                  style={{width: 24, height: 24}}
                />
              ) : (
                <Icon name="card-sharp" size={22} color="black" />
              )}
            </View>
          ),
          tabBarLabel: props => (
            <CustomTabBarLabel {...props} label="Payments" />
          ),
        })}
      />

      <Tab.Screen
        name="Profile1"
        component={Profile1}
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
