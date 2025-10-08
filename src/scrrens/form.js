import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Dimensions,
  Image,
  FlatList,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  ImageBackground,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/dist/Fontisto';
import Icon1 from 'react-native-vector-icons/dist/Feather';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {launchImageLibrary} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Loader from '../helper/Loader';
import {updateProfile} from '../actions/profileActions';
import Header from '../comman/Header';
import API_BASE_URL from '../comman/baseurl';
import debounce from 'lodash/debounce';
import {useLanguage} from '../contexts/LanguageContext';
import userinbox from './userinbox';

const RegisterScreen = () => {
  const {t} = useLanguage();
  const GOOGLE_PLACES_API_KEY = 'AIzaSyC8fTOpeLppGtxJpMNkZMHXoSEEJw1x3x8';
  const fetchGooglePlacesInput = useCallback(
    debounce(async (text, type) => {
      if (text.length > 2) {
        const apiUrl = `https://maps.googleapis.com/maps/api/place/autocomplete/json?key=${GOOGLE_PLACES_API_KEY}&input=${text}`;
        try {
          const response = await axios.get(apiUrl);
          if (response && response.data) {
            const {predictions} = response.data;
            if (type === 'state') {
              setStatePredictions(predictions); // Set state predictions
              setShowStateList(true);
            } else if (type === 'address') {
              setAddressPredictions(predictions); // Set address predictions
              setShowAddressList(true);
            }
          } else {
            console.log('No predictions found');
          }
        } catch (error) {
          console.error(
            'Error fetching Google Places Autocomplete predictions:',
            error,
          );
        }
      } else {
        if (type === 'state') {
          setStatePredictions([]);
          setShowStateList(false);
        } else if (type === 'address') {
          setAddressPredictions([]);
          setShowAddressList(false);
        }
      }
    }, 500),
    [],
  );

  // Enhanced function to handle address selection with automatic zip code extraction
  const handleAddressSelect = async (prediction) => {
    const placeId = prediction.place_id;
    console.log('🔍 Starting address selection for:', prediction.description);
    console.log('🔍 Place ID:', placeId);

    // Include fields parameter to ensure we get address_components and geometry
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=address_components,geometry,formatted_address&key=${GOOGLE_PLACES_API_KEY}`;

    try {
      console.log('📡 Fetching place details from:', detailsUrl);
      const detailsResponse = await axios.get(detailsUrl);
      const result = detailsResponse.data.result;

      console.log('📋 Full Place Details Response:', JSON.stringify(result, null, 2));

      // Set the selected address
      setAddress(prediction.description);
      setShowAddressList(false);

      // Extract zip code from address components
      if (result.address_components && result.address_components.length > 0) {
        console.log('🏠 Address components found:', result.address_components.length);

        // Log all address components for debugging
        result.address_components.forEach((component, index) => {
          console.log(`Component ${index}:`, component.long_name, '- Types:', component.types);
        });

        const zipCodeComponent = result.address_components.find(component =>
          component.types.includes('postal_code')
        );

        if (zipCodeComponent) {
          setZipCode(zipCodeComponent.long_name);
          console.log('✅ Auto-filled zip code:', zipCodeComponent.long_name);
        } else {
          console.log('❌ No postal_code found, trying alternatives...');
          // Try alternative zip code types
          const zipCodeAlt = result.address_components.find(component =>
            component.types.includes('postal_code_prefix') ||
            component.types.includes('postal_code_suffix')
          );
          if (zipCodeAlt) {
            setZipCode(zipCodeAlt.long_name);
            console.log('✅ Auto-filled zip code (alternative):', zipCodeAlt.long_name);
          } else {
            console.log('❌ No zip code found in any format');
            // Fallback: try geocoding API
            await tryGeocodeForZipCode(prediction.description);
          }
        }
      } else {
        console.log('❌ No address components found, trying geocoding fallback');
        await tryGeocodeForZipCode(prediction.description);
      }
    } catch (error) {
      console.error('❌ Error fetching place details:', error);
      console.error('Error details:', error.response?.data);
      // Fallback to geocoding
      await tryGeocodeForZipCode(prediction.description);
    }
  };

  const tryGeocodeForZipCode = async (address) => {
    try {
      console.log('🔄 Trying geocoding fallback for:', address);
      const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_PLACES_API_KEY}`;
      const response = await axios.get(geocodeUrl);

      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0];
        console.log('🌍 Geocoding result:', JSON.stringify(result, null, 2));

        if (result.address_components) {
          const zipCodeComponent = result.address_components.find(component =>
            component.types.includes('postal_code')
          );

          if (zipCodeComponent) {
            setZipCode(zipCodeComponent.long_name);
            console.log('✅ Geocoding fallback - Auto-filled zip code:', zipCodeComponent.long_name);
          } else {
            console.log('❌ Geocoding fallback - No zip code found');
          }
        }
      }
    } catch (error) {
      console.error('❌ Geocoding fallback failed:', error);
    }
  };

  // Legacy function - kept for compatibility but enhanced with zip code extraction
  const fetchPlaceDetails = async (description, type) => {
    const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      description,
    )}&key=${GOOGLE_PLACES_API_KEY}`;

    try {
      const response = await axios.get(apiUrl);
      if (response && response.data) {
        const {results} = response.data;
        if (results.length > 0) {
          const result = results[0];
          const {formatted_address, address_components} = result;
          if (type === 'state') {
            setState(formatted_address);
            setShowList(false); // Hide state suggestions
          } else if (type === 'address') {
            setAddress(formatted_address);
            setShowAddressList(false); // Hide address suggestions

            // Extract and set zip code
            if (address_components) {
              const zipCodeComponent = address_components.find(component =>
                component.types.includes('postal_code')
              );

              if (zipCodeComponent) {
                setZipCode(zipCodeComponent.long_name);
                console.log('✅ Auto-filled zip code from geocoding:', zipCodeComponent.long_name);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching location details:', error);
    }
  };

  const navigation = useNavigation();
  const type = [
    {id: 1, name: 'Homeowner'},
    {id: 2, name: 'Business'},
  ];
  const screenWidth = Dimensions.get('window').width;
  const [userType, setUserType] = useState(type[0].name);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('');
  const [address, setAddress] = useState('');
  const [zipcode, setZipCode] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statess, setStatess] = useState([]);
  const [statesss, setSelectedState] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [showList, setShowList] = useState(false);

  // const [statePredictions, setStatePredictions] = useState([]); // For state predictions
  const [addressPredictions, setAddressPredictions] = useState([]); // For address predictions
  // const [showStateList, setShowStateList] = useState(false); // For showing state predictions
  const [showAddressList, setShowAddressList] = useState(false);
  const [businessChecked, setBusinessChecked] = useState(false);
  const [homeownerChecked, setHomeownerChecked] = useState(false);
  // Function to handle image picking
  const openCamera = () => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (response.didCancel) {
      } else if (response.errorCode) {
      } else {
        const source = response.assets[0];
        setImageFile(source);
        setImage(source?.uri);
      }
    });
  };

  // Function to fetch profile data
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

      const userInfo = response?.data?.data;
      setName(userInfo?.name);
      setPhone(userInfo?.phone);
      setEmail(userInfo?.email);
      setSelectedState(userInfo?.state);
      setAddress(userInfo?.address);
      setZipCode(userInfo?.zip);
      setImage(userInfo?.image_url);

      setUserType(userInfo?.business_name);

      if (userInfo?.business_name === 'Business') {
        setBusinessChecked(true);
        setHomeownerChecked(false);
      } else {
        setHomeownerChecked(true);
        setBusinessChecked(false);
      }
    } catch (error) {
      console.error('Errors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  // Function to validate required fields
  const validateFields = () => {
    const requiredFields = ['name', 'phone', 'email', 'address', 'zip'];
    for (const field of requiredFields) {
      if (!formData[field]) {
        Alert.alert('Validation Error', `Please fill out the ${field} field.`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    // if (!validateFields()) return;

    // if (phone.length !== 10 || isNaN(phone)) {
    //   Alert.alert('Error', 'Phone number is wrong');
    //   return;
    // }

    setLoading(true);

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const userTypeId = type.find(t => t.name === userType).name;
      // Create FormData object
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      // formData.append('email', email);
      formData.append('state', state);
      formData.append('zip', zipcode);
      formData.append('address', address);
      formData.append('business_name', userTypeId);

      if (imageFile) {
        formData.append('image', {
          uri: imageFile.uri,
          type: imageFile.type,
          name: imageFile.fileName,
        });
      }

      const url = `${API_BASE_URL}update-profile`;

      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      Alert.alert('Success', 'Profile updated successfully!');
      navigation.navigate('Name');
    } catch (error) {
      Alert.alert('Error', 'Error deleting document.');

      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const states = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = 'https://domicileready.com/api/getState';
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

      setStatess(response?.data?.data);

      // setUserInfos(response?.data?.data);
    } catch (error) {
      console.error('Error fetching ff:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>
          <Header />
          <ImageBackground
            source={require('../assests/images/sliderCardBg.png')}
            style={styles.bgImage}>
            <Icon1
              onPress={() => navigation.goBack()}
              name="arrow-left"
              size={22}
              color="white"
              style={styles.arrowIcon}
            />

            <ScrollView
              contentContainerStyle={styles.scrollViewContainer}
              keyboardShouldPersistTaps="handled">
              <View style={[styles.formContainer, {width: screenWidth * 0.9}]}>
                <Text style={styles.some}>{t('Update Your Profile')}</Text>

                <Text style={styles.label} allowFontScaling={false}>
                  {t('Name')}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder={t('Name')}
                  placeholderTextColor="black"
                  value={name}
                  onChangeText={text => setName(text)}
                />

                <Text style={styles.label}>{t('Phone')}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={t('Phone')}
                  value={phone}
                  maxLength={10}
                  keyboardType="numeric"
                  onChangeText={text => {
                    if (text.length <= 10) {
                      setPhone(text);
                    }
                  }}
                />

                <Text style={styles.label}>{t('Email')}</Text>
                {/* <TextInput
                  style={styles.input}
                  placeholder={t('Email')}
                  value={email}
                  onChangeText={text => setEmail(text)}
                /> */}
                <Text
                  style={{
                    height: 40,
                    borderColor: '#8c8d8f',
                    borderWidth: 1,
                    marginBottom: 10,
                    paddingHorizontal: 10,
                    borderRadius: 5,
                    fontFamily: 'Montserrat-Regular',
                    fontSize: 12,
                    color: 'black',
                    paddingTop: 10,
                  }}>
                  {email || t('No email provided')}
                </Text>

                <View style={{marginBottom: 15}}>
                  <Text style={styles.label}>{t('State')}</Text>

                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() => states()}>
                    <Text
                      style={{color: state ? 'black' : 'black', fontSize: 12}}>
                      {statesss || 'Select State'}
                    </Text>
                  </TouchableOpacity>

                  {statess.length > 0 && (
                    <View style={styles.dropdown}>
                      <Text style={{padding: 20, color: 'black'}}>
                        State list:
                      </Text>
                      <FlatList
                        data={statess}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({item}) => (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectedState(item);
                              setStatess([]);
                            }}
                            style={styles.dropdownItem}>
                            <Text style={{color: 'black'}}>{item}</Text>
                          </TouchableOpacity>
                        )}
                        nestedScrollEnabled={true}
                        showsVerticalScrollIndicator={true}
                      />
                    </View>
                  )}
                </View>

                <Text style={styles.label}>{t('Address')}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={t('Address')}
                  value={address}
                  onChangeText={text => {
                    setAddress(text);
                    fetchGooglePlacesInput(text, 'address');
                  }}
                />
                {showAddressList && (
                  <FlatList
                    data={addressPredictions}
                    keyExtractor={item => item.place_id}
                    renderItem={({item}) => (
                      <Pressable
                        onPress={() => handleAddressSelect(item)}
                        style={{padding: 10, backgroundColor: '#eee'}}>
                        <Text style={{color: 'black'}}>{item.description}</Text>
                      </Pressable>
                    )}
                  />
                )}
                <Text style={styles.label}>{t('Zip Code')}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={t('Zip-Code')}
                  keyboardType="numeric"
                  value={zipcode}
                  onChangeText={text => setZipCode(text)}
                />

                <View style={styles.camera}>
                  <TouchableOpacity onPress={openCamera}>
                    <Icon name="camera" size={24} color="orange" />
                  </TouchableOpacity>
                  <Text style={styles.upatedImage}>{t('Profile Image')}</Text>
                  {image && <Image source={{uri: image}} style={styles.url} />}
                </View>

                <FlatList
                  data={type}
                  contentContainerStyle={styles.typeList}
                  horizontal
                  renderItem={({item}) => (
                    <Pressable
                      style={[
                        styles.typeButton,
                        userType === item.name && styles.typeButtonActive,
                      ]}
                      onPress={() => setUserType(item.name)}>
                      <Icon
                        name={
                          userType === item.name
                            ? 'radio-btn-active'
                            : 'radio-btn-passive'
                        }
                        size={20}
                        color={userType === item.name ? '#FC9176' : '#8C8C8C'}
                      />
                      <Text
                        style={styles.typeButtonText}
                        allowFontScaling={false}>
                        {item.name}
                      </Text>
                    </Pressable>
                  )}
                />

                <TouchableOpacity
                  style={styles.buttonContainer}
                  onPress={handleSubmit}>
                  <LinearGradient
                    colors={['#fd8b75', '#e8c574']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={styles.buttonGradient}>
                    <Text style={styles.button} allowFontScaling={false}>
                      {t('Update')}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </ImageBackground>
        </View>
      </TouchableWithoutFeedback>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },
  bgImage: {
    flex: 1,
    width: '100%',
  },
  scrollViewContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    marginTop: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    alignContent: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    color: '#d7d8d9',
  },
  label: {
    marginBottom: 0,
    color: 'black',
    fontFamily: 'Montserrat-Regular',
    fontSize: 13,
  },
  input: {
    height: 40,
    borderColor: '#8c8d8f',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
    fontFamily: 'Montserrat-Regular',
    fontSize: 12,
    color: 'black',
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  flagImage: {
    width: 32,
    height: 20,
  },
  logoImage: {
    width: 140,
    height: 20,
  },
  typeList: {
    gap: 10,
    justifyContent: 'center',
    borderWidth: 1,
    width: '100%',
    marginVertical: 10,
    fontFamily: 'Montserrat-Regular',
  },
  typeButton: {
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderColor: 'grey',
    fontFamily: 'Montserrat-Regular',
  },
  typeButtonText: {
    color: 'black',
    fontSize: 13,
    fontWeight: '100',
    fontFamily: 'Montserrat-Regular',
  },
  typeButtonActive: {
    borderColor: '#FC9176',
  },
  some: {
    color: 'black',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'Montserrat-SemiBold',
  },
  arrowIcon: {
    position: 'absolute',
    left: 10,
    top: 20,
    zIndex: 1,
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    color: 'white',
    borderRadius: 6,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 18,
    fontFamily: 'Montserrat-Regular',
  },
  camera: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  url: {
    width: 50,
    height: 50,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: 'orange',
    borderRadius: 5,
  },
  upatedImage: {
    fontSize: 13,
    marginLeft: 10,
    color: '#FC9176',
    fontFamily: 'Montserrat-Bold',
  },
  noImage: {
    fontSize: 13,
    marginLeft: 10,
    color: '#FC9176',
    fontFamily: 'Montserrat-Regular',
  },
  dropdownButton: {
    height: 40,
    borderColor: '#8c8d8f',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  dropdown: {
    borderColor: '#8c8d8f',
    borderWidth: 1,
    borderRadius: 5,
    maxHeight: 250,
    backgroundColor: '#fff',
    position: 'absolute',
    width: '100%',
    zIndex: 10,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
});

export default RegisterScreen;
