import React, {useState} from 'react';
import API_BASE_URL from '../comman/baseurl';

import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon2 from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/Fontisto';
import LinearGradient from 'react-native-linear-gradient';
import querystring from 'querystring';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../comman/Header';
import {useLanguage} from '../contexts/LanguageContext';
import messaging from '@react-native-firebase/messaging';

import {
  showWarning,
  showSuccessAlert,
  showFailedAlert,
} from '../helper/tostify';
import Loader from '../helper/Loader';
import { CLIENT_RENEG_LIMIT } from 'tls';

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

const validateEmail = email => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = password => {
  return password.length >= 6;
};

const Signup = () => {
  const navigation = useNavigation();
  const {t} = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userCaptcha, setUserCaptcha] = useState('');
  const [captcha, setCaptcha] = useState(generateRandomCaptcha());
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false); // Checkbox state

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const handleGenerateNewCaptcha = () => {
    setCaptcha(generateRandomCaptcha());
    setUserCaptcha('');
    setErrors(prev => ({...prev, captcha: null}));
  };
  const handleCheckboxChange = () => {
    setIsCheckboxChecked(!isCheckboxChecked);
  };

  const handleSubmit = async () => {
    setErrors({});
    const newErrors = {};

    if (!validateEmail(email)) {
      newErrors.email = 'Email is required';
    }
    if (!isCheckboxChecked) {
      newErrors.checkbox = 'Invalid site key';
    }
    // if (password.length < 6) {
    //   newErrors.password = 'Minimum 6 characters required';
    // }
    if (!validatePassword(password)) {
      newErrors.password =
        'Password is required & minimum 6 characters required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Object.values(newErrors).forEach(error => showWarning(error));
      return;
    }

    setLoading(true);
    const token = await messaging().getToken();

    try {
      const payload = {
        email,
        password,
        captcha,
         player_id: token,
      };

      const url = `${API_BASE_URL}login`;

      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
        },
      });

      console.log('ijdfd',response,'dfd111')
  
      if (response.data.status === 200) {
        showSuccessAlert(response.data.message);
        await AsyncStorage.setItem('userData', JSON.stringify(response.data));

        if (response.data?.data.role === 'User') {
          navigation.navigate('bottom');
        } else {
          navigation.navigate('bottom1');
        }

        setEmail('');
        setPassword('');
        setUserCaptcha('');
        setCaptcha(generateRandomCaptcha());
        setErrors({});
      } else {
        showFailedAlert(response.data.message);
      }
    } catch (error) {
      if (error.response) {
      } else if (error.request) {
      } else {
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Header />
        <View>
          <Text style={styles.welcomeText} allowFontScaling={false}>
            {t('Welcome')}
          </Text>
          <Text style={styles.descriptionText} allowFontScaling={false}>
            {t('Fill Up the below fields to access your Dashboard')}
          </Text>
        </View>
        <View style={styles.inputs}>
          <TextInput
            style={styles.input}
            placeholder={t('Email')}
            placeholderTextColor="grey"
            cursorColor="black"
            value={email}
            onChangeText={setEmail}
            allowFontScaling={false}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        </View>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.inputss}
            placeholder={t('Password')}
            placeholderTextColor="grey"
            secureTextEntry={!isPasswordVisible}
            cursorColor="black"
            value={password}
            onChangeText={setPassword}
            allowFontScaling={false}
          />
          <TouchableOpacity
            onPress={togglePasswordVisibility}
            style={styles.iconContainer}>
            <Icon2
              name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#FC9176"
              padding={10}
            />
          </TouchableOpacity>
        </View>
        {errors.password && (
          <Text style={styles.errorText}>{errors.password}</Text>
        )}

        {/* <View style={styles.captchaContainer}>
          <TouchableOpacity onPress={handleGenerateNewCaptcha}>
            <Icon name="refresh" size={25} color="black" style={styles.icon} />
          </TouchableOpacity>
          <Text style={styles.captchaText} allowFontScaling={false}>
            <Text style={styles.cap}>{t('Captcha code')}:</Text> {captcha}
          </Text>
        </View> */}

        <View style={styles.checkboxContainer}>
          <TouchableOpacity onPress={handleCheckboxChange}>
            <Icon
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
        {errors.checkbox && (
          <Text style={styles.errorText}>{errors.checkbox}</Text>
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
        <Text
          style={styles.forget}
          onPress={() => navigation.navigate('forget')}
          allowFontScaling={false}>
          {t('Forgot Password?')}
        </Text>
        <Text style={styles.login} allowFontScaling={false}>
          {t("Doesn't have an account?")}
          <Text
            style={styles.signInText}
            onPress={() => navigation.navigate('signup')}>
            {t(' Sign Up')}
          </Text>
        </Text>
      </ScrollView>
      {/* <View style={styles.mail}>
        <Icon name="mail-outline" size={25} color="white" />
      </View> */}
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  flagImage: {
    width: 35,
    height: 20,
  },
  logoImage: {
    width: 140,
    height: 20,
  },
  welcomeText: {
    textAlign: 'center',
    marginTop: 150,
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#FC9176',
    fontFamily: 'Montserrat-Bold',
  },
  descriptionText: {
    textAlign: 'center',
    color: 'black',
    fontWeight: '300',
    marginTop: 5,
    marginLeft: 5,
    marginRight: 5,
    fontSize: 15,
    fontFamily: 'Montserrat-Regular',
  },
  inputs: {
    flexDirection: 'column',
    alignItems: 'center',
    width: '80%',
    alignSelf: 'center',
  },
  input: {
    height: 50,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 15,
    color: 'grey',
    width: '100%',
    paddingHorizontal: 15,
    borderRadius: 5,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  inputss: {
    // height: 50,
    // borderColor: 'white',
    // borderWidth: 1,
    // backgroundColor: 'white',

    // color: 'grey',
    // width: '100%',
    // paddingHorizontal: 15,
    // borderRadius: 5,
    // fontSize: 14,
    // fontFamily: 'Montserrat-Medium',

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
  passwordContainer: {
    // position: 'relative',
    // marginTop: 15,
    // width: '80%',
    // alignSelf: 'center',
    // minHeight: 60, // Ensure consistent height even when error appears
    // justifyContent: 'center',
    // alignItems: 'center',

    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat-Medium',
  },
  iconContainer: {
    // position: 'absolute',
    // right: 10,
    // top: '10%',
    // transform: [{translateY: -10}],
    // padding: 15,

    position: 'absolute',
    right: 35,
    top: '35%',
    transform: [{translateY: -10}],
    padding: 10,
    marginRight: 10,
  },
  errorText: {
    color: 'red',
    fontSize: 10,
    fontFamily: 'Montserrat',
    marginTop: 5,
    textAlign: 'center',
  },
  captchaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    width: '80%',
    alignSelf: 'center',
  },
  captchaText: {
    marginLeft: 10,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
  },
  cap: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    marginTop: 30,
    width: '80%',
    alignSelf: 'center',
  },
  buttonGradient: {
    borderRadius: 5,
    paddingVertical: 15,
    alignItems: 'center',
  },
  button: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Montserrat-Bold',
  },
  forget: {
    textAlign: 'center',
    color: 'black',
    fontSize: 14,
    marginTop: 10,
    fontFamily: 'Montserrat',
  },
  login: {
    textAlign: 'center',
    color: 'black',
    fontSize: 14,
    marginTop: 10,
    fontFamily: 'Montserrat',
  },
  signInText: {
    color: '#FC9176',
    fontWeight: 'bold',
  },
  mail: {
    position: 'absolute',
    bottom: 30,
    right: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    width: '80%',
    alignSelf: 'center',
    // borderWidth: 1,
    // borderColor: 'white',
    // backgroundColor: 'white',
    // height: 50,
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

export default Signup;
