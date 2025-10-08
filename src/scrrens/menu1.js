import {StyleSheet, Text, View, TouchableOpacity, Modal} from 'react-native';
import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon2 from 'react-native-vector-icons/MaterialIcons';
import Icon3 from 'react-native-vector-icons/Feather';
import Icon4 from 'react-native-vector-icons/FontAwesome6';
import Icon5 from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeaderBack from '../comman/HeaderBack';
import API_BASE_URL from '../comman/baseurl';
import {useLanguage} from '../contexts/LanguageContext';
import {showSuccessAlert} from '../helper/tostify';
import {showFailedAlert} from '../helper/tostify';

const Menu1 = () => {
  const navigation = useNavigation();
  const {t} = useLanguage();
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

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

  const Delete = async () => {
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
        showSuccessAlert('Expert Delete Successfully');
        navigation.replace('signin');
      }
    } catch (error) {
      showFailedAlert('Error: something went wrong');
    } finally {
      setDeleteModalVisible(false);
    }
  };

  const menuItems = [
    {
      icon: <Icon1 name="account" size={20} color="#FC9176" />, 
      label: t('Profile'),
      route: 'form1',
    },
    {
      icon: <Icon4 name="check-double" size={20} color="grey" />, 
      label: t('Active Account'),
      route: 'payment1',
    },
    {
      icon: <Icon1 name="timer-sand-complete" size={20} color="grey" />, 
      label: t('Business Hours'),
      route: 'businessHours',
    },
    {
      icon: <Icon1 name="credit-card-outline" size={20} color="grey" />, 
      label: t('Wallet'),
      route: 'walt',
    },
    {
      icon: <Icon2 name="contact-support" size={20} color="grey" />, 
      label: t('Support'),
      route: 'support',
    },
    {
      icon: <Icon5 name="mail-outline" size={20} color="grey" />, 
      label: t('Inbox'),
      route: 'expertinbox',
    },
    {
      icon: <Icon3 name="settings" size={20} color="grey" />, 
      label: t('Setting'),
      route: 'setting',
    },
    {
      icon: <Icon1 name="delete" size={20} color="grey" />, 
      label: t('Delete'),
      action: () => setDeleteModalVisible(true),
    },
    {
      icon: <Icon1 name="logout" size={18} color="#6e6e6b" />, 
      label: t('Logout'),
      action: confirmLogout,
    },
  ];

  return (
    <View style={styles.container}>
      <HeaderBack />
      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.menuItem}
          onPress={item.action ? item.action : () => navigation.navigate(item.route)}>
          <View style={styles.iconWrapper}>{item.icon}</View>
          <Text style={styles.menuText} allowFontScaling={false}>{item.label}</Text>
        </TouchableOpacity>
      ))}

      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={handleCancelLogout}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>Are you sure you want to logout?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancelLogout}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmLogout}>
                <Text style={styles.buttonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        transparent={true}
        visible={deleteModalVisible}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalText}>Are you sure you want to delete your account?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={Delete}>
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Menu1;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
    marginHorizontal: 10,
  },
  iconWrapper: {
    width: 40,
    alignItems: 'center',
  },
  menuText: {
    color: '#333',
    fontSize: 16,
    fontFamily: 'Montserrat-Medium',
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
