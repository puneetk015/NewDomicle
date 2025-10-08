import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/dist/FontAwesome';
import Icon2 from 'react-native-vector-icons/dist/Ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import API_BASE_URL from '../comman/baseurl';
import { CLIENT_RENEG_LIMIT } from 'tls';
import DefaultImage from '../assests/images/work.png';
const Booking = () => {
  const navigation = useNavigation();
  const [profileData, setProfileData] = useState({
    current_page: 1,
    data: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}getUserBookingList`;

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
    console.log(response,'ijfidjf')

      if (response.data.status === 200) {
        setProfileData(response?.data?.data);
      } else {
        setError(response.data.message || 'Something went wrong.');
      }
    } catch (error) {
      setError('Error fetching booking data.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time) => {
  if (!time) return '';
  return time.replace(/:\d{2}\s/, ' '); // remove seconds
};
  useEffect(() => {
    fetchProfileData();
  }, []);

  const renderItem = ({item}) => {
    const professionalName = item.professional ? item.professional.name : 'N/A';
    const categoryName = item.user_category ? item.user_category.name : 'N/A';
    const startAt = item.start_at
      ? new Date(item.start_at).toLocaleDateString()
      : 'N/A';
    const time = item.start_at
      ? new Date(item.start_at).toLocaleTimeString()
      : 'N/A';
    const imageUri =
      item.professional && item.professional.image
        ? {uri: item.professional.image}
        : 'N/A';


      console.log(imageUri,'@@@@@@@@@@@@@@@@@@@@')
    return (
      <View style={styles.bookingItem}>
        <View style={styles.bookingContent}>
     <Image
  source={
    typeof imageUri === 'string' && imageUri !== ''
      ? { uri: imageUri }
      : DefaultImage
  }
  style={styles.image3}
/>
          <View style={styles.bookingDetails}>
            <Text style={styles.plan}>{professionalName}</Text>
            <Text style={styles.download}>Service</Text>
            <Text style={styles.download}>Start</Text>
            <Text style={styles.download}>Status</Text>
          </View>
          <View style={styles.bookingDetailsRight}>
            <Text></Text>
            <Text style={styles.downloads}>{categoryName}</Text>
            <View style={styles.dateContainer}>
              <Icon name="calendar" size={12} color="#FC9176" />
              <Text style={styles.date}>{startAt}</Text>
              <Icon2 name="time-outline" size={12} color="#FC9176" />
             <Text style={styles.date}>{formatTime(time)}</Text>
            </View>
            <Text style={styles.downloadss}>{item.status || 'N/A'}</Text>
          </View>
          <View style={{alignItems: 'flex-end'}}>
            {/* <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 5,
                gap: 5,
              }}>
              <Icon2
                name="chatbubble-ellipses-outline"
                size={12}
                color="orange"
              />
              <Text style={styles.amount}>Write a Review</Text>
            </View> */}
            <TouchableOpacity
              style={{alignItems: 'flex-end'}}
              onPress={() =>
                navigation.navigate('jobafter', {bookingItem: item})
              }>
              <Icon name="angle-right" size={26} color="#FC9176" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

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

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.navigate('menu')} />
      <Text style={styles.my}>My Booking</Text>
      {profileData?.data?.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.noBookingText}>Booking not found</Text>
        </View>
      ) : (
        <FlatList
          data={profileData?.data}
          onRefresh={() => fetchProfileData()}
          refreshing={loading}
          contentContainerStyle={{paddingVertical: 20, gap: 20}}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
   
  },
  my: {
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: 10,
    marginTop: 5,
    color: 'black',
    fontSize: 15,
  },
  bookingItem: {
    padding: 10,
    backgroundColor: '#f0d8a8',
    flexDirection: 'row',
    borderRadius: 5,
    overflow: 'hidden',
    margin:5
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
    color: '#7a7a79',
    marginTop: 5,
    fontFamily: 'Montserrat-Medium',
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
  noBookingText: {
    fontSize: 16,
    fontFamily: 'Montserrat-SemiBold',
    color: '#595957',
  },
});

export default Booking;
