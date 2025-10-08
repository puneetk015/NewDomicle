import {StyleSheet, Text, View, Image, ScrollView} from 'react-native';
import React from 'react';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import {useRoute} from '@react-navigation/native';
import {useWindowDimensions} from 'react-native';
import HTML from 'react-native-render-html';
import {useLanguage} from '../contexts/LanguageContext';
const blogdetail = () => {
  const {t, language} = useLanguage();
  const navigation = useNavigation();
  const route = useRoute();

  const {data} = route.params;
  const contentToShow = language === 'en' ? data.content_sp : data.content;
  const heading = language === 'en' ? data.title_sp : data.title;

  const {width} = useWindowDimensions();
  const tagsStyles = {
    body: {
      whiteSpace: 'normal',
      color: 'gray',
    },
    p: {
      color: 'grey',
      marginLeft: 15,
      marginRight: 15,
    },
    img: {
      height: 180,
      width: '70%',
    },
  };
  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <ScrollView>
        <Text style={styles.first}>{heading}</Text>
        <View
          style={{
            height: 200,
            width: '100%', // Make the container full-width
            justifyContent: 'center', // Vertically center the content
            alignItems: 'center', //
            marginTop: 15,
          }}>
          <Image
            source={
              data.image_url
                ? {uri: data.image_url}
                : require('../assests/images/support-img.png')
            }
            style={{
              height: 180,
              width: '70%',
            }}
          />
        </View>
        <View>
          <HTML
            source={{html: contentToShow}}
            contentWidth={width}
            tagsStyles={tagsStyles}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default blogdetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  first: {
    color: 'black',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 10,
    marginRight: 10,
  },
});
