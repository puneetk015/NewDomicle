import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Alert,
  Modal,
  Pressable,
  Keyboard,
} from 'react-native';
import React, {useState, useEffect, useCallback} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import Carousel, {ParallaxImage} from 'react-native-snap-carousel';
import Icon2 from 'react-native-vector-icons/dist/Entypo';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';
import {useLanguage} from '../contexts/LanguageContext';
import Header from '../comman/Header';
const {width: viewportWidth, height: viewportHeight} = Dimensions.get('window');
import qs from 'qs';
import debounce from 'lodash/debounce';
import API_BASE_URL from '../comman/baseurl';

const Home = () => {
  const navigation = useNavigation();

  const {t} = useLanguage();

  const SearchFilterInput = ({
    searchText,
    onChangeText,
    onPressClear,
    onSubmitEditing,
  }) => (
    <View style={styles.searchContainer}>
      <TextInput
        value={searchText}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        style={styles.input}
        placeholder="Location"
      />
    </View>
  );

  const renderItem = ({item, index}) => {
    return (
      <View style={{alignItems: 'center', marginBottom: 50}}>
        <Image
          source={item?.title}
          style={{height: 200, width: '80%'}}
          resizeMode="contain"
        />
      </View>
    );
  };

  const [profileData, setProfileData] = useState({
    amount: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [carousels, setCarousels] = useState([]);
  const [Populars, setPopulars] = useState([]);
  const [location, setLocation] = useState('');
  const [searchData, setSearchData] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [id,setId]= useState()
  const [modalVisible, setModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [showList, setShowList] = useState(false);

  const fetchGooglePlacesInput = useCallback(
    debounce(async text => {
      if (text.length > 2) {
        const GOOGLE_PLACES_API_BASE_URL =
          'https://maps.googleapis.com/maps/api/place';
        const apiKey = 'AIzaSyC8fTOpeLppGtxJpMNkZMHXoSEEJw1x3x8'; // Replace with your actual API key
        const apiUrl = `${GOOGLE_PLACES_API_BASE_URL}/autocomplete/json?key=${apiKey}&input=${text}`;
        try {
          const response = await axios.get(apiUrl);
          if (response && response.data) {
            const {predictions} = response.data;
            setPredictions(predictions);
            setShowList(true);
          }
        } catch (error) {
          console.error(
            'Error fetching Google Places Autocomplete predictions:',
            error,
          );
        }
      } else {
        setPredictions([]);
        setShowList(false);
      }
    }, 500),
    [],
  );

  const fetchPlaceDetails = async description => {
    const GOOGLE_GEOCODING_API_BASE_URL =
      'https://maps.googleapis.com/maps/api/geocode/json';
    const apiKey = 'AIzaSyC8fTOpeLppGtxJpMNkZMHXoSEEJw1x3x8'; // Replace with your actual API key
    const apiUrl = `${GOOGLE_GEOCODING_API_BASE_URL}?address=${encodeURIComponent(
      description,
    )}&key=${apiKey}`;

    try {
      const response = await axios.get(apiUrl);
      if (response && response.data) {
        const {results} = response.data;
        if (results.length > 0) {
          const {geometry, formatted_address} = results[0];
          const {location} = geometry;
          setLocation({
            name: formatted_address,
            latitude: location.lat,
            longitude: location.lng,
          });
        } else {
          console.error('No results found for the given location name.');
        }
      }
    } catch (error) {
      console.error('Error fetching location details:', error);
    }
  };

  const handleSelectPrediction = async item => {
    try {
      // Update the TextInput with the selected location's description
      setSearchText(item.description);

      // Fetch details of the selected location
      await fetchPlaceDetails(item.description);

      // Hide the predictions list
      setShowList(false);
    } catch (error) {
      console.error('Error selecting prediction:', error);
    }
  };

  const handleSearchSubmit = async () => {
    if (!searchInput || !searchText) {
      Alert.alert(
        'Message',
        'Please fill both the service and location fields.',
      );
      return;
    }
    setLoading(true);
    try {
      await checksubscription(searchInput);

      navigation.navigate('aftersearch', {
        id:id,
        searchInput: searchInput,
        location: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      setSearchInput('');
      
    } catch (error) {
      Alert.alert('Error', 'Error deleting document.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfileData = async () => {
    setError(null); // Reset error state
    try {
      const userData = await AsyncStorage.getItem('userData');

      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}home`;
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

      const fetchedCategories = response.data.data.fav_categories || [];
      const fetchedCarousels = response.data.data.latest_blog || [];
      const fetchedPopulars = response.data.data.popular_categories || [];
      setCategories(fetchedCategories);
      setCarousels(fetchedCarousels);
      setPopulars(fetchedPopulars);

      setProfileData(response.data.data);
    } catch (error) {
      console.error('Error :', error);
      setError(' fetching profile data.');
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>{error}</Text>
      </View>
    );
  }

  const fetchSearch = async query => {
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}search-services`;

      const response = await axios.post(url, qs.stringify({search: query}), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });
console.log('!!!!!!',response)
      setSearchData(response.data.data);
    } catch (error) {
      console.error(
        'Error fetching search data:',
        error.response?.data || error.message || error,
      );
      setError(error.response?.data?.message || 'Error fetching search data.');
    }
  };

  const checksubscription = async query => {
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}check-subscription`;

      const response = await axios.post(url, qs.stringify({search: query}), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.status === 200) {
        // Redirect to 'aftersearch' screen if status is 200
        navigation.navigate('aftersearch', {
          searchInput: query,
          location: location.name, // Location name
          latitude: location.latitude, // Latitude
          longitude: location.longitude,
          user_id: location.user_id, // Longitude
        });
      } else {
        // Show alert if status is not 200
        Alert.alert('Subscription Required', 'Please subscribe to the plan.', [
          {text: 'OK'},
        ]);
      }

      setSearchData(response.data.data);
    } catch (error) {
      console.error(
        'Error fetching search data:',
        error.response?.data || error.message || error,
      );
      setError(error.response?.data?.message || 'Error fetching search data.');
    } finally {
    }
  };

  const handleSearchInputChange = text => {
    setSearchInput(text);
    if (text.length > 2) {
      fetchSearch(text);
    } else {
      setSearchData([]);
    }
  };

  const handleSelectItem = item => {
    setSearchInput(item.name);
    setId(item.id);
    setSearchData([]);
  };

  const renderSearchResults = ({item}) => (
    <TouchableOpacity
      style={styles.searchItem}
      onPress={() => handleSelectItem(item)}>
      <Text style={styles.searchItemTitle}>{item.name}</Text>
    </TouchableOpacity>
  );

  const carouselsItems = ({item, index}) => {
    return (
      <View style={styles.slides}>
        <Text style={styles.tit} allowFontScaling={false}>
          {' '}
          {item.name}
        </Text>
        <Image
          source={
            item.image_url
              ? {uri: item.image_url}
              : require('../assests/images/support-img.png')
          }
          style={{height: 230, width: '80%', marginTop: 10, marginBottom: 10}}
        />
      </View>
    );
  };

  const renderItems = ({item, index}) => {
    return (
      <View style={styles.slide2}>
        <TouchableOpacity
          style={styles.slides}
          onPress={() => navigation.navigate('blogdetail', {data: item})}>
          <Text style={styles.titles} allowFontScaling={false}>
            {item.title}
          </Text>

          <Image
            source={
              item.image_url
                ? {uri: item.image_url}
                : require('../assests/images/support-img.png')
            }
            style={{
              height: 230,
              width: 230,
              marginTop: 2,
            }}
          />

          <Text style={styles.subtitle} allowFontScaling={false}>
            {item.meta_keywords}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderCategory = ({item}) => (

    <TouchableOpacity
      style={{
        padding: 7,
        backgroundColor: 'orange',
        borderRadius: 24,
        height: 30,
        fontSize: 18,
      }}
      onPress={() => navigation.navigate('search',  { categoryName: item.name,
          categoriesId:item.id
         })} 
    >
      <Text style={styles.buttonText} allowFontScaling={false}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View>
          <ImageBackground
            source={require('../assests/images/homebg.jpg')}
            style={styles.backgroundImage}>
            <Text style={styles.heading} allowFontScaling={false}>
              {t('Find Your Professional With Confidence!')}
            </Text>
            <Text style={styles.paddin} allowFontScaling={false}>
              {t('Over')} <Text style={styles.highlightText}>50,000</Text>{' '}
              {t('professionals at your service.')}
            </Text>
            <Text style={styles.dot} allowFontScaling={false}>
              {t('Find your best choice now.')}
            </Text>

            <View style={styles.inputs}>
              <TextInput
                style={styles.inputttt}
                placeholder={t('How may I help you today?')}
                placeholderTextColor="#8a8080"
                cursorColor="black"
                value={searchInput}
                onChangeText={handleSearchInputChange}
                allowFontScaling={false}
              />
            </View>

            {searchData.length > 0 && searchInput.length > 2 && (
              <View style={styles.searchResultsContainer}>
                <FlatList
                  data={searchData}
                  renderItem={renderSearchResults}
                  keyExtractor={item => item.id.toString()}
                />
              </View>
            )}

            <View style={styles.inputssssssssss}>
              <TextInput
                style={[styles.input, {color: 'black'}]}
                placeholder="Location"
                placeholderTextColor="#8a8080"
                value={searchText}
                onChangeText={text => {
                  setSearchText(text);
                  fetchGooglePlacesInput(text);
                }}
                onSubmitEditing={() => {
                  navigation.navigate('aftersearch', {
                    keyWord: searchText,
                  });
                  setSearchText('');
                }}
              />
              {predictions.length > 0 && showList && (
                <View style={styles.predictionContainer}>
                  <FlatList
                    data={predictions}
                    keyboardShouldPersistTaps="always"
                    keyExtractor={item => item.place_id}
                    renderItem={({item}) => (
                      <Pressable
                        style={styles.predictionItem}
                        onPress={() => handleSelectPrediction(item)}>
                        <View style={styles.predictionTextContainer}>
                          <Text style={styles.mainText}>
                            {item.structured_formatting.main_text}
                          </Text>
                          {item.structured_formatting.secondary_text && (
                            <Text
                              style={styles.secondaryText}
                              numberOfLines={1}>
                              {item.structured_formatting.secondary_text}
                            </Text>
                          )}
                        </View>
                      </Pressable>
                    )}
                  />
                </View>
              )}
            </View>

            <View
              style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
              <TouchableOpacity onPress={handleSearchSubmit}>
                <LinearGradient
                  colors={['#fd8b75', '#e8c574']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 95,
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    marginVertical: 10,
                  }}>
                  <Text
                    style={{
                      fontSize: 16,
                      color: 'white',
                      fontFamily: 'Montserrat-SemiBold',
                    }}
                    allowFontScaling={false}>
                    {t('Search Now')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                marginLeft: 25,
                borderRadius: 24,
              }}>
              <FlatList
                data={categories}
                renderItem={renderCategory}
                horizontal
                contentContainerStyle={{
                  gap: 10,
                  justifyContent: 'center',
                  margin: 20,
                }}
                keyExtractor={item => item.id.toString()}
              />
            </View>
          </ImageBackground>

          <View style={styles.mon}>
            <Text style={styles.head1} allowFontScaling={false}>
              {t('How It Works')}
            </Text>
            <Text style={styles.head2} allowFontScaling={false}>
              {t('Book Experts and Handymen at a Moment s Notice')}
            </Text>
            <Text style={styles.head3} allowFontScaling={false}>
              {t('Just pick a time and we ll do the rest!')}
            </Text>

            <View style={styles.imageContainer}>
              <View style={styles.item}>
                <View style={styles.img}>
                  <Image
                    source={require('../assests/images/book.png')}
                    style={styles.image1}
                  />
                </View>
                <Text style={styles.text1} allowFontScaling={false}>
                  {t('Book')}
                </Text>
                <Text style={styles.content} allowFontScaling={false}>
                  {t(
                    'Select the date and time you would like the professional to show up.'
                    )
                  }
                </Text>
              </View>

              <View style={styles.item}>
                <View style={styles.img2}>
                  <Image
                    source={require('../assests/images/Schedule.png')}
                    style={styles.image2}
                  />
                </View>
                <Text style={styles.text2} allowFontScaling={false}>
                  Schedule
                </Text>
                <Text style={styles.content1} allowFontScaling={false}>
                  {t(
                    'Certified experts will come over to work on your project.',
                  )}
                </Text>
              </View>

              <View style={styles.item}>
                <View style={styles.img3}>
                  <Image
                    source={require('../assests/images/Relax.png')}
                    style={styles.image3}
                  />
                </View>
                <Text style={styles.text3} allowFontScaling={false}>
                  {t('Relax')}
                </Text>
                <Text style={styles.content2} allowFontScaling={false}>
                  {t(
                    'Your task will be completed to your satisfaction guaranteed.',
                  )}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.scroll}>
            <Text style={styles.third} allowFontScaling={false}>
              {t('Your satisfaction is our priority')}
            </Text>
            <Text style={styles.third1} allowFontScaling={false}>
              {t('Serving Our Customers Needs')}
            </Text>
            <View style={styles.left}>
              <Icon2 name="chevron-small-left" size={25} color="white" />
            </View>
            <View style={styles.right}>
              <Icon2 name="chevron-small-right" size={25} color="white" />
            </View>
            <View style={{flex: 1}}>
              <Carousel
                layout={'default'}
                loop={true}
                autoplay={true}
                autoplayDelay={500}
                autoplayInterval={3000}
                data={Populars}
                sliderWidth={viewportWidth}
                itemWidth={viewportWidth}
                renderItem={carouselsItems}
                inactiveSlideScale={0.9}
                inactiveSlideOpacity={0.7}
                enableMomentum={true}
                activeSlideAlignment={'start'}
                containerCustomStyle={{flex: 1}}
              />
            </View>
          </View>

          <View style={styles.scroll2}>
            <Text style={styles.blogs} allowFontScaling={false}>
              {t('Recent Blogs')}
            </Text>
            <Carousel
              layout={'default'}
              loop={true}
              autoplay={true}
              autoplayDelay={10000}
              autoplayInterval={10000}
              data={carousels}
              sliderWidth={viewportWidth}
              itemWidth={viewportWidth}
              renderItem={renderItems}
              keyExtractor={item => item.id.toString()}
              allowFontScaling={false}
            />
          </View>
        </View>
      </ScrollView>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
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
    width: 32,
    height: 20,
  },
  logoImage: {
    width: 140,
    height: 20,
  },

  backgroundImage: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: 390,
    fontFamily: 'Montserrat',
  },
  heading: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 24,
    color: 'black',
    fontFamily: 'Montserrat-bold',
    marginLeft: 10,
    marginRight: 10,
  },
  paddin: {
    textAlign: 'center',
    color: 'black',
    marginTop: 15,

    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  highlightText: {
    color: '#FC9176',
    fontSize: 15,
    fontFamily: 'Montserrat-Medium',
  },
  dot: {
    textAlign: 'center',
    color: 'black',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Montserrat-Medium',
  },
  input: {
    height: 41,
    borderColor: 'white',
    borderWidth: 1,
    backgroundColor: 'white',
    marginTop: 14,
    paddingLeft: 20,
    color: 'black',
    width: '80%',
    fontFamily: 'Montserrat-Medium',
  },
  inputttt: {
    color: 'black',
    backgroundColor: 'white',
    width: '80%',
  },
  inputs: {
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
    marginTop: 10,

    width: '80%',
    backgroundColor: 'white',
    height: 40,
    zIndex: 9999,
  },
  inputssssssssss: {
    justifyContent: 'center',
    fontFamily: 'Montserrat',
    marginTop: 10,
    paddingLeft: 30,
    width: '80%',
    backgroundColor: 'white',
    height: 40,
    zIndex: 9999,
    color: 'black',
  },
  butt: {
    width: '80%',
    height: 44,
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
    color: 'white',
    fontFamily: 'Montserrat',
    borderColor: 'green',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
    padding: 10,
  },
  inputss: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 13,
    fontFamily: 'Montserrat',
  },
  conta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 0,
    fontFamily: 'Montserrat',
    width: '98%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    fontFamily: 'Montserrat',
  },
  button1: {
    backgroundColor: 'orange',
    width: 130,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    marginLeft: 5,
    fontFamily: 'Montserrat',
  },
  button2: {
    backgroundColor: 'orange',
    width: 75,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    fontFamily: 'Montserrat',
  },
  button3: {
    backgroundColor: 'orange',
    width: 75,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
  button4: {
    backgroundColor: 'orange',
    width: 55,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    marginRight: 5,
    fontFamily: 'Montserrat',
  },
  buttonText: {
    fontSize: 11,
    color: 'white',
    fontWeight: 'bold',
    fontFamily: 'Montserrat-Light',
  },
  buttonTexts: {
    fontSize: 14,
    color: 'white',
    fontWeight: 'blod',
    fontFamily: 'Montserrat-SemiBold',
  },
  mon: {
    flex: 1,
    backgroundColor: 'white',
    height: 400,
    fontFamily: 'Montserrat',
  },
  head1: {
    textAlign: 'center',
    fontSize: 23,
    color: 'black',

    marginTop: 35,
    fontFamily: 'Montserrat-Bold',
  },
  head2: {
    textAlign: 'center',
    color: 'black',
    letterSpacing: -0.5,
    marginTop: 14,
    fontFamily: 'Montserrat-SemiBold',
    fontSize: 13,
  },
  head3: {
    textAlign: 'center',
    color: 'black',
    fontWeight: '600',
    fontSize: 13,
    fontFamily: 'Montserrat-SemiBold',
    paddingLeft:10,
    paddingRight:10
  },

  imageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
    fontFamily: 'Montserrat',
  },
  item: {
    alignItems: 'center',
    fontFamily: 'Montserrat',
  },
  image1: {
    width: 45,
    height: 45,
    fontFamily: 'Montserrat',
  },
  image2: {
    width: 55,
    height: 55,
    fontFamily: 'Montserrat',
  },
  image3: {
    width: 82,
    height: 82,
    borderRadius: 100,
    fontFamily: 'Montserrat',
  },
  img: {
    width: 90,
    height: 90,
    backgroundColor: '#e8c574',
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 4,
    fontFamily: 'Montserrat',
    borderColor: '#f2dedc',
  },
  img2: {
    width: 90,
    height: 90,
    backgroundColor: '#e8c574',
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 4,
    borderColor: '#f2dedc',
    fontFamily: 'Montserrat',
  },
  img3: {
    width: 90,
    height: 90,
    backgroundColor: '#e8c574',
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 4,
    borderColor: '#f2dedc',
  },
  text1: {
    fontSize: 16,
    color: '#FC9176',
    marginTop: 10,

    fontFamily: 'Montserrat-bold',
  },
  text2: {
    fontSize: 16,
    color: '#FC9176',
    marginTop: 0,

    fontFamily: 'Montserrat-bold',
  },
  text3: {
    fontSize: 16,
    color: '#FC9176',
    marginTop: 0,

    fontFamily: 'Montserrat-bold',
  },
  content: {
    width: 100,
    marginTop: 10,

    color: 'black',
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: 'Montserrat-Medium',
  },
  content1: {
    width: 100,
    marginTop: 10,

    color: 'black',
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: 'Montserrat-Medium',
  },
  content2: {
    width: 100,
    marginTop: 10,

    color: 'black',
    fontSize: 13,
    textAlign: 'center',
    letterSpacing: -0.5,
    fontFamily: 'Montserrat-Medium',
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    fontFamily: 'Montserrat',
  },

  scroll: {
    flex: 1,
    backgroundColor: '#fae7d7',
    fontFamily: 'Montserrat',
  },
  third: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 26,
    marginLeft: 10,
    marginRight: 10,
    color: 'black',

    fontFamily: 'Montserrat-Bold',
  },
  third1: {
    textAlign: 'center',
    marginTop: 10,
    color: 'black',
    fontSize: 15,

    fontFamily: 'Montserrat-SemiBold',
  },
  ground: {
    borderWidth: 1,
    borderColor: 'black',
  },

  contas: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
    fontFamily: 'Montserrat',
  },
  slide: {
    borderWidth: 1,
  },
  title: {
    width: '75%',
    height: 460,
    fontFamily: 'Montserrat',
  },
  left: {
    position: 'absolute',
    top: '50%',
    left: 8,
    zIndex: 10,
    borderWidth: 1,
    borderColor: '#FC9176',
    borderRadius: 100,
    backgroundColor: '#FC9176',
    fontFamily: 'Montserrat',
  },
  right: {
    position: 'absolute',
    top: '50%',
    right: 8,
    zIndex: 10,
    borderWidth: 1,
    borderColor: '#FC9176',
    borderRadius: 100,
    backgroundColor: '#FC9176',
    fontFamily: 'Montserrat',
  },

  scroll2: {
    flex: 1,
    backgroundColor: 'white',
    fontFamily: 'Montserrat',
  },

  scroll2: {
    flex: 1,
    backgroundColor: 'white',
    height: 500,
    alignContent: 'center',
    fontFamily: 'Montserrat',
  },
  blogs: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 25,
    letterSpacing: 0.2,
    color: 'black',
    fontFamily: 'Montserrat-Bold',
    marginTop: 20,
  },

  slide: {
    width: viewportWidth,
    height: viewportHeight,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
  },
  slides: {
    // width: viewportWidth,
    // height: viewportHeight,

    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
  },
  slide2: {
    width: viewportWidth,
    height: viewportHeight,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
  },
  titles: {
    marginVertical: 20,
    // flex: 1,
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
    paddingLeft: 50,
    paddingRight: 50,

    fontFamily: 'Montserrat-SemiBold',
  },
  tit: {
    flex: 1,
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
  },
  image: {
    flex: 1,
    borderRadius: 5,
    fontFamily: 'Montserrat',
  },
  subtitle: {
    flex: 1,
    textAlign: 'center',
    paddingLeft: 30,
    paddingRight: 30,
    fontSize: 16,
    paddingBottom: 250,
    color: 'grey',
    marginTop: 10,
    fontFamily: 'Montserrat-Medium',
  },
  inputContainer: {
    borderRadius: 5,
    width: '80%',
    alignSelf: 'center',
  },
  searchResultsContainer: {
    marginTop: 10,
    width: '80%',
    alignSelf: 'center',
    backgroundColor: 'white',
    color: 'black',

    borderRadius: 10,
    padding: 10,
    maxHeight: 200,
  },
  searchItem: {
    marginBottom: 15,
    alignItems: 'center',
    flexDirection: 'row',
  },
  searchItemTitle: {
    fontSize: 18,
    marginRight: 10,
    color: 'black',
    fontSize: 14,
  },
  searchItemImage: {
    height: 100,
    width: 100,
    borderRadius: 10,
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#f44336',
    padding: 10,
    borderRadius: 5,
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  noResultsText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'grey',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },

  predictionContainer: {
    width: '100%',
    height: 150,
    backgroundColor: 'white',
    borderColor: 'white',
    borderWidth: 1,
    position: 'absolute',
    top: 50,
    zIndex: 9999999,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    zIndex: 1,
    elevation: 5,
  },

  mainText: {
    fontSize: 13,
    color: 'black',
  },
  secondaryText: {
    fontSize: 13,
    color: 'black',
    marginTop: 5,
  },
});
