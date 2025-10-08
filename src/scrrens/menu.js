import {StyleSheet, Text, View, TouchableOpacity, Modal} from 'react-native';
import React, {useEffect, useState} from 'react';
import Icon from 'react-native-vector-icons/dist/Entypo';
import {useNavigation} from '@react-navigation/native';
import Icon1 from 'react-native-vector-icons/dist/MaterialCommunityIcons';
import Icon2 from 'react-native-vector-icons/dist/MaterialIcons';
import Icon3 from 'react-native-vector-icons/dist/Feather';
import Loader from '../helper/Loader'; // Ensure Loader is defined in this path
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import HeaderBack from '../comman/HeaderBack';
import {useLanguage} from '../contexts/LanguageContext';
import {showSuccessAlert} from '../helper/tostify';
import {showFailedAlert} from '../helper/tostify';

const Menu = () => {
  // Renamed to Menu for React component convention
  const {t} = useLanguage();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [profileData, setProfileData] = useState({
    amount: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userData');
      navigation.navigate('signin');
      showSuccessAlert('Logout Successfully');
    } catch (error) {
      console.error('Failed to clear AsyncStorage or navigate:', error);
    }
  };

  const confirmLogout = () => {
    setModalVisible(true);
  };

  const handleConfirmLogout = () => {
    setModalVisible(false);
    handleLogout();
  };

  const handleCancelLogout = () => {
    setModalVisible(false);
  };

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null); // Reset error state
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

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

      setProfileData(response.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Error fetching data.');
    } finally {
      setLoading(false);
    }
  };

  const Delete = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}delete-account`;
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

      if (response.status === 200) {
        showSuccessAlert('User Delete Successfully');
        navigation.replace('signin');
      }
    } catch (error) {
      showFailedAlert('some issues for this api');
      setError('Error sdasa');
    } finally {
      setLoading(false);
    }
  };

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const confirmDelete = () => {
    setDeleteModalVisible(true);
  };

  const handleCancelDelete = () => {
    setDeleteModalVisible(false);
  };

  const handleConfirmDelete = () => {
    setDeleteModalVisible(false);
    Delete(); // Call the Delete function
  };
  useEffect(() => {
    fetchProfileData();
  }, []);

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
      <HeaderBack />
      <TouchableOpacity onPress={() => navigation.navigate('form')}>
        <View style={styles.camman}>
          <Icon1 name="account" size={20} color="#FC9176" style={styles.edit} />
          <Text style={styles.naam} allowFontScaling={false}>
            {t('Profile')}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('booking')}>
        <View style={styles.camman}>
          <Icon1
            name="calendar-range-outline"
            size={18}
            color="grey"
            style={styles.edit}
          />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('My Bookings')}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('wallet')}>
        <View style={styles.camman}>
          <Icon1
            name="credit-card-outline"
            size={18}
            color="grey"
            style={styles.edit}
          />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Wallet')}
          </Text>
          <Text style={styles.price} allowFontScaling={false}>
            {t('Balance:')}
            {profileData.wallet || '0'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('support')}>
        <View style={styles.camman}>
          <Icon2
            name="contact-support"
            size={18}
            color="grey"
            style={styles.edit}
          />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Support')}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('setting')}>
        <View style={styles.camman}>
          <Icon3 name="settings" size={18} color="grey" style={styles.edit} />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Setting')}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={confirmDelete}>
        <View style={styles.camman}>
          <Icon1 name="delete" size={18} color="grey" style={styles.edit} />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Delete')}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={confirmLogout}>
        <View style={styles.camman}>
          <Icon1 name="logout" size={18} color="#6e6e6b" />
          <Text style={styles.naams} allowFontScaling={false}>
            {t('Logout')}
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={handleCancelLogout}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to logout?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelLogout}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmLogout}>
                <Text style={styles.buttonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* delte */}

      <Modal
        transparent={true}
        visible={deleteModalVisible}
        animationType="fade"
        onRequestClose={handleCancelDelete}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>
              Are you sure you want to delete your account?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelDelete}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmDelete}>
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Menu;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  camman: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginTop: 10,
    borderBottomColor: 'grey',
    borderBottomWidth: 1,
    padding: 10,
    paddingHorizontal: 20,
    gap: 20,
    fontFamily: 'Montserrat',
  },
  edit: {
    // paddingHorizontal: 20,
    // paddingBottom: 10,
    fontFamily: 'Montserrat',
  },
  naam: {
    color: '#FC9176',
    // paddingHorizontal: 15,
    fontSize: 15,
    // paddingBottom: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  naams: {
    color: 'black',
    // paddingHorizontal: 15,
    fontSize: 15,
    // paddingBottom: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  price: {
    color: '#FC9176',
    fontSize: 15,
    paddingHorizontal: 60,
    fontFamily: 'Montserrat-SemiBold',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    width: 300,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
  },
  modalText: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
    backgroundColor: '#d3d3d3',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    marginLeft: 10,
    backgroundColor: '#f5bc42',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
});
