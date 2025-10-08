import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import React, {useState, useRef, useEffect} from 'react';
import Header from '../comman/Header';
import {useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import HeaderBack from '../comman/HeaderBack';

const expertinbox = () => {
  const navigation = useNavigation();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);
  const fetchProfileData = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}getAllUserChat`;
      const response = await axios.get(
        url,

        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${parsedUserData}`,
          },
        },
      );

      setProfileData(response.data);
    } catch (error) {
      console.error('Errors data:', error.response);
    }
  };
  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      {profileData && profileData.data.length > 0 && (
        <TouchableOpacity
          style={styles.messageContainer}
          onPress={() => {
            navigation.navigate('expertchat', {
              chatData: profileData.data[0],
            });
          }}>
          <Image
            source={
              profileData.data[0].image
                ? {
                    uri: `https://domicileready.com/storage/profile/${profileData.data[0].image}`,
                  }
                : require('../assests/images/support-img.png')
            }
            style={styles.image}
          />
          <View style={styles.textContainer}>
            <Text style={{color: 'black'}}>{profileData.data[0].name}</Text>
            <Text style={{color: 'black'}}>{profileData.data[0].message}</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={{color: 'black'}}>
              {profileData.data[0].created_at}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default expertinbox;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  messageContainer: {
    borderWidth: 0.5,
    height: 80,
    marginTop: 5,
    marginLeft: 3,
    marginRight: 3,
    flexDirection: 'row',
    alignItems: 'center', // Center items vertically
    justifyContent: 'space-between', // Equal spacing between items
    borderColor: 'grey',
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 50,
    borderWidth: 0.5,
    borderColor: 'black',
    marginLeft: 10,
  },
  textContainer: {
    flex: 1, // Allow this to take available space
    marginLeft: 10, // Add margin for spacing
  },
  timeContainer: {
    alignSelf: 'flex-end',
  },
});
