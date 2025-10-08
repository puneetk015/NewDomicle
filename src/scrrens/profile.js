import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, Image, ActivityIndicator} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Icon1 from 'react-native-vector-icons/Feather';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import {useLanguage} from '../contexts/LanguageContext';
import Header from '../comman/Header';
import API_BASE_URL from '../comman/baseurl';
const Profile = () => {
  const navigation = useNavigation();
  const {t} = useLanguage();
  const [profileData, setProfileData] = useState({
    name: '',
    phoneNo: '',
    email: '',
    location: '',
    image_url: '',
    amount: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isFoused = useIsFocused();

  const storeToken = async token => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify({token}));
    } catch (error) {
      console.error('Error storing token:', error);
    }
  };

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}user-details`;
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${parsedUserData}`,
          },
        },
      );

      setProfileData(response.data.data);
    } catch (error) {
      setError('Error sdasa');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [isFoused]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Loader />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />

      <View style={styles.icon}>
        <Icon
          onPress={() => navigation.navigate('menu')}
          name="menu-outline"
          size={28}
          color="grey"
          style={styles.icons}
        />
      </View>

      <View style={styles.profile}>
        <Image
          source={
            profileData.image_url
              ? {uri: profileData.image_url}
              : require('../assests/images/support-img.png')
          }
          style={styles.image1}
        />
        <Text style={styles.name} allowFontScaling={false}>
          {profileData.name || 'Name not available'}
        </Text>
        <Text
          style={styles.package}
          allowFontScaling={false}
          onPress={() => navigation.navigate('Plan')}>
          {t('Update')}
        </Text>
        <View style={styles.comman} allowFontScaling={false}>
          <Icon
            name="cash-outline"
            size={19}
            color="#57c724"
            style={styles.cashIcon}
          />
          <Text style={styles.amount} allowFontScaling={false}>
            {profileData.wallet || '0'}
          </Text>
        </View>
        <Text style={styles.customer} allowFontScaling={false}>
          {t('Customer')}
        </Text>
      </View>

      <View style={styles.myprofile}>
        <Text style={styles.profiles} allowFontScaling={false}>
          {t('My Profile')}
        </Text>
      </View>

      <View style={styles.camman}>
        <Text style={styles.naam} allowFontScaling={false}>
          {t('Name')}
        </Text>
        <Text style={styles.names} allowFontScaling={false}>
          {profileData.name || 'N/A'}
        </Text>
        <Icon1
          onPress={() => navigation.navigate('form')}
          name="edit-2"
          size={19}
          color="#FC9176"
          style={styles.edit}
        />
      </View>
      <View style={styles.cammans}>
        <Text style={styles.naams} allowFontScaling={false}>
          {t('Phone No')}
        </Text>
        <Text style={styles.namess} allowFontScaling={false}>
          {profileData.phone || 'N/A'}
        </Text>
      </View>
      <View style={styles.cammanss}>
        <Text style={styles.naamss} allowFontScaling={false}>
          {t('Email Id')}
        </Text>
        <Text style={styles.namesss} allowFontScaling={false}>
          {profileData.email || 'N/A'}
        </Text>
      </View>
      <View style={styles.cammansss}>
        <Text style={styles.naamsss} allowFontScaling={false}>
          {t('Location')}
        </Text>
        <Text style={styles.namessss} allowFontScaling={false}>
          {profileData.address || 'N/A'}
        </Text>
      </View>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    fontFamily: 'Montserrat',
  },
  flagImage: {
    width: 32,
    height: 20,
  },
  logoImage: {
    width: 140,
    height: 20,
  },
  icon: {
    position: 'absolute',
    top: 15,
    right: 10,
  },
  icons: {
    textAlign: 'right',
    marginTop: '170%',
  },
  profile: {
    flex: 1,
    alignItems: 'center',
    position: 'absolute',
    top: 115,
    bottom: 0,
    left: 0,
    right: 0,
    fontFamily: 'Montserrat',
  },
  image1: {
    width: 90,
    height: 90,
    borderRadius: 50,
    borderWidth: 5,
    borderColor: 'white',
    fontFamily: 'Montserrat',
  },
  name: {
    fontSize: 18,
    fontFamily: 'Montserrat-Bold',

    color: '#FC9176',
  },
  package: {
    marginTop: 7,
    borderWidth: 1,
    borderColor: '#57C724',
    width: 150,
    height: 40,
    borderRadius: 24,
    backgroundColor: '#57C724',
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'Montserrat-Medium',
    padding: 10,
  },
  comman: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    fontFamily: 'Montserrat',
  },
  cashIcon: {
    marginRight: 5,
  },
  amount: {
    fontSize: 19,
    color: '#57c724',
    fontFamily: 'Montserrat',
  },
  customer: {
    fontSize: 17,
    color: 'black',

    fontFamily: 'Montserrat-SemiBold',
  },
  myprofile: {
    flex: 1,

    position: 'absolute',
    top: 340,
    bottom: 0,
    left: 0,
    right: 0,
    borderWidth: 1,
    backgroundColor: 'orange',
    borderColor: 'orange',
    width: '100%',
    height: 40,
    fontFamily: 'Montserrat-semiBold',
  },
  profiles: {
    marginLeft: 10,
    color: 'black',
    fontSize: 18,
    fontWeight: '600',
    padding: 6,
    fontFamily: 'Montserrat-SemiBold',
  },
  //name
  camman: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    top: 350,
  },
  naam: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    width: 100,

    fontFamily: 'Montserrat-SemiBold',
  },
  names: {
    fontSize: 15,

    paddingHorizontal: 45,
    color: 'black',

    fontFamily: 'Montserrat-Medium',
  },
  edit: {
    paddingHorizontal: 45,
    fontFamily: 'Montserrat',
  },

  cammans: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    top: 357,
    fontFamily: 'Montserrat',
  },
  naams: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    width: 125,
    fontFamily: 'Montserrat-SemiBold',
  },
  namess: {
    fontSize: 15,

    paddingHorizontal: 18,
    color: 'black',

    fontFamily: 'Montserrat-Medium',
  },

  cammanss: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    top: 369,
    fontFamily: 'Montserrat',
  },
  naamss: {
    color: 'black',
    paddingHorizontal: 15,
    width: 100,
    fontSize: 15,

    fontFamily: 'Montserrat-SemiBold',
  },
  namesss: {
    fontSize: 15,

    paddingHorizontal: 40,
    width: 305,
    color: 'black',
    fontSize: 17,

    fontFamily: 'Montserrat-Medium',
  },
  cammansss: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    top: 380,
    fontFamily: 'Montserrat',
  },
  naamsss: {
    color: 'black',
    paddingHorizontal: 15,
    width: 100,
    fontSize: 15,

    fontFamily: 'Montserrat-SemiBold',
  },
  namessss: {
    fontSize: 19,
    fontFamily: 'Montserrat',
    paddingHorizontal: 42,
    color: 'black',
    fontSize: 15,
    width: 305,

    fontFamily: 'Montserrat-Medium',
  },
});
