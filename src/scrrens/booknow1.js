import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import HeaderBack from '../comman/HeaderBack';
import {useRoute, useNavigation} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LinearGradient from 'react-native-linear-gradient';
import querystring from 'querystring';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';

const booknow1 = () => {
  const route = useRoute();
  const {location, servicesType, latitude, longitude} = route.params;

  const navigation = useNavigation();
  const [categoryName, setCategoryName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [selectedValues, setSelectedValues] = useState({
    hire_type: '',
    emergency: '',
    location_type: '',
    amount: '10-15',
    professional_id: 0 || '',
    category_id: 0 || '',
    start_date: '',
    start_time: '',
    address: location || '',
    street: 'ds',
    apartment: '',
    description: '',
    latitude: latitude || '',
    longitude: longitude || '',
    type: 'quick',
  });

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  const locationOptions = ['Home', 'Business'];
  const statusOptions = ['Ready to hire', 'Planning and budgeting'];
  const emergencyOptions = ['Yes', 'No'];

  useEffect(() => {
    setSelectedValues(prevValues => ({
      ...prevValues,
      category_id: categoryId,
    }));
  }, [categoryId]);

  const handleSelectOption = option => {
    setSelectedValues(prevValues => ({
      ...prevValues,
      [activeDropdown]: option,
    }));
    setModalVisible(false);
  };

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);

  const handleConfirmDate = date => {
    const dateString = `${date.getFullYear()}-${
      date.getMonth() + 1
    }-${date.getDate()}`;

    setSelectedValues(prevValues => ({
      ...prevValues,
      start_date: dateString,
    }));
    hideDatePicker();
  };

  const showTimePicker = () => setTimePickerVisibility(true);
  const hideTimePicker = () => setTimePickerVisibility(false);

  const handleConfirmTime = time => {
    const timeString = `${time.getHours()}:${time.getMinutes()}`;

    setSelectedValues(prevValues => ({
      ...prevValues,
      start_time: timeString,
    }));
    hideTimePicker();
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        hire_type: selectedValues.hire_type,
        emergency: selectedValues.emergency,
        location_type: selectedValues.location_type,
        amount: selectedValues.amount,
        professional_id: selectedValues.professional_id,
        category_id: selectedValues.category_id,
        start_date: selectedValues.start_date,
        start_time: selectedValues.start_time,
        address: selectedValues.address,
        street: selectedValues.street,
        apartment: selectedValues.apartment,
        description: selectedValues.description,
        latitude: selectedValues.latitude,
        longitude: selectedValues.longitude,
        type: selectedValues.type,
      };

      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}request-a-professional`;
      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        navigation.navigate('thankyou');
        showSuccessAlert(response.data.message);
      } else {
        showFailedAlert(response.data.message);
      }
    } catch (error) {
      console.error('Error:', error);
      showFailedAlert(error.response?.data?.message || 'An error occurred');
    }
  };

  const getOptions = () => {
    switch (activeDropdown) {
      case 'location_type':
        return locationOptions;
      case 'hire_type':
        return statusOptions;
      case 'emergency':
        return emergencyOptions;
      default:
        return [];
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <View>
        <Text style={styles.first}>Request an Expert</Text>
        <Text style={styles.serv}>Service</Text>
        <Text style={styles.ton}>{servicesType}</Text>

        <Text style={styles.servs}>What kind of location is this?</Text>
        <Pressable
          style={styles.inputs}
          onPress={() => {
            setActiveDropdown('location_type');
            setModalVisible(true);
          }}>
          <Text style={styles.input}>
            {selectedValues.location_type || 'Select an option'}
          </Text>
          <View style={styles.iconContainer}>
            <Icon name="triangle-down" size={14} color="grey" />
          </View>
        </Pressable>

        <Text style={styles.servs}>
          Choose the appropriate status of this project
        </Text>
        <Pressable
          style={styles.inputs}
          onPress={() => {
            setActiveDropdown('hire_type');
            setModalVisible(true);
          }}>
          <Text style={styles.input}>
            {selectedValues.hire_type || 'Select an option'}
          </Text>
          <View style={styles.iconContainer}>
            <Icon name="triangle-down" size={14} color="grey" />
          </View>
        </Pressable>

        <Text style={styles.servs}>Is this an emergency?</Text>
        <Pressable
          style={styles.inputs}
          onPress={() => {
            setActiveDropdown('emergency');
            setModalVisible(true);
          }}>
          <Text style={styles.input}>
            {selectedValues.emergency || 'Select an option'}
          </Text>
          <View style={styles.iconContainer}>
            <Icon name="triangle-down" size={14} color="grey" />
          </View>
        </Pressable>

        <Text style={styles.servs}>Date</Text>
        <Pressable style={styles.inputsss} onPress={showDatePicker}>
          <Text style={styles.inputValue}>
            {selectedValues.start_date || 'Select Date'}
          </Text>
        </Pressable>
        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="date"
          onConfirm={handleConfirmDate}
          onCancel={hideDatePicker}
        />

        <Text style={styles.servs}>Time</Text>
        <Pressable style={styles.inputsss} onPress={showTimePicker}>
          <Text style={styles.inputValue}>
            {selectedValues.start_time || 'Select Time'}
          </Text>
        </Pressable>
        <DateTimePickerModal
          isVisible={isTimePickerVisible}
          mode="time"
          onConfirm={handleConfirmTime}
          onCancel={hideTimePicker}
        />

        <Text style={styles.servs}>Address</Text>
        <Text style={styles.ton}>{location}</Text>
        <Text style={styles.servs}>Job Description</Text>
        <TextInput
          style={styles.tons}
          value={selectedValues.description}
          onChangeText={text =>
            setSelectedValues(prevValues => ({
              ...prevValues,
              description: text,
            }))
          }
          multiline
        />

        <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
          <LinearGradient
            colors={['#fd8b75', '#e8c574']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.buttonGradient}>
            <Text style={styles.button} allowFontScaling={false}>
              Submit
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <Modal
        transparent={true}
        animationType="slide"
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {getOptions().map((option, index) => (
              <Pressable
                key={index}
                style={styles.modalOption}
                onPress={() => handleSelectOption(option)}>
                <View style={styles.radioContainer}>
                  <View
                    style={[
                      styles.radioButton,
                      selectedValues[activeDropdown] === option &&
                        styles.radioButtonSelected,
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
                onPress={() => {
                  handleSelectOption(selectedValues[activeDropdown]);
                }}>
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default booknow1;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  first: {
    margin: 5,
    color: 'black',
    fontFamily: 'Montserrat-SemiBold',
  },
  serv: {
    marginLeft: 10,
    color: 'black',
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  servs: {
    marginTop: 10,
    marginLeft: 10,
    color: 'black',
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  inputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    backgroundColor: '#fff',
    height: 30,
    borderWidth: 0.5,
    borderColor: 'grey',
  },
  input: {
    color: 'grey',
    fontSize: 12,
    fontFamily: 'Montserrat-Light',
    paddingLeft: 10,
    paddingRight: 40,
  },
  ton: {
    color: 'grey',
    fontSize: 13,
    fontFamily: 'Montserrat-Light',
    borderWidth: 0.5,
    marginHorizontal: 10,
    height: 30,
    padding: 8,
    borderColor: 'grey',
  },
  tons: {
    borderWidth: 0.5,
    borderColor: 'grey',
    marginLeft: 10,
    marginRight: 10,
    height: 100,
    paddingLeft: 10,

    textAlignVertical: 'top',
  },
  iconContainer: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{translateY: -10}],
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputsss: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    backgroundColor: '#fff',
    height: 30,
    borderWidth: 0.5,
    borderColor: 'grey',
  },
  inputValue: {
    color: 'grey',
    fontSize: 12,
    fontFamily: 'Montserrat-Light',
    paddingLeft: 10,
    paddingRight: 40,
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
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Montserrat-Light',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 20,
    marginLeft: 15,
  },
  buttonGradient: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    height: 35,
    width: 80,
  },
  button: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    textAlign: 'center',
  },
});
