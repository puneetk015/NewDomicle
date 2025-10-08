import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import HeaderBack from '../comman/HeaderBack';
import querystring from 'querystring';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import API_BASE_URL from '../comman/baseurl';
import {useLanguage} from '../contexts/LanguageContext';

const walt = () => {
  const {t} = useLanguage();
  const navigation = useNavigation();
  const [acc_holder_name, setAcc_holder_name] = useState('');
  const [bank_name, setBank_name] = useState('');
  const [account_no, setAccount_no] = useState('');
  const [routing_number, setRouting_number] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateName = name => name.trim().length > 0;
  const validateBank = bank_name => bank_name.trim().length > 0;
  const validateAccount = account => account.trim().length > 0;
  const validateRouting = routing => routing.trim().length > 0;

  const fetchProfileData = async () => {
    setLoading(true);
    setFormErrors({});
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = 'https://domicileready.com/api/get-bank-information';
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
      setAcc_holder_name(userInfo?.acc_holder_name || '');
      setBank_name(userInfo?.bank_name || '');
      setAccount_no(userInfo?.account_no || '');
      setRouting_number(userInfo?.routing_number || '');
    } catch (error) {
      showFailedAlert('Failed to load bank details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleSubmit = async () => {
    if (!acc_holder_name || !bank_name || !account_no || !routing_number) {
      setFormErrors({
        name: !acc_holder_name ? 'Name is required' : '',
        bank: !bank_name ? 'Bank name is required' : '',
        account: !account_no ? 'Account number is required' : '',
        routing: !routing_number ? 'Routing number is required' : '',
      });
      showFailedAlert('Please fill all the fields.');
      return;
    }
    setLoading(true);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const payload = {acc_holder_name, bank_name, account_no, routing_number};

      const url = `${API_BASE_URL}store-bank-information`;

      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        navigation.navigate('menu1');
        showSuccessAlert('Bank Detail added successfully');
      } else {
        showFailedAlert(response.data.message || 'An error occurred');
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
      <HeaderBack onPress={() => navigation.goBack()} />
      {loading && <Loader />}
      <Text style={styles.bank}>{t('Bank Detail')}</Text>
      <View>
        <Text style={styles.name}>{t('Name')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('Name')}
          placeholderTextColor="black"
          value={acc_holder_name}
          onChangeText={text => {
            setAcc_holder_name(text);
            setFormErrors(prev => ({...prev, name: ''})); // Clear error
          }}
        />
        {formErrors.name ? (
          <Text style={styles.error}>{formErrors.name}</Text>
        ) : null}

        <Text style={styles.name}>{t('Bank name')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('Bank name')}
          placeholderTextColor="black"
          value={bank_name}
          onChangeText={text => {
            setBank_name(text);
            setFormErrors(prev => ({...prev, bank: ''})); // Clear error
          }}
        />
        {formErrors.bank && <Text style={styles.error}>{formErrors.bank}</Text>}

        <Text style={styles.name}>{t('Account number')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('Account number')}
          placeholderTextColor="black"
          value={account_no}
          onChangeText={text => {
            setAccount_no(text);
            setFormErrors(prev => ({...prev, account: ''})); // Clear error
          }}
        />
        {formErrors.account && (
          <Text style={styles.error}>{formErrors.account}</Text>
        )}

        <Text style={styles.name}>{t('Routing number')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('Routing number')}
          placeholderTextColor="black"
          value={routing_number}
          onChangeText={text => {
            setRouting_number(text);
            setFormErrors(prev => ({...prev, routing: ''})); // Clear error
          }}
        />
        {formErrors.routing && (
          <Text style={styles.error}>{formErrors.routing}</Text>
        )}

        <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <Text style={styles.button} allowFontScaling={false}>
              {t('Update')}
            </Text>
          </LinearGradient>
          <Loader modalVisible={loading} setModalVisible={setLoading} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default walt;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  bank: {
    margin: 10,
    fontSize: 17,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
  },
  name: {
    marginLeft: 15,
    marginTop: 15,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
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
  button: {
    color: 'white',
    fontFamily: 'Montserrat-Regular',
    height: 40,
    paddingLeft: 20,
    paddingTop: 10,
    borderRadius: 5,
  },
  buttonContainer: {
    width: 100,
    marginTop: 30,
    marginLeft: 15,
    borderRadius: 5,
  },
  error: {
    color: 'red',
    marginLeft: 15,
    marginTop: 5,
    fontSize: 10,
    textAlign: 'center',
  },
});
