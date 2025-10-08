import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import Header from '../comman/Header';
import Icon from 'react-native-vector-icons/Ionicons';
import Icon1 from 'react-native-vector-icons/Feather';
import Icon2 from 'react-native-vector-icons/AntDesign';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import {launchImageLibrary} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import {Alert} from 'react-native';
import {useNavigation, useRoute, useIsFocused} from '@react-navigation/native';
import API_BASE_URL from '../comman/baseurl';
import {useLanguage} from '../contexts/LanguageContext';

const Profile1 = () => {
  const route = useRoute();
  const {t} = useLanguage();
  const {achievement} = route.params || {};
  const navigation = useNavigation();
  const isFoused = useIsFocused();
  const [error, setError] = useState(null);
  const [showAlert, setShowAlert] = useState(false);

  const check_subcribe = async item => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}check-subscription`;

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

      if (response.data.status === 200) {
        // navigation.navigate('Profile1', {item});
      } else {
        Alert.alert(
          'Alert',
          'please activate your account',
          [{text: 'Plans', onPress: () => navigation.navigate('Inbox')}],
          {cancelable: false},
        );
      }
    } catch (error) {
      setError('Error checking the subscription.');
    }
  };

  useEffect(() => {
    check_subcribe(); 
  }, [isFoused]);

  useEffect(() => {
    if (showAlert) {
      Alert.alert(
        'Alert',
        'Please activate your account',
        [{text: 'Plans', onPress: () => navigation.navigate('Inbox')}],
        {cancelable: false},
      );
    }
  }, [showAlert]);

  const deleteAchievement = async id => {
    try {
      setLoading(true);
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const data = {
        id: id,
      };
      const url = `${API_BASE_URL}deleteAchivement`;

      const response = await axios.post(url, data, {
        headers: {
          Authorization: `Bearer ${parsedUserData}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.status === 200) {
        Alert.alert('Success', 'Achievement deleted successfully.');
        fetchProfileData();
      } else {
        Alert.alert('Error', 'Failed to delete achievement.');
      }
    } catch (error) {
      Alert.alert('Error', 'Error deleting achievement.');
    } finally {
      setLoading(false);
    }
  };

  const [profileData, setProfileData] = useState({
    name: '',
    phoneNo: '',
    email: '',
    location: '',
    image_url: '',
    amount: '',
  });
  const [loading, setLoading] = useState(false);

  const [achievemnts, setAchievements] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [imageFile, setImageFile] = useState('');
  const [image, setImage] = useState('');
  const onRefresh = async () => {
    setRefreshing(true);
    fetchProfileData();
    setRefreshing(false);
  };

  const openCamera = () => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (response.didCancel) {
      } else if (response.errorCode) {
        console.error('Image picker error: ', response.errorMessage);
      } else {
        const source = response.assets && response.assets[0]; // Get selected image data

        setImageFile(source); // Store complete file data for upload
        setImage(source?.uri); // Update state with image URI
      }
    });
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

      console.log('@@@@@@@@@@@@',response.data,'123')
      const fetchedAchieve = response.data.data.achivements || [];

      setAchievements(fetchedAchieve);
      setProfileData(response.data.data);
      const fetchedDocuments = response.data.data.documents || [];
      setDocuments(fetchedDocuments);
    } catch (error) {
      setError('Error das');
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

  const renderAchievement = (achievement, index) => (
    <View key={index}>
      <View style={styles.delte}>
        <Text style={styles.plum}>{achievement.title}</Text>
        <Icon1
          onPress={() =>
            navigation.navigate('editachievement', {
              achievement,
              id: achievement.id,
            })
          }
          name="edit-2"
          size={18}
          color="#FC9176"
          style={styles.edit}
        />
        <Icon2
          onPress={() => {
            Alert.alert(
              t('Delete Achievement'),
              t('Are you sure you want to delete this achievement?'),
              [
                {
                  text: t('Cancel'),
                  onPress: () => console.log('Cancel Pressed'),
                  style: 'cancel',
                },
                {
                  text: t('OK'),
                  onPress: () => deleteAchievement(achievement.id),
                },
              ],
              {cancelable: true},
            );
          }}
          name="delete"
          size={18}
          color="#FC9176"
          style={styles.edits}
        />
      </View>
      <Text style={styles.achievementText}>{achievement.description}</Text>
    </View>
  );

  const handleDeleteDocument = async id => {
    try {
      setLoading(true);
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}deleteDocument`;
      const response = await axios.post(
        url,
        {id: id},
        {
          headers: {
            Authorization: `Bearer ${parsedUserData}`,
          },
        },
      );

      if (response.status === 200) {
        Alert.alert('Success', 'Document deleted successfully.');
        setDocuments(prevDocuments =>
          prevDocuments.filter(doc => doc.id !== id),
        );
      } else {
        Alert.alert('Error', 'Failed to delete document.');
      }
    } catch (error) {
      Alert.alert('Error', 'Error deleting document.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const formData = new FormData();

      if (imageFile) {
        formData.append('media', {
          uri: imageFile.uri,
          type: imageFile.type,
          name: imageFile.fileName,
        });
      }

      const url = `${API_BASE_URL}saveDocument`;

      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      Alert.alert(t('Success'), t('Upload achivement Image successffully'));
      setImage('');
    } catch (error) {
      Alert.alert('Error', 'Error deleting document.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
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

          {/* <Text style={styles.name} allowFontScaling={false}>
            {profileData.name || 'Name not available'}
          </Text> */}
          <Text style={styles.package} allowFontScaling={false}>
           {profileData.name || 'N/A'}
          </Text>
            <Text style={styles.packags} allowFontScaling={false}>
  {profileData.verified === 1 ? 'Verified' : 'Not Verified'}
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
            onPress={() => navigation.navigate('form1')}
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
          <Text style={styles.namessss} allowFontScaling={false}>
            {profileData.phone || 'N/A'}
          </Text>
        </View>

        <View style={styles.cammans}>
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Email Id')}
          </Text>
          <Text style={styles.namess} allowFontScaling={false}>
            {profileData.email || 'N/A'}
          </Text>
        </View>

        <View style={styles.cammans}>
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Location')}
          </Text>
          <Text style={styles.namess} allowFontScaling={false}>
            {profileData.address || 'Noida'}
          </Text>
        </View>

        <View style={styles.myprofiles}>
          <Text style={styles.profiless} allowFontScaling={false}>
            {t('Achievements')}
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
          <View></View>
        )}

        <View style={styles.myprofiless}>
          <Text style={styles.profilesss} allowFontScaling={false}>
            {t('Gallery')}
          </Text>
        </View>
        <View style={styles.galleryContainer}>
          {documents.length > 0 ? (
            documents.map((document, index) => (
              <View key={index} style={styles.imageWrapper}>
                <Image
                  source={{uri: document.media_url}}
                  style={styles.galleryImage}
                />

                <Icon
                  onPress={() => {
                    Alert.alert(
                      t('Delete Image'),
                      t(
                        'Are you sure you want to delete this achievement Image?',
                      ),
                      [
                        {
                          text: t('Cancel'),
                          onPress: () => console.log('Cancel Pressed'),
                          style: 'cancel',
                        },
                        {
                          text: t('OK'),
                          onPress: () => handleDeleteDocument(document.id),
                        },
                      ],
                      {cancelable: true},
                    );
                  }}
                  name="close-circle"
                  size={20}
                  color="red"
                  style={styles.crossIcon}
                />
              </View>
            ))
          ) : (
            <Text style={styles.noDocumentsText}>No documents available.</Text>
          )}
        </View>

        <View style={styles.camera}>
          <TouchableOpacity onPress={openCamera}>
            <Icon name="camera" size={24} color="orange" />
          </TouchableOpacity>
          <Text style={{color: 'black'}}>{t('Upload Achievement Image')}</Text>
          {image && (
            <Image source={{uri: image}} style={{width: 100, height: 100}} />
          )}
        </View>

        <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <Text style={styles.button} allowFontScaling={false}>
              {t('Upload image')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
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
  icon: {
    position: 'absolute',

    right: 10,
  },
  icons: {
    textAlign: 'right',
    marginTop: '80%',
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
   packags: {
    fontSize: 14,
    color: 'orange',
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

  myprofiless: {
    marginTop: 20,
    backgroundColor: 'orange',
    width: '100%',
    paddingVertical: 5,
    justifyContent: 'center',
  },
  profilesss: {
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
    width: 100,
  },
  names: {
    fontSize: 15,
    paddingHorizontal: 45,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
  },
  edit: {
    paddingHorizontal: 90,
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
    width: 125,
  },
  namess: {
    fontSize: 15,
    paddingHorizontal: 20,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
    width: 300,
  },
  namessss: {
    fontSize: 15,
    paddingHorizontal: 18,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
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

  myprofiles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'orange',
    paddingVertical: 5,
    paddingHorizontal: 15,
    height: 35,
  },
  profiless: {
    color: 'black',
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
  galleryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
    paddingHorizontal: 10,
    paddingLeft: 10,
  },

  noDocumentsText: {
    fontSize: 16,
    color: 'gray',
    textAlign: 'center',
  },

  // galleryContainer: {
  //   flexDirection: 'row',
  //   flexWrap: 'wrap',
  //   justifyContent: 'flex-start',
  //   marginLeft: 15,
  // },
  imageWrapper: {
    position: 'relative',
    margin: 2,
  },
  galleryImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  crossIcon: {
    position: 'absolute',
    top: 5,
    right: 5,
  },

  cameraContainer: {
    alignItems: 'center',
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 2},
    elevation: 5,
    padding: 20,
    width: '100%',
  },
  camera: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginBottom: 20,
    marginTop: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 2},
    elevation: 5,
  },
  cameraButton: {
    marginBottom: 10,
  },
  updatedImage: {
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
    color: '#333',
  },

  profileText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 10,
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginTop: 10,
    resizeMode: 'cover',
  },
  buttonContainer: {
    width: '100%',
  },
  buttonGradient: {
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
});
