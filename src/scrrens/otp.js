import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import Loader from '../helper/Loader';
import API_BASE_URL from '../comman/baseurl';
import AsyncStorage from '@react-native-async-storage/async-storage';


const Otp = ({navigation, route}) => {
  const {email, role} = route.params;

  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!otp) {
      showFailedAlert('Please enter the OTP');
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const payload = {
        otp: otp,
        email: email,
        role: role,
      };
      const url = `${API_BASE_URL}check-otp`;
      const response = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
        },
      });

      if (response.data.status === 200) {
           await AsyncStorage.setItem('userData', JSON.stringify(response.data));
        showSuccessAlert(response.data.message);
        if (role === 'user') {
          navigation.navigate('bottom');
        } else if (role === 'Professional') {
          navigation.navigate('bottom1');
        }
        setOtp('');
      } else {
        showFailedAlert(response.data.message);
        setOtp('');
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
      <Text style={styles.otp}>Fill the OTP</Text>

      <View style={styles.inputs}>
        <TextInput
          style={styles.input}
          placeholder="OTP"
          placeholderTextColor="grey"
          cursorColor="black"
          textAlign="center"
          allowFontScaling={false}
          onChangeText={text => setOtp(text)}
          value={otp}
        />
      </View>
      <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.buttonGradient}>
          <Text style={styles.button} allowFontScaling={false}>
            Submit
          </Text>
        </LinearGradient>
      </TouchableOpacity>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default Otp;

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
  },
  flagImage: {
    width: 32,
    height: 20,
  },
  logoImage: {
    width: 140,
    height: 20,
  },
  otp: {
    textAlign: 'center',
    fontSize: 20,
    color: '#FC9176',
    fontFamily: 'Montserrat-Bold',
    marginTop: 100,
  },
  inputs: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    height: 50,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 25,
    color: 'grey',
    width: '60%',
    paddingHorizontal: 15,
    borderRadius: 5,
    fontSize: 16,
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
    borderRadius: 6,
    fontSize: 15,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
  },
});
