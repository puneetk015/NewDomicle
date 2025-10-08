import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Dimensions,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import {ImageBackground} from 'react-native';
import Icon1 from 'react-native-vector-icons/dist/Feather';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import querystring from 'querystring';
import API_BASE_URL from '../comman/baseurl';

const ChangePassword = () => {
  const navigation = useNavigation();
  const [oldpassword, setOldPassword] = useState('');
  const [newpassword, setNewPassword] = useState('');
  const [confirmpassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');

    if (!oldpassword || !newpassword || !confirmpassword) {
      setError('All fields are required');
      showFailedAlert('All fields are required');
      return;
    }

    if (newpassword !== confirmpassword) {
      setError('Passwords do not match');
      showFailedAlert('New-Password and confirm-Password do not match');
      return;
    }
    if (confirmpassword.length < 6 || newpassword.length < 6) {
      showFailedAlert('Minimum 6 characters are required for both passwords');
      return;
    }

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const payload = {
        old_password: oldpassword,
        password: newpassword,
        // confirm_password: confirmpassword,
      };

      const url = `${API_BASE_URL}change-password`;
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData.data.api_token}`,
        },
      });

      showSuccessAlert('Password changed successfully');
    } catch (error) {
      console.error('Error changing password:', error.response);
      showFailedAlert('Error changing password');
    }
  };

  const screenWidth = Dimensions.get('window').width;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>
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
          <ImageBackground
            source={require('../assests/images/sliderCardBg.png')}
            style={styles.bgImage}>
            {/* Left Arrow Icon */}
            <Icon1
              onPress={() => navigation.navigate('menu')}
              name="arrow-left"
              size={22}
              color="white"
              style={styles.arrowIcon}
            />

            <ScrollView
              contentContainerStyle={styles.scrollViewContainer}
              keyboardShouldPersistTaps="handled">
              <View style={[styles.formContainer, {width: screenWidth * 0.9}]}>
                <Text style={styles.some}>Change Your Password</Text>

                {/* {error ? <Text style={styles.error}>{error}</Text> : null} */}

                <Text style={styles.label}>Old Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Old Password"
                  placeholderTextColor="#8c8d8f"
                  secureTextEntry={true}
                  value={oldpassword}
                  onChangeText={setOldPassword}
                />

                <Text style={styles.label}>New Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="New Password"
                  placeholderTextColor="grey"
                  secureTextEntry={true}
                  value={newpassword}
                  onChangeText={setNewPassword}
                />

                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm Password"
                  placeholderTextColor="grey"
                  secureTextEntry={true}
                  value={confirmpassword}
                  onChangeText={setConfirmPassword}
                />

                <TouchableOpacity
                  style={styles.buttonContainer}
                  onPress={handleSubmit}
                  disabled={loading}>
                  <LinearGradient
                    colors={['#fd8b75', '#e8c574']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={styles.buttonGradient}>
                    <Text style={styles.button}>
                      {loading ? 'Changing...' : 'Change Password'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </ImageBackground>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da', // Ensure background color is set
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  bgImage: {
    flex: 1,
    width: '100%',
  },
  scrollViewContainer: {
    flexGrow: 1,
    alignItems: 'center',
    marginTop: 35,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    marginTop: 20,
  },
  label: {
    marginBottom: 0,
    color: '#8c8d8f',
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
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  buttonGradient: {
    borderRadius: 6,
    marginTop: 15,
    paddingVertical: 10,
  },
  button: {
    color: 'white',
    borderRadius: 6,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
  error: {
    color: 'red',
    marginBottom: 10,
    textAlign: 'center',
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
});

export default ChangePassword;
