import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Pressable,
  Modal,
  Image,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {useStripe} from '@stripe/stripe-react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import HeaderBack from '../comman/HeaderBack';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import bottam1 from '../comman/bottom1';
import API_BASE_URL from '../comman/baseurl';
import {useLanguage} from '../contexts/LanguageContext';

const Payment1 = () => {
  const {initPaymentSheet, presentPaymentSheet} = useStripe();
  const navigation = useNavigation();

  const type = [
    {id: 1, name: '$100/M', role_id: 1},
    {id: 2, name: '$180/2M', role_id: 2},
    {id: 3, name: '$270/3M', role_id: 3},
  ];
  const {t} = useLanguage();
  const [userType, setUserType] = useState(type[0]);
  const [serviceFees, setServiceFees] = useState(3.5);
  const [taxes, setTaxes] = useState(0);
  const [mainTotal, setMainTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentIntentClientSecret, setPaymentIntentClientSecret] =
    useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [payment, setPayment] = useState(false);

  const setTaxesAndFees = amount => {
    const fees = 3.5;
    const tax = amount * 0.06;
    setServiceFees(parseFloat(fees).toFixed(2));
    setTaxes(parseFloat(tax).toFixed(2));
    setMainTotal(
      (parseFloat(amount) + parseFloat(fees) + parseFloat(tax)).toFixed(2),
    );
  };

  useEffect(() => {
    setTaxesAndFees(parseFloat(userType.name.replace('$', '').split('/')[0]));
  }, [userType]);

  const paymentIntent = async () => {
    setLoading(true);
    setError(null);

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData);
      const apiToken = parsedUserData?.data?.api_token;
      const userId = parsedUserData?.data?.user_id;
      const data = {
        user_id: userId,
        amount: mainTotal,
      };
      const url = `${API_BASE_URL}stripe-payment-intent`;
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${apiToken}`,
        },
      });
      

      if (response.status === 200) {
        const clientSecret = response?.data?.data?.paymentIntent;
        const amount = data.amount;
        const user_id = data.user_id;

        setPaymentIntentClientSecret(clientSecret);

        await handlePayment(clientSecret, amount, user_id);
      } else {
        setError('Failed to create payment intent. Please try again.');
      }
    } catch (error) {
      setError('Error processing the payment.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (clientSecret, amount, user_id) => {
    if (!clientSecret) {
      Alert.alert('Error', 'Payment Intent Client Secret is missing.');
      return;
    }

    setLoading(true);
    try {
      const detail = amount;
      const id = user_id;
      const {error} = await initPaymentSheet({
        merchantDisplayName: 'Your App Name',
        paymentIntentClientSecret: clientSecret,
        defaultBillingDetails: {
          name: 'John Doe',
        },
      });

      if (error) {
        setLoading(false);
        return;
      }

      const {error: paymentSheetError} = await presentPaymentSheet();
      if (paymentSheetError) {
        Alert.alert('Payment Error', paymentSheetError.message);
      } else {
        await subcribePlan(detail, id, clientSecret);
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const subcribePlan = async (detail, id, clientSecret) => {
    setLoading(true);
    setError(null);

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const token = clientSecret;
      const result = token.substring(0, token.indexOf('_secret_'));
      const paymentIntentId = result;
      const data = {
        payment_intent: paymentIntentId,
        amount: detail,
        package_id: 1,
      };

      const url = `${API_BASE_URL}subscribePackage`;
      const response = await axios.post(
        url,
        data,

        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${parsedUserData}`,
          },
        },
      );

      if (response.status === 200) {
        setModalVisible(true);
        setPayment(false);
      }
    } catch (error) {
      setError('Error oytd.');
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />

      <Text style={styles.pay}>{t('Pay Now')}</Text>

      <View>
        <FlatList
          data={type}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={[styles.typeList]}
          horizontal
          renderItem={({item}) => (
            <Pressable
              style={[
                styles.typeButton,
                userType.id === item.id && styles.typeButtonActive,
              ]}
              onPress={() => {
                setUserType(item);
                setTaxesAndFees(
                  parseFloat(item.name.replace('$', '').split('/')[0]),
                );
              }}>
              <Icon
                name={
                  userType.id === item.id
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={userType.id === item.id ? '#FC9176' : '#80807d'}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  userType.id === item.id && styles.typeButtonTextActive,
                ]}
                allowFontScaling={false}>
                {item.name}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <View style={styles.detailsContainer}>
        <View style={styles.detailsRow}>
          <View style={styles.detailsItemss}>
            <Text style={styles.plan}>{t('Service Fees')}</Text>
            <View style={styles.services}>
              <Text style={styles.cost}>${serviceFees}</Text>
            </View>
          </View>
          <View style={styles.detailsItem}>
            <Text style={styles.downloads}>{t('Tax')}</Text>
            <View style={styles.tax}>
              <Text style={styles.cost}>${taxes}</Text>
            </View>
          </View>
          <View style={styles.detailsItem}>
            <Text style={styles.amounts}>{t('Total Amount')}</Text>
            <View style={styles.total}>
              <Text style={styles.cost}>${mainTotal}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.buttonGradient}>
          <TouchableOpacity onPress={paymentIntent} disabled={loading}>
            <Text style={styles.button} allowFontScaling={false}>
              {loading
                ? 'Processing...'
                : `${t('Proceed To Payment')} $${mainTotal}`}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Image
              source={require('../assests/images/phone.gif')}
              style={styles.successImage}
              resizeMode="contain"
            />
            <Text style={styles.modalText}>Payment Successful!</Text>
            <TouchableOpacity
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('Home');
              }}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Payment1;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  pay: {
    marginTop: 5,
    marginLeft: 15,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
    fontSize: 16,
  },

  amount: {
    color: '#FC9176',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 15,
  },
  amounts: {
    color: '#80807d',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
  },
  detailsItemss: {flex: 1.3},
  plan: {
    color: '#80807d',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
  },
  downloads: {
    color: '#80807d',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
  },
  services: {
    borderWidth: 1,
    borderColor: '#80807d',
    height: 40,
    marginTop: 5,
  },
  cost: {
    padding: 10,
    color: 'black',
  },

  tax: {
    borderWidth: 1,
    borderColor: '#80807d',
    height: 40,
    marginTop: 5,
  },
  total: {
    borderWidth: 1,
    borderColor: '#80807d',
    height: 40,
    marginTop: 5,
  },
  detail: {
    fontSize: 14,
    fontFamily: 'Montserrat-Bold',
    color: 'black',
  },
  name: {
    marginLeft: 15,
    color: 'grey',
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: 'grey',
    marginLeft: 15,
    marginRight: 15,
    height: 40,
    paddingLeft: 10,
  },
  detailsContainer: {
    paddingLeft: 15,
    paddingRight: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailsItem: {
    
  },
  expiryContainer: {
    paddingLeft: 15,
    paddingRight: 15,
    paddingTop: 25,
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginTop: 50,
  },
  buttonGradient: {
    borderRadius: 6,
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    color: 'white',
    fontSize: 13,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Montserrat-Regular',
  },
  typeList: {},
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginHorizontal: 5,

    borderRadius: 5,
    height: 70,
  },
  typeButtonActive: {
    borderColor: '#FC9176',
  },
  typeButtonText: {
    marginLeft: 10,
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#333',
  },
  typeButtonTextActive: {
    color: 'black',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',

    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: 'center',
    height: '100%',
  },
  successImage: {
    marginTop: 70,
    width: '80%',
    height: 200,
  },
  modalText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: -50,
    color: 'black',
  },
  closeButton: {
    color: '#007BFF',
    marginTop: 330,
    backgroundColor: '#588a7f',
    width: 120,
    textAlign: 'center',
    height: 40,
    paddingTop: 10,
    color: 'white',
    borderRadius: 5,
  },
});
