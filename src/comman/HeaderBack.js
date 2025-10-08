import {StyleSheet, View, Image, TouchableOpacity, onPress} from 'react-native';
import React from 'react';
import Icon from 'react-native-vector-icons/dist/Entypo';
import {useLanguage} from '../contexts/LanguageContext';
import {useNavigation} from '@react-navigation/native';

const HeaderBack = () => {
  const navigation = useNavigation();
  const {language, changeLanguage, t} = useLanguage();
  const isFlagImage = language === 'en';

  const toggleLanguage = () => {
    const newLanguage = isFlagImage ? 'de' : 'en';
    changeLanguage(newLanguage);
  };
  return (
    <View style={styles.header}>
      <Icon
        onPress={() => navigation.goBack()}
        name="chevron-left"
        size={26}
        color="#FC9176"
        style={styles.logoImage}
      />
      <TouchableOpacity onPress={toggleLanguage}>
        <Image
          source={
            isFlagImage
              ? require('../assests/images/flag.png')
              : require('../assests/images/english.png')
          }
          style={styles.flagImage}
        />
      </TouchableOpacity>
    </View>
  );
};

export default HeaderBack;

const styles = StyleSheet.create({
  flagImage: {
    width: 35,
    height: 20,
  },
  logoImage: {
    width: 20,
    height: 20,
  },
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
});
