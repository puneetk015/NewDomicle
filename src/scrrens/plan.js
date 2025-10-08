import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import RenderHTML from 'react-native-render-html';
import API_BASE_URL from '../comman/baseurl';
import Header from '../comman/Header';

const plan = () => {
  const navigation = useNavigation();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeButton, setActiveButton] = useState('Domicile Bronze');

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const id = JSON.parse(userData).data.user_id;
      const url = `${API_BASE_URL}packageList`;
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
      setPlans(response.data.data);
    } catch (error) {
      setError('Error ddsd.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Loader />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>{error}</Text>
      </View>
    );
  }

  const paymentIntent = async () => {
    setLoading(true);
    setError(null);

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const id = JSON.parse(userData).data.user_id;
      if (activePlan) {
        const fees = 3.5;
        const tax = activePlan.amount * 0.06;
        const totalAmount =
          parseFloat(activePlan.amount) + parseFloat(fees) + parseFloat(tax);

        const data = {
          user_id: id,
          amount: totalAmount.toFixed(2),
        };

        const url = `${API_BASE_URL}stripe-payment-intent`;

        const response = await axios.post(url, data, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${parsedUserData}`,
          },
        });

        if (response.status === 200) {
          navigation.navigate('payment', {
            planAmount: activePlan?.amount,
            paymentdata: response?.data?.data?.paymentIntent,
            planid: activePlan.id,
            paymentDetails: data,
            planFeatures: activePlan.features,
            planbrief:activePlan.brief
          });
        } else {
          setError('Failed to create payment intent. Please try again.');
        }
      }
    } catch (error) {
      console.error('Payment Error:', error);

      setError('Error processing the payment.');
    } finally {
      setLoading(false);
    }
  };

  const getSecondWordFirstLetter = name => {
    const words = name.split(' ');
    return words.length > 1 ? words[1].charAt(0) : '';
  };

  const cleanHtmlContent = html => {
    return html.replace(/[\r\n\t]+/g, '');
  };

  const activePlan = plans.find(plan => plan.name === activeButton);

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <ImageBackground
          source={require('../assests/images/main_div4.png')}
          style={styles.backgroundImage}>
          <View style={styles.contentWrapper}>
            <View style={styles.imageContainer}>
              <View style={styles.buttonWrapper}>
                {plans.map(plan => (
                  <TouchableOpacity
                    key={plan.id}
                    style={[
                      styles.button,
                      activeButton === plan.name && styles.activeButton,
                      plan.name === 'Domicile Silver' && styles.activeButton2,
                      plan.name === 'Domicile Gold' && styles.activeButton3,
                    ]}
                    onPress={() => setActiveButton(plan.name)}>
                    <Text
                      style={[
                        styles.backbut,
                        activeButton === plan.name && styles.activeText,
                      ]}
                      allowFontScaling={false}>
                      {getSecondWordFirstLetter(plan.name)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.contentContainer}>
                <ImageBackground
                  source={require('../assests/images/sliderCardBg.png')}
                  style={styles.bgImage}>
                  {activePlan && (
                    <>
                      <Text
                        style={[styles.extraText, styles.extraTextTop]}
                        allowFontScaling={false}>
                        ${activePlan.amount}/mo
                      </Text>
                      <Text
                        style={[styles.extraTexts, styles.extraTextTop]}
                        allowFontScaling={false}>
                        {activePlan.name}
                      </Text>
                      <Text style={styles.extra} allowFontScaling={false}>
                        {activePlan.brief}
                      </Text>
                      <RenderHTML
                        source={{html: cleanHtmlContent(activePlan.features)}}
                        contentWidth={styles.contentContainer.width}
                        baseStyle={{
                          color: '#595755',
                          width: '95%',
                          fontSize: 14,
                        }}
                      />
                      <View style={styles.buttonl}>
                        <LinearGradient
                          colors={['#fd8b75', '#e8c574']}
                          start={{x: 0, y: 0}}
                          end={{x: 1, y: 1}}
                          style={styles.linearGradient}>
                          <Text
                            style={styles.plan}
                            onPress={() => {
                              paymentIntent();
                            }}>
                            Select plan
                          </Text>
                        </LinearGradient>
                      </View>
                    </>
                  )}
                </ImageBackground>
              </View>
            </View>
          </View>
        </ImageBackground>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7eee9',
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
  backgroundImage: {
    width: '100%',
    height: 380,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  icon: {
    position: 'absolute',
    top: 15,
    right: 10,
  },
  icons: {
    textAlign: 'right',
    marginTop: '170%',
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingBottom: 20,
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  buttonWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '80%',
    marginTop: 290,
  },
  button: {
    width: 45,
    height: 38,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  button1: {
    borderColor: '#ba6113',
  },
  button2: {
    borderColor: 'grey',
  },
  button3: {
    borderColor: '#9c7a2c',
  },
  activeButton: {
    backgroundColor: '#ba6113',
  },
  activeButton2: {
    backgroundColor: 'grey',
  },
  activeButton3: {
    backgroundColor: '#9c7a2c',
  },
  backbut: {
    fontSize: 16,
    fontWeight: '600',
    color: '#b3b1af',
  },
  activeText: {
    color: 'black',
  },
  contentContainer: {
    marginTop: 20,
    alignItems: 'center',
    width: '80%',
    borderColor: '#d1d1cb',
    borderWidth: 1,
    height: 520,
    borderRadius: 5,
    color: 'green',
    overflow: 'hidden',
    backgroundColor: 'white',
  },
  bgImage: {
    width: '100%',
    height: '90%',
    justifyContent: 'center',
    alignItems: 'center',
    resizeMode: 'cover',
  },
  extraText: {
    flex: 1,
    color: '#5e5e5d',
    fontSize: 27,
    textAlign: 'center',
    position: 'absolute',
    top: '5%',
    fontFamily: 'Montserrat-Bold',
  },
  extraTexts: {
    flex: 1,
    color: '#5e5e5d',
    fontSize: 18,
    textAlign: 'center',
    position: 'absolute',
    top: '15%',
    fontFamily: 'Montserrat-Medium',
  },
  extra: {
    width: '95%',
    fontSize: 16,
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    marginBottom: '10%',
    marginTop: '45%',
    letterSpacing: -0.9,
    color: '#aba3a2',
    paddingLeft: 5,
    paddingRight: 5,
  },
  extraaa: {
    width: '75%',
    marginBottom: '3%',
    fontSize: 14,
    textAlign: 'left',
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    marginRight: 5,
    marginLeft: 5,
  },
  point: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
  },
  buttonl: {
    alignItems: 'center',
  },
  linearGradient: {
    padding: 1,
    marginVertical: 7,
    paddingHorizontal: 28,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 150,
    height: 35,
    fontSize: 16,
    marginTop: 10,
    color: 'white',
    textAlign: 'center',

    fontFamily: 'Montserrat-SemiBold',
    textTransform: 'uppercase',
  },
});

export default plan;
