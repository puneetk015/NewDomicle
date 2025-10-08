import React, {useEffect, useState, useRef} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  Animated,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';

const Splash = () => {
  const navigation = useNavigation();
  const {height, width} = useWindowDimensions();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim2 = useRef(new Animated.Value(0)).current;
  const translateYAnim2 = useRef(new Animated.Value(30)).current;
  const fadeAnim3 = useRef(new Animated.Value(0)).current;
  const translateYAnim3 = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    Animated.stagger(300, [
      Animated.parallel([
        Animated.timing(fadeAnim2, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim2, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(fadeAnim3, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim3, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const timeout = setTimeout(() => {
      getUser();
    }, 1000);

    return () => clearTimeout(timeout);
  }, []);

  const getUser = async () => {
    try {
      const res = await AsyncStorage.getItem('userData');
      if (res) {
        const userInfo = JSON.parse(res).data;

        if (userInfo && userInfo.role) {
          if (userInfo.role == 'User') {
            navigation.navigate('bottom');
          } else {
            navigation.navigate('bottom1');
          }
        } else {
          console.log('UserInfo or role is not present.');
          navigation.navigate('signin');
        }
      } else {
        console.log('No data found in AsyncStorage.');
        navigation.navigate('signin');
      }
    } catch (error) {
      console.error('Error reading AsyncStorage:', error);
      navigation.navigate('signin');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.imgContainer}>
        <Animated.Image
          source={require('../assests/images/home.png')}
          style={[
            styles.image1,
            {
              width: width * 0.6,
              height: 180,
              opacity: fadeAnim,
            },
          ]}
          resizeMode="contain"
        />

        <Animated.Image
          source={require('../assests/images/text1.png')}
          style={[
            styles.image2,
            {
              width: width * 0.6,
              height: 50,
              opacity: fadeAnim2,
              transform: [{translateY: translateYAnim2}],
            },
          ]}
          resizeMode="contain"
        />

        <Animated.Image
          source={require('../assests/images/text2.png')}
          style={[
            styles.image3,
            {
              width: width * 0.8,
              height: 50,
              opacity: fadeAnim3,
              transform: [{translateY: translateYAnim3}],
            },
          ]}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imgContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image1: {
    marginBottom: 20,
  },
  image2: {
    marginBottom: 20,
  },
  image3: {
    marginBottom: 20,
  },
});
