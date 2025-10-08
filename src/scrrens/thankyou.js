import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import HeaderBack from '../comman/HeaderBack';

const ThankYou = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <ImageBackground
        source={require('../assests/images/thanku-bg.png')}
        style={styles.backgroundImage}>
        <Icon
          name="checkmark-circle-outline"
          size={80}
          color="#2bb549"
          style={styles.icon}
        />
        <Text style={styles.thank}>Thank You</Text>
        <Text style={styles.book}>Your booking request has been sent.</Text>
      </ImageBackground>

      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={() => navigation.navigate('booking')}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.button}>
            <Text style={styles.buttonText} allowFontScaling={false}>
              Go to Booking List
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Name')}>
          <Text style={{color: 'black', marginTop: 20}}>Go to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ThankYou;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  backgroundImage: {
    alignItems: 'center',
    width: '100%',
    height: 400,
  },
  icon: {
    marginTop: 50,
  },
  thank: {
    fontSize: 24,
    color: 'black',
    marginTop: 12,
    fontFamily: 'Montserrat-SemiBold',
  },
  book: {
    color: 'black',
    marginTop: 25,
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    flex: 1,
    alignItems: 'center',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',
    marginVertical: 10,
    borderRadius: 5,
    marginTop: 170,
  },
  buttonText: {
    fontSize: 14,
    color: 'white',
    fontFamily: 'Montserrat-Medium',
  },
  homeText: {
    color: 'black',
    textAlign: 'center',
    marginBottom: 100,
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
  },
});
