import React, {useState, useRef,useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  ImageBackground,
    Alert,
} from 'react-native';
import Carousel, {ParallaxImage} from 'react-native-snap-carousel';
import Header from '../comman/Header';
import {useLanguage} from '../contexts/LanguageContext';
import API_BASE_URL from '../comman/baseurl';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import querystring from 'querystring';
import axios from 'axios';
import { clearScreenDown } from 'readline';
const home1 = () => {
  const navigation = useNavigation();
  const {t} = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);
  const isFocused = useIsFocused();
 const [schedule, setSchedule] = useState({});
    const fetchProfileData = async () => {
    
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
console.log('djdjjd`123',parsedUserData,'456')
      const url = `${API_BASE_URL}user-details`;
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

      console.log('User Details Response:', response.data);

       const fetchedSchedule = response.data?.data?.schedule;

    // ✅ Check if schedule is null or empty
  if (fetchedSchedule === null || fetchedSchedule === undefined) {
  Alert.alert(
    'Update Schedule',
    'Please update your schedule; otherwise, your profile will not be visible to users.',
    [
      {
        text: 'OK',
        onPress: () => navigation.navigate('businessHours'), // navigate on OK
      },
    ]
  );
  setSchedule(null);
}

     
    } catch (error) {
      console.log('Error fetching schedule:', error);
    } 
  };

  useEffect(() => {
    if (isFocused) {
      fetchProfileData();
    }
  }, [isFocused]);

  const chose = [
    {
      id: 1,
      message: t('Get a Job works'),
      image: require('../assests/images/job-alert.jpg'),
      subtitle: t(
        'Get an alert whenever a job is available near your location.',
      ),
    },
    {
      id: 2,
      message: t('Accept the Job That You Want'),
      image: require('../assests/images/accept-job.jpg'),
      subtitle: t(
        'If you are available and interested, accept this job in the Domicile Ready app.',
      ),
    },
    {
      id: 3,
      message: t('Do The Work'),
      image: require('../assests/images/do-work.jpg'),
      subtitle: t(
        'Arrive at the job location at the scheduled time and do the services for the customer.',
      ),
    },
    {
      id: 4,
      message: t('Get Paid'),
      image: require('../assests/images/get-paid.jpg'),
      subtitle: t(
        'Domicile Ready handles the premium customer payment and deposits your earnings within 1 to 3 days.',
      ),
    },
  ];

  const renderItem = ({item}, parallaxProps) => (
    <View style={styles.carouselItem}>
      <Text style={styles.carouselMessage}>{item.message}</Text>
      <ParallaxImage
        source={item.image}
        containerStyle={styles.imageContainer}
        style={styles.image}
        parallaxFactor={0.4}
        {...parallaxProps}
      />
      <Text style={styles.carouselSubtitle}>{item.subtitle}</Text>
    </View>
  );

  const handleDotPress = index => {
    setActiveIndex(index);
    carouselRef.current.snapToItem(index);
  };

  return (
    <View style={styles.container}>
      {/* <View style={styles.header}>
          <Image
            source={require('../assests/images/top-logo.png')}
            style={styles.logoImage}
          />
          <Image
            source={require('../assests/images/flag.png')}
            style={styles.flagImage}
          />
        </View> */}

      <Header />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <ImageBackground
          source={require('../assests/images/expert-header-img.png')}
          style={styles.backgroundImage}>
          <Text style={styles.heading} allowFontScaling={false}>
            {t('Let your Business Succeed')}
          </Text>
          <Text style={styles.dot} allowFontScaling={false}>
            {t('Reach new levels of success by exposing your')}
          </Text>
          <Text style={styles.dot} allowFontScaling={false}>
            {t('business to millions of homeowners looking to')}
          </Text>
          <Text style={styles.dot} allowFontScaling={false}>
            {t('find local experts to meet their needs')}.
          </Text>
        </ImageBackground>

        <View style={{backgroundColor: 'white'}}>
          <Text style={styles.why}>{t('Why join Domicile Ready')}</Text>
        </View>

        {/* Content Sections */}
        <View style={styles.item}>
          <View style={styles.img2}>
            <Image
              source={require('../assests/images/earning2.png')}
              style={styles.image2}
            />
          </View>
          <Text style={styles.strong}>{t('Strong Earning')}</Text>
          <Text style={styles.domsd}>
            {t(
              'Domicile Ready pays the highest in the home improvement industry. We  provide all work leads free of charge.',
            )}
          </Text>
        </View>

        <View style={styles.item}>
          <View style={styles.img2}>
            <Image
              source={require('../assests/images/flexible2.png')}
              style={styles.image2}
            />
          </View>
          <Text style={styles.strong}>{t('Flexible Hours')}</Text>
          <Text style={styles.domsd}>
            {t(
              'As an independent contractor, you can work when you want and be your own boss. No need to let us know when you take some time off.',
            )}
          </Text>
        </View>

        <View style={styles.item}>
          <View style={styles.img2}>
            <Image
              source={require('../assests/images/payments2.png')}
              style={styles.image2}
            />
          </View>
          <Text style={styles.strong}>{t('Fast Payments')}</Text>
          <Text style={styles.domsd}>
            {t(
              'You won t wait long to get paid. Domicile Ready handles premium customer payments, collections, and gets you paid within 1 to 3days.',
            )}
          </Text>
        </View>

        <View style={styles.item}>
          <View style={styles.img2}>
            <Image
              source={require('../assests/images/handle2.png')}
              style={styles.image2}
            />
          </View>
          <Text style={styles.strong}>{t('We Handle All Details')}</Text>
          <Text style={styles.domsd}>
            {t(
              'We are great at marketing and customer service. So, focus on whatyou do best by delivering satisfaction to customers.',
            )}
          </Text>
        </View>

        {/* Carousel Section */}
        <View style={styles.box}>
          <Text style={styles.how}>{t('How it works')}</Text>
          <View style={styles.dotContainer}>
            {chose.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.dotIndicator,
                  {
                    backgroundColor:
                      activeIndex === index ? '#FC9176' : 'white',
                    marginBottom: 20,
                  },
                ]}>
                <Text
                  style={styles.dotText}
                  onPress={() => handleDotPress(index)}>
                  {item.id}
                </Text>
              </View>
            ))}
          </View>
          <Carousel
            ref={carouselRef}
            data={chose}
            renderItem={renderItem}
            sliderWidth={300}
            itemWidth={250}
            hasParallaxImages={true}
            onSnapToItem={index => setActiveIndex(index)}
            loop={true} // Enable infinite loop
            autoplay={true} // Optional: Enable autoplay
            autoplayInterval={3000} // Optional: Set autoplay interval
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default home1;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  scrollViewContent: {
    flexGrow: 1,
    fontFamily: 'Montserrat',
  },
  backgroundImage: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: 180,
    fontFamily: 'Montserrat-SemiBold',
  },
  heading: {
    textAlign: 'center',
    color: 'black',
    fontSize: 17,
    fontFamily: 'Montserrat-SemiBold',
    marginTop: -30,
  },
  dot: {
    textAlign: 'center',
    paddingLeft: 20,
    paddingRight: 20,
    fontFamily: 'Montserrat-Medium',
    letterSpacing: -0.5,
    color: 'black',
    fontSize: 13,
    marginTop: 3,
  },
  why: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 20,
    fontFamily: 'Montserrat-Bold',
    color: 'black',
  },
  item: {
    alignItems: 'center',
    fontFamily: 'Montserrat',
    marginTop: 30,
  },
  img2: {
    width: 80,
    height: 80,
    backgroundColor: '#e8c574',
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 4,
    borderColor: '#f2dedc',
    fontFamily: 'Montserrat',
  },
  image2: {
    width: 50,
    height: 50,
  },
  strong: {
    textAlign: 'center',
    fontFamily: 'Montserrat-Bold',
    fontSize: 14,
    color: '#FC9176',
  },
  domsd: {
    textAlign: 'center',
    marginLeft: 10,
    marginRight: 10,
    color: 'black',
    fontSize: 12,
    fontFamily: 'Montserrat-Semi-Bold',
  },
  box: {
    flex: 1,
    width: '100%',
    backgroundColor: '#EFD9B5',
    marginTop: 30,
    alignItems: 'center', // Center carousel horizontally
    justifyContent: 'center',
    marginBottom: 20,
    // Center carousel vertically
  },
  how: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 21,
    fontFamily: 'Montserrat-Bold',
    color: '#000',
  },
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 10,
    marginBottom: 7,
    borderRadius: 80,
  },
  dotIndicator: {
    width: 25,
    height: 25,
    borderRadius: 80,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    fontSize: 8,
    color: 'black',
  },
  carouselItem: {
    borderRadius: 8,
    // s
    padding: 10,
    marginHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  imageContainer: {
    width: 220,
    height: 220,
    borderRadius: 8,
    // s
    overflow: 'hidden',
  },
  image: {
    width: 300,
    height: '100%',
  },
  carouselMessage: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: 'black',
  },
  carouselSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
    marginTop: 10,
  },
});
