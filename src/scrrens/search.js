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
  Pressable,
} from 'react-native';
import React, {useState, useEffect, useCallback} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import Icon2 from 'react-native-vector-icons/dist/Entypo';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import HeaderBack from '../comman/HeaderBack';
const {width: viewportWidth, height: viewportHeight} = Dimensions.get('window');
import qs from 'qs';
import debounce from 'lodash/debounce';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import {useLanguage} from '../contexts/LanguageContext';
import {onPress} from 'react-native';

const Search = () => {
  const route = useRoute();
  const {categoryName,categoriesId
  } = route.params;
  
  console.log('fjdf',categoryName,categoriesId)
  const id= categoriesId;
  const {t} = useLanguage();
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');
  const [Populars, setPopulars] = useState([]);
  const [location, setLocation] = useState('');
  const [searchData, setSearchData] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [showList, setShowList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
    setSearchData([]);
  };

  const renderSearchResults = ({item}) => (
    <TouchableOpacity
      style={styles.searchItem}
      onPress={() => handleSelectItem(item)}>
      <Text style={styles.searchItemTitle}>{item.name}</Text>
    </TouchableOpacity>
  );

  const handleSelectPrediction = async item => {
    try {
      setSearchText(item.description);
      await fetchPlaceDetails(item.description);
      setShowList(false);
    } catch (error) {
      console.error('Error selecting prediction:', error);
    }
  };

  const handleSearchSubmit = async () => {
    if (!location || !location.name) {
      Alert.alert('Error', 'Location is required.');
      return;
    }

    try {
      navigation.navigate('aftersearch', {
        searchInput: categoryName,
        location: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        id:id
      });
      setSearchText('');
    } catch (error) {
      Alert.alert('Error', 'Error deleting document.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack Pressable={() => navigation.goBack()} />
      <ImageBackground
        source={require('../assests/images/bgLocation.png')}
        style={styles.backgroundImage}>
        <Text style={styles.text}>{t('Find nearby top-rated expert!')}</Text>
        <View style={styles.inputContainer}>
          {searchData.length > 0 && searchInput.length > 2 && (
            <View style={styles.searchResultsContainer}>
              <FlatList
                data={searchData}
                renderItem={renderSearchResults}
                keyExtractor={item => item.id.toString()}
              />
            </View>
          )}
          <View style={styles.inputs}>
            <TextInput
              style={styles.input}
              placeholder="Location"
              placeholderTextColor="#8a8080"
              value={searchText}
              onChangeText={text => {
                setSearchText(text);
                fetchGooglePlacesInput(text);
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
                          <Text style={styles.secondaryText} numberOfLines={1}>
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
        </View>
        <TouchableOpacity onPress={handleSearchSubmit}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={[
              styles.gradientButton,
              {opacity: !location || !location.name ? 0.5 : 1},
            ]}>
            <Text style={styles.buttonText}>{t('Submit')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ImageBackground>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  backgroundImage: {
    width: '100%',
    height: '97%',
  },
  text: {
    marginTop: 150,
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
    fontFamily: 'Montserrat-Medium',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  textInputWrapper: {
    flex: 1,
    position: 'relative',
    marginTop: 15,
  },

  cameraButton: {
    position: 'absolute',
    right: 35,
    top: '50%',
    transform: [{translateY: -11}],
  },
  gradientButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: 'auto',
    marginLeft: 120,
    marginRight: 120,
    marginTop: 30,
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 12,
    color: 'white',
    fontFamily: 'Montserrat-SemiBold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 20,
  },
  modalList: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 10,
    maxHeight: 300,
  },
  suggestionItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  suggestionText: {
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  inputs: {
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',
    marginTop: 10,

    backgroundColor: 'white',

    zIndex: 1,
    flex: 1,
  },
  searchResultsContainer: {
    marginTop: 10,
    width: '80%',
    alignSelf: 'center',
    backgroundColor: 'white',

    borderRadius: 10,
    padding: 10,
    maxHeight: 200,
  },
  input: {
    backgroundColor: 'white',

    color: 'grey',

    fontFamily: 'Montserrat',
    fontSize: 16,
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Montserrat',

    width: '80%',
    backgroundColor: 'white',
    height: 40,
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
  mainText: {
    fontSize: 14,
    color: 'black',
  },
  secondaryText: {
    fontSize: 13,
    color: 'black',
    marginTop: 5,
  },
});

export default Search;
