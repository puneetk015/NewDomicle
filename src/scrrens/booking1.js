import {
  StyleSheet,
  Text,
  View,
  Image,
  FlatList,
  Modal,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation, seRoute, useIsFocused} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/dist/FontAwesome';
import Icon2 from 'react-native-vector-icons/dist/Ionicons';
import Icon3 from 'react-native-vector-icons/dist/AntDesign';
import axios from 'axios';
import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Loader from '../helper/Loader';
import API_BASE_URL from '../comman/baseurl';
import Header from '../comman/Header';

const Booking1 = () => {
  const navigation = useNavigation();
  const [profileData, setProfileData] = useState({
    current_page: 1,
    data: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isFoused = useIsFocused();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedOptionName, setSelectedOptionName] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [apiToken, setApiToken] = useState(null);
  const [showAlert, setShowAlert] = useState(false);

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
        // navigation.navigate('Profile1', {item});
      } else {
        Alert.alert(
          'Alert',
          'please activate your account',
          [{text: 'Plans', onPress: () => navigation.navigate('Inbox')}],
          {cancelable: false},
        );
      }
    } catch (error) {
      setError('Error checking the subscription.');
    }
  };

  useEffect(() => {
    check_subcribe(); // Call the function when the component mounts
  }, [isFoused]);

  useEffect(() => {
    if (showAlert) {
      Alert.alert(
        'Alert',
        'Please activate your account',
        [{text: 'Plans', onPress: () => navigation.navigate('Inbox')}],
        {cancelable: false},
      );
    }
  }, [showAlert]);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}getExpertBookingList`;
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
      console.log('response0000---------',response)

      if (response.data.status === 200) {
        setProfileData(response.data.data);
        const firstItem = response.data.data.data[0]; 
        const userApiToken = firstItem.user
          ? firstItem.user.api_token
          : 'No token available';
        setApiToken(userApiToken);
      } else {
        setError(response.data.message || 'Something went wrong.');
      }
    } catch (error) {
      setError(<Text style={{color: 'black'}}>Booking not found.</Text>);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const changestatus = async () => {
    setLoading(true);
    setError(null);
    const api = apiToken;

    try {
      const data = {
        booking_id: selectedItemId,
        status: selectedOptionName,
      };
      const url = `${API_BASE_URL}chanageBookingStatus`;
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
          Accept: '*/*',
          Authorization: `Bearer ${api}`,
        },
      });

      navigation.navigate('booking1');
    } catch (error) {
      console.error('Error updating achievement:', error.message);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        console.error('Response headers:', error.response.headers);
      } else if (error.request) {
      } else {
      }
      setError('Error updating achievement. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const openModal = item => {
    setSelectedItem(item);
    setSelectedItemId(item.id);
    setModalVisible(true);
    setSelectedOption(null);
    setSelectedOptionName(null);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedItem(null);
    setSelectedItemId(null);
    setSelectedOption(null);
    setSelectedOptionName(null);
  };

  const handleOptionPress = (option, optionName) => {
    setSelectedOption(option);
    setSelectedOptionName(optionName);
  };

  const handleOkPress = () => {
    if (selectedOption && selectedOptionName) {
      changestatus();
    }
    closeModal();
  };

  const renderItem = ({item}) => {
    const data = item.data ? item.data.name : 'N/A';
    const userName = item.user ? item.user.name : 'N/A';
    const categoryName = item.user_category ? item.user_category.name : 'N/A';
    const startAt = item.start_at
      ? new Date(item.start_at).toLocaleDateString()
      : 'N/A';
    const time = item.start_at
      ? new Date(item.start_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'N/A';
    const imageUri =
      item.user && item.user.image_url
        ? item.user.image_url
        : 'https://via.placeholder.com/150';

    return (
      <View style={styles.bookingItem}>
        <ScrollView>
          <View style={styles.bookingContent}>
            <Image source={{uri: imageUri}} style={styles.image3} />
            <View style={styles.bookingDetails}>
              <Text style={styles.plan}>{userName}</Text>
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
                <Text style={styles.date}>{time}</Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'end',
                  padding: 5,
                  gap: 5,
                }}>
                <Text style={styles.downloadss}>{item.status || 'N/A'}</Text>
                <TouchableOpacity   onPress={() => {
    if (item.status !== 'customer_verify') {
      openModal(item);
    }
  }}>
                  <Icon3
                    name="caretdown"
                    size={10}
                    color="white"
                    style={styles.down}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{alignItems: 'flex-end'}}
              onPress={() =>
                navigation.navigate('afterjob', {bookingItem: item})
              } // Adjust 'Home' to your actual home screen route name
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'end',
                  padding: 5,
                  gap: 5,
                }}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('chat', {bookingItem: item})
                  }>
                  <Icon2
                    name="chatbubble-ellipses-outline"
                    size={14}
                    color="orange"
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.amount}></Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('afterjob', {bookingItem: item})
                }>
                <Icon name="angle-right" size={26}  color="#FC9176" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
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
      <FlatList
        data={profileData?.data}
        onRefresh={() => fetchProfileData()}
        refreshing={loading}
        contentContainerStyle={{paddingVertical: 20, gap: 20}}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={closeModal}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select an Option</Text>
              <View style={styles.optionContainer}>
                <Pressable
                  style={[
                    styles.option,
                    selectedOption === 'accept' && styles.optionSelected,
                  ]}
                  onPress={() => handleOptionPress('accept', 'accept')}>
                  <Text style={styles.optionText}>Accepted</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.option,
                    selectedOption === 'pending' && styles.optionSelected,
                  ]}
                  onPress={() => handleOptionPress('pending', 'pending')}>
                  <Text style={styles.optionText}>Pending</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.option,
                    selectedOption === 'complete' && styles.optionSelected,
                  ]}
                  onPress={() => handleOptionPress('complete', 'complete')}>
                  <Text style={styles.optionText}>Completed</Text>
                </Pressable>
              </View>
              <View style={styles.modalButtons}>
                <Pressable style={styles.modalButton} onPress={handleOkPress}>
                  <Text style={styles.modalButtonText}>OK</Text>
                </Pressable>
                <Pressable style={styles.modalButton} onPress={closeModal}>
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  my: {
    fontSize: 18,
    fontWeight: 'Montserrat-SemiBold',
    margintop: 10,
    marginLeft: 10,
    color: 'black',
  },
  bookingItem: {
    backgroundColor: '#fff',

    elevation: 1,
    padding: 10,
    marginVertical: 1,
    margin: 10,
  },
  bookingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image3: {
    width: 60,
    height: 60,
    borderRadius: 30,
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
  down: {
    backgroundColor: 'orange',
    width: 15,
    borderRadius: 50,
    marginTop: 10,
    padding: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  optionContainer: {
    width: '100%',
    marginBottom: 20,
  },
  option: {
    padding: 15,
    borderRadius: 5,
    backgroundColor: '#f0f0f0',
    marginVertical: 5,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  optionSelected: {
    backgroundColor: '#FC9176',
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    color: '#FC9176',
  },
});

export default Booking1;
