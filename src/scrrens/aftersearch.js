import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import axios from 'axios';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import API_BASE_URL from '../comman/baseurl';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AfterSearch = ({route}) => {
  const {searchInput, location, latitude, longitude,id} = route?.params || {};
  useEffect(() => {
    console.log('route.params:---', route.params);
  }, [route.params]);
  const [pros, setPros] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    const apiUrl = `https://domicileready.com/api/pros/list/?location=${location}&category=${searchInput}&latitude=${latitude}&longitude=${longitude}`;

    axios
      .get(apiUrl)
      .then(response => {
    
        const usersData = response.data.data.users.data;
        
        setPros(usersData);
      })
      .catch(error => {});
  }, [location, searchInput, latitude, longitude]);

  const check_subcribe = async item => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}check-subscription`;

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

      if (response.data.status === 200) {
        navigation.navigate('booknow', {item});
      } else {
        Alert.alert(
          'Subscription Required',
          'Please first subscribe to a plan before booking.',
          [{text: 'OK', onPress: () => console.log('OK Pressed')}],
          {cancelable: false},
        );
      }
    } catch (error) {
      setError('Error checking the subscription.');
    }
  };

    const check_booking = async item => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}check-quick-booking`;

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

      if (response.data.status === 200) {
         navigation.navigate('quikbook', {
                  location: location,
                  servicesType: searchInput,
                  latitude: latitude,
                  longitude: longitude,
                  id:id
                })
        
      } else if
        (response.data.status === 201) {
     
  Alert.alert('Message', response.data.message || 'Something went wrong');
      }
    } catch (error) {
      setError('Error checking the subscription.');
    }
  };

  const renderItem = ({item}) => (
    <View style={styles.bookingItem}>
      <View style={styles.bookingContent}>
        <Image
          source={{
            uri:
              item.image_url ||
              'https://domicileready.com/storage/default/user.png',
          }}
          style={styles.image3}
        />
        <View style={styles.bookingDetails}>
          <Text style={styles.plan}>{item.name}</Text>
          <Text style={styles.downloaded}>{item.location}</Text>
          <Text style={styles.download}>Estimate USD</Text>
          <Text style={styles.cool}>
            {item.user_rate?.hourly_rate || 'N/A'}
          </Text>
          {/* <Text
            style={styles.down}
            onPress={() => navigation.navigate('booknow', {item})}>
            Book Now
          </Text> */}
          {/* <Text
            style={styles.down}
            onPress={check_subcribe(item)} // Call the function directly here
          >
            Book Now
          </Text> */}

          <Text
            style={styles.down}
            onPress={() => check_subcribe(item)} // Pass the item here
          >
            Book Now
          </Text>
        </View>
        <View style={styles.bookingDetailsRight}>
          <Text style={styles.downloadss}></Text>
          <Text style={styles.downloadss}></Text>
          <Text style={styles.downloadss}></Text>

          <Text style={styles.cool}>{item.review_data?.reviewCount || 0}</Text>
          <Text
            style={styles.downs}
            onPress={() =>
              navigation.navigate('aftersearchexpertviewdetail', {item})
            }>
            View Profile
          </Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          {/* <View
            style={{
              flexDirection: 'row',
              alignItems: 'end',
              padding: 5,
              gap: 5,
            }}>
            <Text style={styles.ton}></Text>
            <Text style={styles.amount}></Text>
          </View> */}
          {/* <Text style={styles.amount}></Text>
          <Text style={styles.amount}>Views</Text>
          <Text style={styles.amount}>0</Text> */}
        </View>
      </View>
    </View>
  );


  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <Text style={styles.txt}>Results</Text>
      <View style={styles.bor}>
        <Image
          source={require('../assests/images/domicile-logo.png')}
          style={styles.image3}
        />
        <View style={styles.bookingDetails}>
          <Text style={styles.plan}>Domicile Ready</Text>
          <Text style={styles.download}>
            Book Expert and handymen at a moment's notice. Just pick a time and
            we'll do the rest!
          </Text>
          <View
            style={{
              borderRadius: 5,
              borderColor: '#e0ba6e',
              borderWidth: 1,
              backgroundColor: '#e0ba6e',
              width: 120,
            }}>
            <TouchableOpacity
              // onPress={() =>
              //   navigation.navigate('booknow1', {
              //     location: location,
              //     servicesType: searchInput,
              //     latitude: latitude,
              //     longitude: longitude,

              //   })
              // }>
                onPress={() => check_booking()}

          
              >
              <Text style={styles.downloads}>Quick Book</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        data={pros}
        keyExtractor={item => item.user_id.toString()}
        renderItem={renderItem}
      />
    </View>
  );
};

export default AfterSearch;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  txt: {
    color: 'black',
    marginLeft: 10,
    marginTop: 10,
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  resultText: {
    marginLeft: 10,
    marginTop: 10,
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
    color: 'black',
  },
  bor: {
    borderWidth: 0.5,
    borderColor: 'orange',
    margin: 5,
    flexDirection: 'row',
    padding: 10,
    borderRadius: 3,
  },
  image3: {
    width: 30,
    height: 30,
    borderRadius: 50,
    borderColor: '#fff',
    marginRight: 10,
    borderRadius: '50%',
  },
  bookingDetails: {
    flex: 1,
  },
  plan: {
    paddingTop: 3,
    fontSize: 19,
    fontFamily: 'Montserrat-SemiBold',
    color: 'black',
  },
  download: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: 'black',
    marginVertical: 3,
  },
  downloaded: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: 'black',
    marginVertical: 3,
    width: 300,
  },
  cool: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: 'black',
  },
  downloads: {
    fontSize: 13,
    height: 20,
    marginTop: 5,
padding:5,
   
    fontFamily: 'Montserrat-Medium',
    color: 'white',
    textAlign: 'center',
  },

  bookingItem: {
    padding: 10,
    backgroundColor: 'white',
    flexDirection: 'row',
    borderRadius: 5,
    borderWidth: 1,
    margin: 5,
    borderColor: 'orange',
    overflow: 'hidden',
  },
  bookingContent: {
    flexDirection: 'row',
    flex: 1,
  },
  image3: {
    width: 65,
    height: 65,
    borderRadius: 5,
    borderColor: '#fff',
    borderWidth: 1,
  },
  bookingDetails: {
    flex: 1,
    paddingLeft: 10,
  },
  bookingDetailsRight: {
    flex: 1,
  },
  plan: {
    fontSize: 14,
    color: '#FC9176',
    fontFamily: 'Montserrat-Bold',
    letterSpacing: -0.5,
  },
  download: {
    fontSize: 12,
    color: 'black',
    marginTop: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  downloads: {
    fontSize: 12,

    marginTop: 5,
    fontFamily: 'Montserrat-Medium',
    paddingLeft: 5,
    color: 'white',
    paddingBottom: 2,
  },
  downloadss: {
    fontSize: 11,
    color: '#595957',
    marginTop: 5,
    fontFamily: 'Montserrat-Bold',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  date: {
    color: '#7a7a79',
    fontSize: 11,
    fontFamily: 'Montserrat-Medium',
    marginHorizontal: 5,
  },
  reviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },

  amount: {
    color: 'black',
    fontSize: 12,
    fontFamily: 'Montserrat-Medium',
    letterSpacing: -0.5,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  down: {
    fontSize: 11,
    backgroundColor: '#FC9176',
    width: 70,
    color: 'white',
    borderRadius: 3,
    textAlign: 'center',
  },
  downs: {
    fontSize: 11,
    backgroundColor: 'orange',
    width: 70,
    color: 'white',
    borderRadius: 3,
    textAlign: 'center',
    marginTop: 5,
  },
  ton: {
    backgroundColor: '#FC9176',
    width: 20,
    height: 20,
    borderRadius: 50,
    paddingLeft: 6,
    paddingTop: 2,
    color: 'white',
  },
});
