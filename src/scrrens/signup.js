import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import React, {useState} from 'react';
import Icon from 'react-native-vector-icons/dist/Fontisto';
import Icon1 from 'react-native-vector-icons/dist/Ionicons';
import Icon2 from 'react-native-vector-icons/dist/MaterialIcons';
import Icon3 from 'react-native-vector-icons/Fontisto';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import querystring from 'querystring';
import axios from 'axios';
import {showSuccessAlert} from '../helper/tostify';
import {showFailedAlert} from '../helper/tostify';
import Loader from '../helper/Loader';
import Header from '../comman/Header';
import messaging from '@react-native-firebase/messaging';
import API_BASE_URL from '../comman/baseurl';
import {useLanguage} from '../contexts/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
const validateEmail = email => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};
const validatePassword = password => {
  return password.length >= 6;
};
const validateCaptcha = (userCaptcha, captcha) => {
  return userCaptcha === captcha;
};

const generateRandomCaptcha = (length = 6) => {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let captcha = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    captcha += characters[randomIndex];
  }
  return captcha;
};

const Signup = () => {
  const navigation = useNavigation();
  const {t} = useLanguage();
  const type = [
    {id: 1, name: t('Expert'), role: 'Professional'},
    {id: 2, name: t('User'), role: 'user'},
  ];

  const chose = [
    {
      id: 1,
      message: "I'd like to receive special email offers and discounts",
    },
    {
      id: 2,
      message: 'I agree to the terms of the Membership Agreement',
    },
  ];

  const [userType, setUserType] = useState(type);

  const [selectedChose, setSelectedChose] = useState([]);
  const [captcha, setCaptcha] = useState(generateRandomCaptcha());
  const [userCaptcha, setUserCaptcha] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);

  const handleChosePress = message => {
    setSelectedChose(prevState =>
      prevState.includes(message)
        ? prevState.filter(item => item !== message)
        : [...prevState, message],
    );
  };

  const handleGenerateNewCaptcha = () => {
    setCaptcha(generateRandomCaptcha());
    setUserCaptcha('');
    setIsCaptchaValid(null);
  };
  const handleCheckboxChange = () => {
    setIsCheckboxChecked(!isCheckboxChecked);
  };

  const handleSubmit = async () => {
    // Reset previous errors
    setErrors({});
    setFormErrors({});
  
    const errors = {};
  
    // Validate email
    if (!validateEmail(email)) {
      errors.email = 'Invalid email format';
    }
  
    // Validate password
    if (!validatePassword(password)) {
      errors.password = 'Password must be at least 6 characters long';
    }
  
    // Validate checkbox
    if (!isCheckboxChecked) {
      errors.terms = 'You must agree to the terms';
    }
  
    // Validate selected choices
    if (selectedChose.length < 2) {
      errors.preferences = 'Please select at least two preferences';
    }
  
    // If there are validation errors, return early
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
  
    setLoading(true);
  
    try {
       const token = await messaging().getToken(); // Uncomment if needed
  
      const payload = {
        email,
        password,
        role: userType.role,
         player_id: token, // Include if you're using push notifications
      };
  
      const url = `${API_BASE_URL}create-user`;
  
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
        },
      });
  
      const { status, message } = response.data;
  
      if (status === 200) {
        showSuccessAlert(message);
        // await AsyncStorage.setItem('userData', JSON.stringify(response.data));
        navigation.navigate('otp', {
          email: email,
          role: userType.role,
        });
      } else if (status === 422) {
        // Handle specific validation error returned by server
        showFailedAlert('Validation failed. Please check your inputs.');
      } else {
        // Handle any other unexpected status codes
        showFailedAlert(message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      // Handle server error responses
      if (error.response) {
        console.error('Server error:', error.response.data);
        showFailedAlert(error.message?.email || 'Server error occurred.');
      }
      // Handle no response from server
      else if (error.request) {
        console.error('No response from server:', error.request);
        showFailedAlert('No response from the server. Please check your connection.');
      }
      // Handle unexpected error
      else {
        console.error('Error:', error.message);
        showFailedAlert('Unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Header />
        <Text style={styles.title} allowFontScaling={false}>
          {t('Sign Up')}
        </Text>
        <Text style={styles.subtitle} allowFontScaling={false}>
          {t('Fill Up the below fields to create an Account')}
        </Text>

        <FlatList
          data={type}
          contentContainerStyle={styles.typeList}
          horizontal
          renderItem={({item}) => (
            <Pressable
              style={[
                styles.typeButton,
                userType.name === item.name && styles.typeButtonActive,
              ]}
              onPress={() => setUserType(item)}>
              <Icon
                name={
                  userType.name === item.name
                    ? 'radio-btn-active'
                    : 'radio-btn-passive'
                }
                size={20}
                color="#FC9176"
              />
              <Text style={styles.typeButtonText} allowFontScaling={false}>
                {item.name}
              </Text>
            </Pressable>
          )}
        />

        <View style={styles.inputs}>
          <TextInput
            style={styles.input}
            placeholder={t('Email')}
            placeholderTextColor="grey"
            cursorColor="black"
            value={email}
            onChangeText={text => setEmail(text)}
            allowFontScaling={false}
          />
        </View>
        {formErrors.email && (
          <Text style={styles.errorText}>{formErrors.email}</Text>
        )}

        <View style={styles.inputs}>
          <TextInput
            style={styles.inpu}
            placeholder={t('Password')}
            placeholderTextColor="grey"
            cursorColor="black"
            secureTextEntry={!isPasswordVisible}
            value={password}
            onChangeText={text => setPassword(text)}
            allowFontScaling={false}
          />
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.eyeIconContainer}>
            <Icon1
              name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#FC9176"
            />
          </TouchableOpacity>
        </View>
        {formErrors.password && (
          <Text style={styles.errorText}>{formErrors.password}</Text>
        )}

        {formErrors.captcha && (
          <Text style={styles.errorText}>{formErrors.captcha}</Text>
        )}
        <View style={styles.checkboxContainer}>
          <TouchableOpacity onPress={handleCheckboxChange}>
            <Icon3
              name={isCheckboxChecked ? 'checkbox-active' : 'checkbox-passive'}
              size={22}
              color={isCheckboxChecked ? '#FC9176' : 'grey'}
            />
          </TouchableOpacity>

          <Text style={styles.checkboxLabel}>{t("I'm not a robot")}</Text>
          <Image
            source={require('../assests/images/capture2.png')}
            style={styles.image3}
          />
        </View>
        {formErrors.checkboxed && (
          <Text style={styles.errorText}>{formErrors.checkboxed}</Text>
        )}

        <FlatList
          data={chose}
          contentContainerStyle={styles.choseList}
          renderItem={({item}) => (
            <Pressable
              style={styles.choseItem}
              onPress={() => handleChosePress(item.message)}>
              <Icon2
                name={
                  selectedChose.includes(item.message)
                    ? 'check-box'
                    : 'check-box-outline-blank'
                }
                size={20}
                color="#FC9176"
              />
              <Text style={styles.choseText} allowFontScaling={false}>
                {item.message}
              </Text>
            </Pressable>
          )}
        />
        {formErrors.checkbox && (
          <Text style={styles.errorText}>{formErrors.checkbox}</Text>
        )}

        <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <Text style={styles.button} allowFontScaling={false}>
              {t('Submit')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.login} allowFontScaling={false}>
          {t('Already have an account?')}
          <Text
            style={styles.signInText}
            onPress={() => navigation.navigate('signin')}>
            {t('Sign In')}
          </Text>
        </Text>
      </ScrollView>
      {/* <View style={styles.mail}>
        <Icon1 name="mail-outline" size={25} color="white" />
      </View> */}
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </KeyboardAvoidingView>
  );
};
export default Signup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  scrollViewContent: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  first: {
    color: '#dea271',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'Montserrat',
  },
  flagImage: {
    width: 35,
    height: 20,
  },
  captchaContainer: {
    alignItems: 'center',
    marginVertical: 15,
    flexDirection: 'row',

    paddingHorizontal: 20,
    marginLeft: 20,
    width: '99%',
  },
  logoImage: {
    width: 140,
    height: 20,
  },
  title: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 20,

    color: '#FC9176',
    fontFamily: 'Montserrat-Bold',
  },
  subtitle: {
    textAlign: 'center',
    color: 'black',
    marginTop: 5,

    fontSize: 14,
    marginRight: 20,
    marginLeft: 20,
    fontFamily: 'Montserrat-Regular',
  },
  typeList: {
    gap: 10,
    justifyContent: 'center',
    // borderWidth: 1,
    width: '100%',
    marginVertical: 10,
    fontFamily: 'Montserrat-Medium',
  },
  typeButton: {
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderColor: 'grey',
    fontFamily: 'Montserrat-Medium',
  },
  // typeButtonActive: {
  //   backgroundColor: '#f5e5da',
  // },
  typeButtonText: {
    color: 'black',

    fontSize: 14,
    fontWeight: '100',
    fontFamily: 'Montserrat-Medium',
  },
  inputs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat-Medium',
  },
  input: {
    height: 50,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 0,
    color: 'grey',
    width: '80%',
    paddingHorizontal: 15,
    borderRadius: 5,
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  inpu: {
    height: 50,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 15,
    color: 'black',
    width: '80%',
    paddingHorizontal: 15,
    borderRadius: 5,
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },

  eyeIconContainer: {
    position: 'absolute',
    right: 35,
    top: '50%',
    transform: [{translateY: -10}],
    padding: 10,
  },

  choseList: {
    justifyContent: 'center',
    width: '92%',
    marginVertical: 8,
    marginHorizontal: 10,
    marginLeft: 20,
    marginRight: 20,
    fontFamily: 'Montserrat',
  },
  choseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 20,
    marginRight: 20,
    fontFamily: 'Montserrat',
  },
  choseText: {
    color: 'black',
    fontSize: 14,
    marginLeft: 8,
    fontFamily: 'Montserrat-Regular',
  },

  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
    borderRadius: 6,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    color: 'white',
    borderRadius: 5,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
  login: {
    textAlign: 'center',
    color: 'black',
    marginTop: 20,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  signInText: {
    color: '#57C724',
    marginLeft: 10,
    fontWeight: '400',
    fontFamily: 'Montserrat-Medium',
  },
  buttonGradient: {
    flex: 1,
    borderRadius: 6,
  },
  mail: {
    position: 'absolute',
    right: 15,
    bottom: 70,
    backgroundColor: '#fd8b75',
    borderRadius: 100,
    width: 58,
    height: 58,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    backgroundColor: '#f5e5da',
    borderWidth: 0.2, // Fixed border width
    borderColor: 'grey',
    width: 50, // Fixed width
    height: 40, // Fixed height
    borderRadius: 150,
    paddingLeft: 12, // Fixed padding
    paddingTop: 7, // Fixed padding
    shadowColor: 'grey',
    shadowOffset: {width: 0, height: 2}, // Fixed shadow offset
    shadowOpacity: 0.3,
    shadowRadius: 4, // Fixed shadow radius
    elevation: 2, // Fixed elevation
  },
  captchaText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    // marginBottom: 10,
    marginLeft: 10,
  },
  cap: {
    fontFamily: 'Montserrat-Light',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    marginTop: 5,
    fontSize: 10,
    flexDirection: 'row',
    textAlign: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    width: '80%',
    alignSelf: 'center',
  },
  checkboxLabel: {
    marginLeft: 10,
    fontSize: 16,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  image3: {
    height: 35,
    width: 35,
    marginLeft: 15,
  },
});
