import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import axios from 'axios';
import {useNavigation} from '@react-navigation/native';
import API_BASE_URL from '../comman/baseurl';
import Header from '../comman/Header';

const ForgetPassword = props => {
  const navigation = useNavigation();

  const getotp = props.route.params.otp;
  const gettoken = props.route.params.token;

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmpassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible(!isConfirmPasswordVisible);
  };

  const handleSubmit = async () => {
    const newErrors = {};

    if (!otp.trim()) newErrors.otp = 'OTP is required';
    if (!password.trim()) newErrors.password = 'Password is required';
    if (!confirmpassword.trim())
      newErrors.confirmPassword = 'Confirm Password is required';
    if (password !== confirmpassword)
      newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const payload = {otp: parseFloat(otp), password, token: gettoken};
      const url = `${API_BASE_URL}forgot-password-otp-verify`;

      const response = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      });

      if (response.data.status === 200) {
        showSuccessAlert(response.data.message);
        navigation.navigate('signin');
      } else {
        showFailedAlert(response.data.message);
      }
    } catch (error) {
      console.error('API Error:', error);
      showFailedAlert('An error occurred. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <Text style={styles.otp}>OTP</Text>
      <Text style={styles.text}>
        Fill up the fields below to create a new password
      </Text>

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.input}
          placeholder="OTP"
          placeholderTextColor="grey"
          cursorColor="black"
          value={otp}
          onChangeText={setOtp}
        />
      </View>
      {errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.input}
          placeholder="New Password"
          placeholderTextColor="grey"
          secureTextEntry={!isPasswordVisible}
          cursorColor="black"
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity
          onPress={togglePasswordVisibility}
          style={styles.iconContainer}>
          <Icon
            name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color="#FC9176"
          />
        </TouchableOpacity>
      </View>
      {errors.password && (
        <Text style={styles.errorText}>{errors.password}</Text>
      )}

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          placeholderTextColor="grey"
          secureTextEntry={!isConfirmPasswordVisible}
          cursorColor="black"
          value={confirmpassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity
          onPress={toggleConfirmPasswordVisibility}
          style={styles.iconContainer}>
          <Icon
            name={isConfirmPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color="#FC9176"
          />
        </TouchableOpacity>
      </View>
      {errors.confirmPassword && (
        <Text style={styles.errorText}>{errors.confirmPassword}</Text>
      )}

      <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.buttonGradient}>
          <Text style={styles.button}>Submit</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default ForgetPassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  otp: {
    textAlign: 'center',
    fontSize: 22,
    fontFamily: 'Montserrat-Bold',
    marginTop: 200,
    color: '#FC9176',
  },
  text: {
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    color: 'black',
    marginBottom: 20,
  },
  passwordContainer: {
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
    marginTop: 15,
    color: 'black',
    width: '80%',
    paddingHorizontal: 15,
    borderRadius: 5,
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  iconContainer: {
    position: 'absolute',
    right: 35,
    top: '50%',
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
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 20,
  },
  buttonGradient: {
    borderRadius: 6,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    color: 'white',
    fontSize: 15,
    textAlign: 'center',
    fontFamily: 'Montserrat-Bold',
  },
});
