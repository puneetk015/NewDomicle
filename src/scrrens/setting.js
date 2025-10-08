import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking,
  Modal,
} from 'react-native';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import Icon1 from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon2 from 'react-native-vector-icons/MaterialIcons';
import Icon3 from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {showSuccessAlert} from '../helper/tostify';
import {useLanguage} from '../contexts/LanguageContext';

const Setting = () => {
  const {t} = useLanguage();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);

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

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />

      <TouchableOpacity
        onPress={() =>
          Linking.openURL(
            'https://domicileready.com/terms-conditions#ChildVerticalTab_12',
          )
        }
        style={styles.option}>
        <Icon3 name="printer" size={24} color="#6e6e6b" />
        <Text style={styles.optionText}>{t('Terms and Condition')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() =>
          Linking.openURL(
            'https://domicileready.com/privacy-policy#ChildVerticalTab_11',
          )
        }
        style={styles.option}>
        <Icon2 name="local-offer" size={24} color="#6e6e6b" />
        <Text style={styles.optionText}>{t('Privacy Policy')}</Text>
      </TouchableOpacity>

      {/* <TouchableOpacity onPress={confirmLogout} style={styles.option}>
        <Icon1 name="logout" size={24} color="#6e6e6b" />
        <Text style={styles.optionText}>{t('Logout')}</Text>
      </TouchableOpacity> */}

      {/* <Modal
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
      </Modal> */}
    </View>
  );
};

export default Setting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 17,
    color: '#333',
    marginLeft: 20,
    fontFamily: 'Montserrat-SemiBold',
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
