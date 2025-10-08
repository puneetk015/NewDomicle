import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import HeaderBack from '../comman/HeaderBack';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation, useRoute} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import querystring from 'querystring';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';

const EditAchievement = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {achievement, id} = route.params || {};

  const [title, setTitle] = useState(achievement?.title || '');
  const [description, setDescription] = useState(
    achievement?.description || '',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateAchievement = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const data = {
        id: id,
        title: title,
        description: description,
      };

      const url = `${API_BASE_URL}updateAchivement`;
      const response = await axios.post(url, querystring.stringify(data), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        Alert.alert(
          'Success',
          'Your achievement has been updated successfully.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Profile1'),
            },
          ],
          {cancelable: false},
        );
      }
      if (response.data.status === 422) {
      } else {
        console.warn('Unexpected status code:', response?.status);
      }
    } catch (error) {
      console.error('Error updating achievement:', error.response);
      setError('Error updating achievement.');
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <View>
        <Text style={styles.title}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter title"
          placeholderTextColor="black"
          value={title}
          onChangeText={setTitle}
        />
        <Text style={styles.type}>Type some words about your achievements</Text>
        <TextInput
          style={styles.inputs}
          placeholder="Enter description"
          placeholderTextColor="black"
          value={description}
          onChangeText={setDescription}
          allowFontScaling={false}
          multiline
        />
      </View>
      <TouchableOpacity
        style={styles.buttonContainer}
        onPress={updateAchievement}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.buttonGradient}>
          <Text style={styles.button} allowFontScaling={false}>
            Save
          </Text>
        </LinearGradient>
        <Loader modalVisible={loading} setModalVisible={setLoading} />
      </TouchableOpacity>
    </View>
  );
};

export default EditAchievement;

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
    borderRadius: 5,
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
    borderRadius: 5,
    textAlignVertical: 'top',
    color: 'black',
  },
  button: {
    color: 'white',
    fontFamily: 'Montserrat-Regular',
    height: 40,
    paddingLeft: 15,
    fontSize: 18,
    borderRadius: 5,
    textAlign: 'center',
    lineHeight: 40,
  },
  buttonContainer: {
    width: '93%',
    marginTop: 20,
    marginLeft: 15,
    marginRight: 15,
    borderRadius: 5,
  },
  buttonGradient: {
    borderRadius: 5,
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
