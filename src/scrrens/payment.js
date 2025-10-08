import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useStripe} from '@stripe/stripe-react-native';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import RenderHTML from 'react-native-render-html';

const ActiveAccountScreen = ({route}) => {
  const navigation = useNavigation();
  const {initPaymentSheet, presentPaymentSheet} = useStripe();
  const {paymentdata, planAmount, planid, paymentDetails, planFeatures, planbrief} = route.params || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [serviceFees, setServiceFees] = useState(0.0);
  const [taxes, setTaxes] = useState(0.0);
  const [mainTotal, setMainTotal] = useState(0.0);
  const [modalVisible, setModalVisible] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);

  useEffect(() => {
    if (planAmount) {
      setTaxesAndFees(planAmount);
    }
  }, [planAmount]);

  const update_Profile = async (paymentdata, amount, planid) => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const token = paymentdata;
      const result = token.substring(0, token.indexOf('_secret_'));
      const paymentIntentId = result;

      const data = {
        payment_intent: paymentIntentId,
        amount: amount,
        package_id: planid,
      };

      const url = `${API_BASE_URL}subscribePackage`;
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.status === 200) {
        // success
      } else {
        setError('Failed to update profile. Please try again.');
      }
    } catch (error) {
      setError('Error updating profile.');
    } finally {
      setLoading(false);
    }
  };

  const setTaxesAndFees = amount => {
    const fees = 3.5;
    const tax = amount * 0.06;
    setServiceFees(parseFloat(fees).toFixed(2));
    setTaxes(parseFloat(tax).toFixed(2));
    setMainTotal(parseFloat(amount) + parseFloat(fees) + parseFloat(tax));
  };

  const cleanHtmlContent = html => {
    return html.replace(/[\r\n\t]+/g, '');
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const {error} = await initPaymentSheet({
        merchantDisplayName: 'Your App Name',
        paymentIntentClientSecret: paymentdata,
        defaultBillingDetails: {
          name: 'John Doe',
        },
      });

      if (error) {
        Alert.alert('Error', error.message);
        setLoading(false);
        return;
      }

      const {error: paymentSheetError} = await presentPaymentSheet();

      if (paymentSheetError) {
        Alert.alert('Payment Error', paymentSheetError.message);
      } else {
        setModalVisible(true);
        await update_Profile(paymentdata, paymentDetails.amount, planid);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <Text style={styles.pay}>Pay Now</Text>
      <Text style={styles.amount}>Plan Amount: ${planAmount} USD</Text>

      <View style={styles.detailsContainer}>
        <View style={styles.detailsRow}>
          <View style={styles.detailsItem}>
            <Text style={styles.plan}>Service Fees</Text>
            <Text style={styles.cost}>${serviceFees}</Text>
          </View>
          <View style={styles.detailsItem}>
            <Text style={styles.plan}>Tax</Text>
            <Text style={styles.cost}>${taxes}</Text>
          </View>
          <View style={styles.detailsItem}>
            <Text style={styles.amounts}>Total Amount</Text>
            <Text style={styles.cost}>${mainTotal.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={{borderWidth: 1, borderColor: 'black', margin: 20, borderRadius: 10}}>
        <Text style={styles.extra} allowFontScaling={false}>
          {planbrief}
        </Text>
        <RenderHTML
          source={{html: cleanHtmlContent(planFeatures)}}
          baseStyle={{
            color: '#595755',
            width: '95%',
            fontSize: 14,
            lineHeight: 20,
          }}
        />

        {/* I Agree Button */}
        <View style={styles.buttonContainer}>
          <LinearGradient
            colors={['grey', 'black']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <TouchableOpacity onPress={() => setIsAgreed(true)} disabled={isAgreed}>
              <Text style={[styles.button, {opacity: isAgreed ? 0.5 : 1}]}>
                I Agree
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Proceed to Payment Button */}
        <View style={styles.buttonContainer}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <TouchableOpacity onPress={handlePayment} disabled={!isAgreed || loading}>
              <Text style={[styles.button, {opacity: !isAgreed || loading ? 0.5 : 1}]}>
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  `Proceed To Payment (${mainTotal.toFixed(2)})`
                )}
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </View>

      {/* Payment Success Modal */}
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
            <Text style={styles.modalText}>Payment Successfully!</Text>
            <TouchableOpacity
              onPress={() => {
                setModalVisible(false);
                navigation.navigate('Name');
              }}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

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
    width:130
  },
  plan: {
    color: '#80807d',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
  },
  detailsContainer: {
    margin: 15,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsItem: {
    flex: 1,
    marginHorizontal: 5,
  },
  cost: {
    fontSize: 16,
    fontFamily: 'Montserrat-SemiBold',
    color: '#80807d',
    padding: 5,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 15,
  },
  buttonContainer: {
    margin: 10,
    marginHorizontal: 15,
  },
  buttonGradient: {
    borderRadius: 5,
    overflow: 'hidden',
  },
  button: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Montserrat-SemiBold',
    textAlign: 'center',
    paddingVertical: 15,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    margin: 0,
    width: '100%',
    height: '100%',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 0,
    alignItems: 'center',
    padding: 20,
    width: '100%',
    height: '100%',
  },
  successImage: {
    width: 250,
    height: 250,
    marginTop: 60,
  },
  modalText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'black',
  },
  closeButton: {
    color: '#007BFF',
    marginTop: 200,
    backgroundColor: '#588a7f',
    width: 100,
    textAlign: 'center',
    height: 40,
    padding: 10,
    color: 'white',
    borderRadius: 5,
  },
  extra: {
    width: '100%',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    marginBottom: '10%',
    marginTop: 30,
    letterSpacing: -0.9,
    color: 'black',
    paddingLeft: 5,
    paddingRight: 5,
  },
});

export default ActiveAccountScreen;
