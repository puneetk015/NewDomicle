

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/dist/Entypo';
import Icon2 from 'react-native-vector-icons/dist/MaterialIcons';
import HeaderBack from '../comman/HeaderBack';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import querystring from 'querystring';
import axios from 'axios';
import { showSuccessAlert, showFailedAlert } from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import { useLanguage } from '../contexts/LanguageContext';

const BusinessHours = () => {
  const { t } = useLanguage();
  const options = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [selectedChose, setSelectedChose] = useState([]);
  const [price, setPrice] = useState('');
  const [startDay, setStartDay] = useState('');
  const [endDay, setEndDay] = useState('');
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState({});

  // --- TIME PICKERS ---
  const showStartTimePicker = () => setStartTimePickerVisible(true);
  const hideStartTimePicker = () => setStartTimePickerVisible(false);
  const showEndTimePicker = () => setEndTimePickerVisible(true);
  const hideEndTimePicker = () => setEndTimePickerVisible(false);

  const handleConfirmStartTime = time => {
    setStartTime(time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    hideStartTimePicker();
  };

  const handleConfirmEndTime = time => {
    setEndTime(time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    hideEndTimePicker();
  };

  // --- OPTIONS ---
  const handleSelectOption = option => setSelectedOption(option);

  const handleConfirm = () => {
    if (inputValue === 'Start Day') setStartDay(selectedOption);
    else if (inputValue === 'End Day') setEndDay(selectedOption);
    setModalVisible(false);
  };

  const handleChosePress = message => {
    setSelectedChose(prevState =>
      prevState.includes(message)
        ? prevState.filter(item => item !== message)
        : [...prevState, message]
    );
  };

  // --- FETCH SCHEDULE ---
  const fetchProfileData = async () => {
    setLoading(true);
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

      console.log('User Details Response:', response.data);

      const fetchedSchedule = response.data?.data?.schedule || {};

      setSchedule(fetchedSchedule);

      // Pre-fill input fields
      setStartDay(fetchedSchedule.start_day || '');
      setEndDay(fetchedSchedule.end_day || '');
      setStartTime(fetchedSchedule.start_time || '');
      setEndTime(fetchedSchedule.end_time || '');
      setPrice(fetchedSchedule.hourly_rate || '');

      if (fetchedSchedule.week_end === 1) {
        setSelectedChose(['week']);
      }
    } catch (error) {
      console.log('Error fetching schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchProfileData();
    }
  }, [isFocused]);

  // --- SUBMIT ---
  const handleSubmit = async () => {
    if (!price || !startDay || !endDay || !startTime || !endTime) {
      showFailedAlert('Please fill in all fields.');
      return;
    }
    if (!selectedChose.includes('week')) {
      showFailedAlert('Please select "Week" before submitting.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        hourly_rate: price,
        start_day: startDay,
        end_day: endDay,
        start_time: startTime,
        end_time: endTime,
        week_end: 1,
      };

      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}updateSchedule`;

      console.log('Payload:', payload);

      const response = await axios.post(url, querystring.stringify(payload), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      console.log('Response:', response.data);

      if (response.data.status === 200) {
        showSuccessAlert(response.data.message);
        navigation.navigate('menu1');
      } else {
        showFailedAlert(response.data.message);
      }
    } catch (error) {
      console.log('Error updating schedule:', error);
      showFailedAlert('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // --- UI ---
  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.navigate('menu1')} />
      <Text style={styles.update}>{t('Update Schedule')}</Text>

      {/* Start Day */}
      <View>
        <Text style={styles.text}>{t('Start Day')}</Text>
        <Pressable
          style={styles.inputs}
          onPress={() => {
            setInputValue('Start Day');
            setModalVisible(true);
          }}>
          <Text style={styles.input}>{startDay || 'Select Day'}</Text>
          <View style={styles.iconContainer}>
            <Icon name="triangle-down" size={18} color="grey" />
          </View>
        </Pressable>
      </View>

      {/* End Day */}
      <View>
        <Text style={styles.text}>{t('End Day')}</Text>
        <Pressable
          style={styles.inputs}
          onPress={() => {
            setInputValue('End Day');
            setModalVisible(true);
          }}>
          <Text style={styles.input}>{endDay || 'Select Day'}</Text>
          <View style={styles.iconContainer}>
            <Icon name="triangle-down" size={18} color="grey" />
          </View>
        </Pressable>
      </View>

      {/* Start Time */}
      <View>
        <Text style={styles.text}>{t('Start Time')}</Text>
        <Pressable style={styles.inputsss} onPress={showStartTimePicker}>
          <Text style={styles.inputValue}>{startTime || 'Select Time'}</Text>
        </Pressable>
        <DateTimePickerModal
          isVisible={isStartTimePickerVisible}
          mode="time"
          onConfirm={handleConfirmStartTime}
          onCancel={hideStartTimePicker}
        />
      </View>

      {/* End Time */}
      <View>
        <Text style={styles.text}>{t('End Time')}</Text>
        <Pressable style={styles.inputsss} onPress={showEndTimePicker}>
          <Text style={styles.inputValue}>{endTime || 'Select Time'}</Text>
        </Pressable>
        <DateTimePickerModal
          isVisible={isEndTimePickerVisible}
          mode="time"
          onConfirm={handleConfirmEndTime}
          onCancel={hideEndTimePicker}
        />
      </View>

      {/* Price */}
      <View>
        <Text style={styles.text}>{t('Starting Price (USD)')}</Text>
        <TextInput
          style={styles.inputsss}
          placeholder="895"
          placeholderTextColor="black"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
        />
      </View>

      {/* Week Checkbox */}
      <View style={styles.containerss}>
        <TouchableOpacity
          style={styles.choseItem}
          onPress={() => handleChosePress('week')}>
          <Icon2
            name={
              selectedChose.includes('week')
                ? 'check-box'
                : 'check-box-outline-blank'
            }
            size={20}
            color="#FC9176"
          />
          <Text style={styles.choseText}>{t('Week')}</Text>
        </TouchableOpacity>
      </View>

      {/* Update Button */}
      <TouchableOpacity style={styles.buttonContainer} onPress={handleSubmit}>
        <LinearGradient
          colors={['#fd8b75', '#e8c574']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.buttonGradient}>
          <Text style={styles.button} allowFontScaling={false}>
            {t('Update')}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Day Selection Modal */}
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
                      selectedOption === option && styles.radioButtonSelected,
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
                <Text style={styles.modalButtonText}>{t('Cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={handleConfirm}>
                <Text style={styles.modalButtonText}>{t('OK')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default BusinessHours;




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 12,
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
  inputsss: {
    height: 35,
    borderColor: '#8c8d8f',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    marginLeft: 10,
    marginRight: 10,
    fontFamily: 'Montserrat-Regular',
    fontSize: 12,
    color: 'grey',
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
    borderWidth: 1,
    borderColor: 'grey',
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
  update: {
    fontSize: 17,
    color: 'black',
    margin: 10,
    fontFamily: 'Montserrat-SemiBold',
  },
  choseList: {
    justifyContent: 'center',
    width: '92%',
    marginVertical: 8,
    marginHorizontal: 10,
    marginLeft: 10,
    fontFamily: 'Montserrat',
  },
  choseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 15,
    fontFamily: 'Montserrat',
  },
  choseText: {
    color: 'black',
    fontSize: 14,
    marginLeft: 8,
    fontFamily: 'Montserrat-SemiBold',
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
    height: 40,
    width: 150,
  },
  button: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Montserrat-Regular',
    textAlign: 'center',
  },
  inputValue: {
    paddingTop: 10,
    color: 'grey',
  },
});
