import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/dist/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import querystring from 'querystring';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import Header from '../comman/Header';
import {useLanguage} from '../contexts/LanguageContext';
import API_BASE_URL from '../comman/baseurl';

const forget = () => {
  const [email, setEmail] = useState('');
  const {t} = useLanguage();
  const [emailError, setEmailError] = useState('');
  const handleSubmit = async () => {
    if (!email.trim()) {
      setEmailError('Please enter the email');
      return;
    } else {
      setEmailError(''); // Clear error if valid
    }
    try {
      const payload = {email};

      const url = `${API_BASE_URL}forgot-password`;

      // Perform the request
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
        },
      });

      if (response.data.status === 200) {
        showSuccessAlert(response.data.message);
        navigation.navigate('forgetPassword', {
          otp: response.data.data.otp,
          token: response.data.data.token,
        });
        // Navigate on successful OTP
        // Optionally clear OTP field on success
        setEmail('');
      } else {
        console.warn('Unexpected status code:', response.status);
        showFailedAlert(response.data.message);
        // Clear OTP field on failure
        setEmail('');
      }
    } catch (error) {
      if (error.response) {
        console.error('Error response data:', error.response.data);
      } else if (error.request) {
        console.error('Error request:', error.request);
      } else {
        console.error('Error message:', error.message);
      }
      console.error('Error config:', error.config);

      showFailedAlert('In Correct Email. Please try again.');
      // Clear OTP field on error
      setEmail('');
    }
  };
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Header />
      <View>
        <Text style={styles.for} allowFontScaling={false}>
          {t('Forgot Password')}
        </Text>
        <Text style={styles.tex} allowFontScaling={false}>
          {t('Fill up the below field to create new password')}
        </Text>
        <View style={styles.inputs}>
          <TextInput
            style={styles.input}
            placeholder={t('Email')}
            placeholderTextColor="grey"
            cursorColor="black"
            allowFontScaling={false}
            value={email}
            onChangeText={text => {
              setEmail(text);
              setEmailError(''); // Clear error message while typing
            }}
          />
        </View>
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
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
          {t('Remember Password?')}
          <Text
            style={styles.signInText}
            onPress={() => navigation.navigate('signin')}>
            {t(' Sign In')}
          </Text>
        </Text>
      </View>
      {/* <View style={styles.mail}>
        <Icon name="mail-outline" size={25} color="white" />
      </View> */}
    </View>
  );
};

export default forget;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 5,
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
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
  logoImage: {
    width: 140,
    height: 20,
  },
  for: {
    textAlign: 'center',
    marginTop: 250,
    fontSize: 21,
    fontWeight: 'bold',
    color: '#FC9176',
    fontFamily: 'Montserrat',
  },
  tex: {
    textAlign: 'center',
    fontFamily: 'Montserrat',
    color: 'black',
    marginTop: 5,
    fontSize: 16,

    width: '99%',
  },
  inputs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
  },
  input: {
    height: 50,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 25,
    color: 'grey',
    width: '80%',
    paddingHorizontal: 15,
    fontFamily: 'Montserrat',
    borderRadius: 5,
    fontSize: 16,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,

    color: 'white',
    borderRadius: 6,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Montserrat',
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%', // Adjust to fit your design
    marginTop: 20,
  },
  login: {
    textAlign: 'center',
    color: 'black',
    marginTop: 15,

    fontSize: 16,
    fontFamily: 'Montserrat',
  },
  signInText: {
    color: '#57C724',
    marginLeft: 10,
    fontWeight: '400',
    fontFamily: 'Montserrat',
  },
  mail: {
    position: 'absolute',
    right: 15,
    bottom: 80, // Adjusted to be above the keyboard
    backgroundColor: '#fd8b75',
    borderRadius: 100,
    width: 58,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'grey', // Color of the shadow
    shadowOffset: {width: 0, height: 5}, // Offset of the shadow
    shadowOpacity: 0.5, // Opacity of the shadow
    shadowRadius: 10, // Radius of the shadow blur
    elevation: 5, // Elevation for Android shadow
  },
  buttonGradient: {
    borderRadius: 6,
  },
});
