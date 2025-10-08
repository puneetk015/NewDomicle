import React, {useEffect, useState, ScrollView} from 'react';
import {StyleSheet, Text, View, Image, ActivityIndicator} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Icon1 from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import Icon2 from 'react-native-vector-icons/AntDesign';
import API_BASE_URL from '../comman/baseurl';

const Profile1 = () => {
  const navigation = useNavigation();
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
  const [achievemnts, setAchievements] = useState([]);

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
      const fetchedAchieve = response.data.data.achivements || [];
      setAchievements(fetchedAchieve);
      setProfileData(response.data.data);
    } catch (error) {
      console.error('Error fetchdsss:', error);
      setError('Error fjy.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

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

  const renderAchievement = (achievement, index) => (
    <View key={index}>
      <View style={styles.delte}>
        <Text style={styles.plum}>Plumbing</Text>
        <Icon1
          onPress={() => navigation.navigate('form')}
          name="edit-2"
          size={18}
          color="#FC9176"
          style={styles.edit}
        />
        <Icon2
          onPress={() => navigation.navigate('form')}
          name="delete"
          size={18}
          color="#FC9176"
          style={styles.edits}
        />
      </View>
      <Text style={styles.achievementText}>{achievement.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../assests/images/top-logo.png')}
          style={styles.logoImage}
        />
        <Image
          source={require('../assests/images/flag.png')}
          style={styles.flagImage}
        />
      </View>
      <ScrollView>
        <View style={styles.icon}>
          <Icon
            onPress={() => navigation.navigate('menu1')}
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
          <Text style={styles.package} allowFontScaling={false}>
            EXPERT
          </Text>
        </View>

        <View style={styles.myprofile}>
          <Text style={styles.profiles} allowFontScaling={false}>
            My Profile
          </Text>
        </View>

        <View style={styles.camman}>
          <Text style={styles.naam} allowFontScaling={false}>
            Name
          </Text>
          <Text style={styles.names} allowFontScaling={false}>
            {profileData.name || 'N/A'}
          </Text>
          <Icon1
            onPress={() => navigation.navigate('form1')}
            name="edit-2"
            size={19}
            color="#FC9176"
            style={styles.edit}
          />
        </View>

        <View style={styles.cammans}>
          <Text style={styles.naams} allowFontScaling={false}>
            Phone No
          </Text>
          <Text style={styles.namess} allowFontScaling={false}>
            {profileData.phone || 'N/A'}
          </Text>
        </View>

        <View style={styles.cammanss}>
          <Text style={styles.naamss} allowFontScaling={false}>
            Email Id
          </Text>
          <Text style={styles.namesss} allowFontScaling={false}>
            {profileData.email || 'N/A'}
          </Text>
        </View>

        <View style={styles.cammansss}>
          <Text style={styles.naamsss} allowFontScaling={false}>
            Location
          </Text>
          <Text style={styles.namessss} allowFontScaling={false}>
            {profileData.location || 'Noida'}
          </Text>
        </View>

        <View style={styles.myprofiles}>
          <Text style={styles.profiless} allowFontScaling={false}>
            Achievements
          </Text>
          <Icon1
            onPress={() => navigation.navigate('achievement')}
            name="plus"
            size={21}
            color="#fff"
            style={styles.plus}
          />
        </View>

        {achievemnts.length > 0 ? (
          achievemnts.map((achievement, index) =>
            renderAchievement(achievement, index),
          )
        ) : (
          <View>
            <View style={styles.delte}>
              <Text style={styles.plum}>Plumbing</Text>
              <Icon1
                onPress={() => navigation.navigate('form')}
                name="edit-2"
                size={18}
                color="#FC9176"
                style={styles.edite}
              />
              <Icon2
                onPress={() => navigation.navigate('form')}
                name="delete"
                size={18}
                color="#FC9176"
                style={styles.edits}
              />
            </View>
            <Text style={styles.achievementText}>
              No achievements available.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default Profile1;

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
    alignItems: 'center',
    marginTop: 40,
  },
  image1: {
    width: 90,
    height: 90,
    borderRadius: 50,
    borderWidth: 5,
    borderColor: 'white',
  },
  name: {
    fontSize: 16,
    fontFamily: 'Montserrat-Bold',
    color: '#FC9176',
    marginTop: 10,
  },
  package: {
    fontSize: 14,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  myprofile: {
    marginTop: 20,
    backgroundColor: 'orange',
    width: '100%',
    paddingVertical: 5,
    justifyContent: 'center',
  },
  profiles: {
    marginLeft: 10,
    color: 'black',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Montserrat-SemiBold',
  },
  camman: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  naam: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
  },
  names: {
    fontSize: 15,
    paddingHorizontal: 45,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
  },
  edit: {
    paddingHorizontal: 30,
  },
  edite: {
    paddingHorizontal: 100,
  },
  cammans: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  naams: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
  },
  namess: {
    fontSize: 15,
    paddingHorizontal: 45,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
  },
  cammanns: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  naamss: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
  },
  namesss: {
    fontSize: 15,
    paddingHorizontal: 45,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
  },
  cammannss: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  naamsss: {
    color: 'black',
    paddingHorizontal: 15,
    fontSize: 15,
    fontFamily: 'Montserrat-SemiBold',
  },
  namessss: {
    fontSize: 15,
    paddingHorizontal: 45,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
  },
  myprofiles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FC9176',
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  profiless: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Montserrat-Bold',
  },
  plus: {
    marginLeft: 150,
  },
  delte: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 15,
    marginVertical: 10,
  },
  plum: {
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    flex: 1,
  },
  edit: {
    marginLeft: 10,
  },
  edits: {
    marginLeft: 10,
  },
  achievementText: {
    marginLeft: 15,
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    color: 'black',
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
  },
});
