import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from '../services/Constant';
import {showWarning} from 'react-native-toast-message';

const Post = async (url, data) => {
  const user = await AsyncStorage.getItem('userDetail');
  let userDetail = JSON.parse(user);
  try {
    const response = await axios.post(Constants.baseUrl + url, data, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: '*/*',
        Authorization: `Bearer ${userDetail?.token || ''}`,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      console.log('Error response:', response);
      return response;
    }
  } catch (error) {
    if (error.response) {
      console.log('Server responded with non-2xx status:', error.response.data);
      showWarning(error?.response?.data?.message);
    } else if (error.request) {
      console.log('No response received:', error.request);
    } else {
      console.log('Error during request setup:', error.message);
    }
    console.log('Full error object:', error);
    return error;
  }
};
export {Post};
