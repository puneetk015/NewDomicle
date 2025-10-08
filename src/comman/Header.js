import React, {useState} from 'react';
import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import {useLanguage} from '../contexts/LanguageContext';

const Header = () => {
  const {language, changeLanguage, t} = useLanguage();
  const isFlagImage = language === 'en';

  const toggleLanguage = () => {
    const newLanguage = isFlagImage ? 'de' : 'en';
    changeLanguage(newLanguage);
  };

  return (
    <View style={styles.header}>
      <Image
        source={require('../assests/images/top-logo.png')}
        style={styles.first}
      />
      <TouchableOpacity onPress={toggleLanguage}>
        <Image
          source={
            isFlagImage
              ? require('../assests/images/flag.png') // English flag
              : require('../assests/images/english.png') // German flag
          }
          style={styles.flagImage}
        />
      </TouchableOpacity>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  header: {
    backgroundColor: 'black',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  first: {
    color: '#dea271',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'Montserrat',
  },
  flagImage: {
    width: 35,
    height: 20,
  },
  text: {
    color: '#fff',
    fontSize: 18,
  },
});
