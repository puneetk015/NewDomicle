import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  ImageBackground,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/dist/Entypo';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import querystring from 'querystring';
import axios from 'axios';
import {showSuccessAlert} from '../helper/tostify';
import {showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import {useLanguage} from '../contexts/LanguageContext';

const Support = () => {
  const {t} = useLanguage();
  const options = [
    'Account',
    'Health,Safety,or legal...',
    'Bookings',
    'payments',
    'Domicile stress-free p...',
    'Membership cancelati..',
    'Troubleshoting',
  ];
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedValue, setSelectedValue] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSelectOption = option => {
    setSelectedValue(option);
  };

  const handleConfirm = () => {
    setInputValue(selectedValue);
    setModalVisible(false);
  };

  const handleSubmit = async () => {
    const errors = {};

    if (!inputValue.trim()) {
      errors.title = 'Title is required';
    }
    if (!description.trim()) {
      errors.description = 'Description is required';
    }

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      showFailedAlert('Please fill all required fields.');
      return;
    }
    setLoading(true);
    try {
      const playload = {
        title: inputValue,
        description: description,
      };

      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      // const url = `${API_BASE_URL}saveSupportQuerie`;
      const url = `https://domicileready.com/api/saveSupportQueries`;
      const response = await axios.post(url, querystring.stringify(playload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.status === 200) {
        navigation.goBack();
        showSuccessAlert(response.data.message);
      }
      // if (response.data.status === 422) {
      // } else {
      //   console.warn('Unexpected status code:', response.status);
      //   console.log('time difjd========');
      //   showFailedAlert(response.data.message);
      // }
    } catch (error) {
      if (error.response) {
        console.error(
          'Error response data:',
          error.response.data.message?.email,
        );
        const errorMessage =
          error.response.data.message?.email || 'An error occurred';
        showFailedAlert(errorMessage);
        console.error('Error response status:', error.response.data.message);
      } else if (error.request) {
        console.error('Error request:', error.request);
      } else {
        console.error('Error message:', error.message);
      }
      console.error('Error config:', error.config);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <View>
        <Text style={styles.text}>{t('Title')}</Text>
      </View>
      <Pressable style={styles.inputs} onPress={() => setModalVisible(true)}>
        <Text style={[styles.input, !inputValue && styles.placeholder]}>
          {inputValue || 'How do you troubleshoot an issue'}
        </Text>

        <View style={styles.iconContainer}>
          <Icon name="triangle-down" size={20} color="#FC9176" />
        </View>
      </Pressable>

      <Text style={styles.text}>{t('Description')}</Text>
      <TextInput
        value={description}
        onChangeText={text => setDescription(text)}
        allowFontScaling={false}
        style={styles.inp}
      />
      <View>
        <ImageBackground
          source={require('../assests/images/support.png')}
          style={styles.backgroundImage}>
          <View
            style={{
              flex: 1,
              // justifyContent: 'flex-start',
              alignItems: 'flex-start',
              paddingTop: 20,
            }}>
            <TouchableOpacity onPress={handleSubmit}>
              <LinearGradient
                colors={['#fd8b75', '#e8c574']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  width: 'auto',
                  borderRadius: 5,
                  marginLeft: 10,
                }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: 'white',
                    fontFamily: 'Montserrat-SemiBold',
                    marginLeft: 5,
                  }}
                  allowFontScaling={false}>
                  {t('Submit')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </View>
      <Modal
        transparent={true}
        animationType="slide"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {options.map((option, index) => (
              <Pressable
                key={index}
                style={styles.modalOption}
                onPress={() => handleSelectOption(option)}>
                <View style={styles.radioContainer}>
                  <View
                    style={[
                      styles.radioButton,
                      selectedValue === option && styles.radioButtonSelected,
                    ]}
                  />
                  <Text style={styles.modalOptionText}>{option}</Text>
                </View>
              </Pressable>
            ))}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={handleConfirm}>
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default Support;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  text: {
    fontSize: 13,
    fontFamily: 'Montserrat-bold',
    color: 'black',
    marginLeft: 10,
    marginTop: 10,
    marginBottom: 3,
  },
  input: {
    color: 'grey',
    fontSize: 12,
    fontFamily: 'Montserrat-Light',
    paddingLeft: 10,
    paddingRight: 40,
  },
  iconContainer: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{translateY: -10}],
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    marginRight: 8,
    backgroundColor: '#fff',
    height: 35,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
  },
  modalOption: {
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 10,
  },
  radioButtonSelected: {
    backgroundColor: '#FC9176',
    borderColor: '#FC9176',
  },
  modalOptionText: {
    fontSize: 16,
    fontFamily: 'Montserrat-Light',
    color: '#333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 5,
  },
  cancelButton: {
    backgroundColor: '#ddd',
    marginRight: 5,
  },
  okButton: {
    backgroundColor: '#FC9176',
    marginLeft: 5,
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
      width: '80%',
      backgroundColor: '#fff',
      borderRadius: 10,
      padding: 20,
    },
    modalOption: {
      paddingVertical: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    radioContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: '#ccc',
      marginRight: 10,
    },
    radioButtonSelected: {
      backgroundColor: '#FC9176',
      borderColor: '#FC9176',
    },
    modalOptionText: {
      fontSize: 16,
      fontFamily: 'Montserrat-Light',
      color: '#333',
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 10,
    },
    modalButton: {
      flex: 1,
      padding: 10,
      alignItems: 'center',
      borderRadius: 5,
    },
    cancelButton: {
      backgroundColor: '#ddd',
      marginRight: 5,
    },
    okButton: {
      backgroundColor: '#FC9176',
      marginLeft: 5,
    },
    modalButtonText: {
      color: '#fff',
      fontSize: 16,
      fontFamily: 'Montserrat-Light',
    },
    inp: {
      marginRight: 8,
      marginLeft: 8,
      height: 130,
      backgroundColor: '#fff',
      width: '95%',
    },
    backgroundImage: {
      width: '100%',
      height: '70%',
      marginLeft: 50,
    },
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Montserrat-Light',
  },
  inp: {
    marginRight: 8,
    marginLeft: 8,
    height: 130,
    backgroundColor: '#fff',
    width: '95%',
    textAlignVertical: 'top',
    paddingLeft: 5,
    paddingTop: 2,
    color: 'black',
  },
  backgroundImage: {
    width: '100%',
    height: '70%',
  },
  placeholder: {
    color: 'black', // Placeholder text color
  },
});
