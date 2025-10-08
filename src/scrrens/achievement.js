import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import HeaderBack from '../comman/HeaderBack';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import querystring from 'querystring';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';

const Achievement = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      showFailedAlert('Please fill in all fields');
      return;
    }
    try {
      const payload = {
        title,
        description,
      };
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData)?.data.api_token;

      if (!parsedUserData) {
        showFailedAlert('User token not found');
        return;
      }

      const url = `${API_BASE_URL}addAchivement`;
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        showSuccessAlert(response.data.message);
        navigation.navigate('profile1');
      } else if (response.data.status === 422) {
        showFailedAlert(response.data.message || 'Validation error');
      } else {
        showFailedAlert('Unexpected status code: ' + response.data.status);
      }
    } catch (error) {
      if (error.response) {
        const errorMessage =
          error.response.data.message?.email || 'An error occurred';
        showFailedAlert(errorMessage);
      } else if (error.request) {
        showFailedAlert('No response from the server');
      } else {
        showFailedAlert('Error: ' + error.message);
      }
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <View>
        <Text style={styles.title}>Title</Text>
        <TextInput
          style={styles.input}
          placeholderTextColor="black"
          value={title}
          onChangeText={text => setTitle(text)}
          allowFontScaling={false}
        />
        <Text style={styles.type}>Type some words about your achievements</Text>
        <TextInput
          style={styles.inputs}
          placeholderTextColor="black"
          value={description}
          onChangeText={text => setDescription(text)}
          allowFontScaling={false}
        />
      </View>
      <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.buttonGradient}>
          <Text style={styles.button} allowFontScaling={false}>
            Create
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default Achievement;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    marginLeft: 15,
    marginTop: 15,
    fontSize: 14,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cccbca',
    marginLeft: 15,
    marginRight: 15,
    height: 35,
    paddingLeft: 10,
    color: 'black',
  },
  type: {
    marginLeft: 15,
    marginTop: 10,
    marginBottom: 5,
    fontSize: 14,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
  },
  inputs: {
    borderWidth: 1,
    borderColor: '#cccbca',
    marginLeft: 15,
    marginRight: 15,
    height: 100,
    paddingLeft: 10,
    color: 'black',
  },
  button: {
    color: 'white',
    fontFamily: 'Montserrat-Regular',
    height: 40,
    paddingLeft: 15,
    paddingTop: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    width: 70,
    marginTop: 10,
    marginLeft: 15,
    borderRadius: 5,
  },
  buttonGradient: {
    borderRadius: 5,
  },
});
