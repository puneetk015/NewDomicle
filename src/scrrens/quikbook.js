import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import HeaderBack from '../comman/HeaderBack';
import {useNavigation} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import {launchImageLibrary} from 'react-native-image-picker';

const Quikbook = ({route}) => {
  useEffect(() => {
    console.log('Full Route Object:', route);
    console.log('Route Params:', route.params);
  }, [route]);

  const {item} = route.params || {};
  const {location, servicesType, latitude, longitude, professional_id, id} =
    route.params;
  const cateId = id;
  console.log('@@@', cateId);

  const navigation = useNavigation();
  const [categoryName, setCategoryName] = useState('');
  const [userId, setUserId] = useState(null);
  const [categoryId, setCategoryId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);

  const [selectedValues, setSelectedValues] = useState({
    hire_type: '',
    emergency: '',
    location_type: '',
    amount: 10,
    professional_id: userId,
    category_id: 321 || '13',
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
    if (item && Array.isArray(item.category) && item.category.length > 0) {
      const firstCategory = item.category[0];
      const name = firstCategory.name;
      const id = firstCategory.id;
      setCategoryId(id);
      setCategoryName(name);
    }
  }, [item]);

  useEffect(() => {
    const checkUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const parsedData = JSON.parse(userData);
          const userIdFromStorage = parsedData?.data?.user_id;
          setUserId(userIdFromStorage);
        }
      } catch (error) {
        console.error('Error fetching userData:', error);
      }
    };

    checkUserData();
  }, []);

  useEffect(() => {
    setSelectedValues(prevValues => ({
      ...prevValues,
      professional_id: userId,
    }));
  }, [userId]);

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

  // Pick multiple images
  const pickImages = () => {
    const options = {
      mediaType: 'photo',
      selectionLimit: 0, // 0 = unlimited
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorMessage) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else {
        const assets = response.assets || [];
        setSelectedImages(prev => [...prev, ...assets]);
      }
    });
  };

  const handleSubmit = async () => {
    try {
      if (!selectedValues.description) {
        showFailedAlert('Please select the booking description.');
        return;
      }
      setLoading(true);

      // FormData create
      const formData = new FormData();
      formData.append('hire_type', selectedValues.hire_type);
      formData.append('emergency', selectedValues.emergency);
      formData.append('location_type', selectedValues.location_type);
      formData.append('amount', selectedValues.amount);
      formData.append('professional_id', selectedValues.professional_id);
      formData.append('category_id', cateId);
      formData.append('start_date', selectedValues.start_date);
      formData.append('start_time', selectedValues.start_time);
      formData.append('address', selectedValues.address);
      formData.append('street', selectedValues.street);
      formData.append('apartment', selectedValues.apartment);
      formData.append('description', selectedValues.description);
      formData.append('latitude', selectedValues.latitude);
      formData.append('longitude', selectedValues.longitude);
      formData.append('type', selectedValues.type);

      // Images add
      selectedImages.forEach((img, index) => {
        formData.append('images[]', {
          uri: img.uri,
          name: img.fileName || `image_${index}.jpg`,
          type: img.type || 'image/jpeg',
        });
      });

      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}request-a-professional`;

      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        navigation.navigate('thankyou');
        showSuccessAlert(response.data.message);
      } else {
        showFailedAlert(response.data.message);
      }
    } catch (err) {
      console.error('Error:', JSON.stringify(err?.response));
      const errorMessage = err.response?.data?.message || 'An error occurred';
      showFailedAlert(errorMessage);
    } finally {
      setLoading(false);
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
      <ScrollView>
        <View>
          <Text style={styles.first}>Request an Expert</Text>
          <Text style={styles.serv}>Service</Text>
          <Text style={styles.ton}>{servicesType}</Text>

          {/* Location */}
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

          {/* Hire Type */}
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

          {/* Emergency */}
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

          {/* Date */}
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

          {/* Time */}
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

          {/* Address */}
          <Text style={styles.servs}>Address</Text>
          <Text style={styles.ton}>{selectedValues.address}</Text>

          {/* Job Description */}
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
          />

          {/* Image Upload */}
          <Text style={styles.servs}>Upload Images</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={pickImages}>
            <Text style={{color: 'grey',textAlign:'center'}}>Pick Images</Text>
          </TouchableOpacity>
          <ScrollView horizontal>
            {selectedImages.map((img, index) => (
              <Image
                key={index}
                source={{uri: img.uri}}
                style={{
                  width: 80,
                  height: 80,
                  margin: 5,
                  borderRadius: 5,
                }}
              />
            ))}
          </ScrollView>

          {/* Submit */}
          <TouchableOpacity
            style={styles.buttonContainer}
            onPress={handleSubmit}>
            <LinearGradient
              colors={['#fd8b75', '#e8c574']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={styles.buttonGradient}>
              <Text style={styles.button}>Submit</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Modal for Options */}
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
            </View>
          </View>
        </Modal>
      </ScrollView>
      <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default Quikbook;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  first: {margin: 5, color: 'black', fontFamily: 'Montserrat-SemiBold'},
  serv: {marginLeft: 10, color: 'black', fontSize: 14, fontFamily: 'Montserrat-Medium'},
  servs: {marginTop: 10, marginLeft: 10, color: 'black', fontSize: 14, fontFamily: 'Montserrat-Medium'},
  inputs: {flexDirection: 'row', alignItems: 'center', marginHorizontal: 8, backgroundColor: '#fff', height: 35, borderWidth: 0.5, borderColor: 'grey'},
  input: {color: 'grey', fontSize: 12, fontFamily: 'Montserrat-Light', paddingLeft: 10, paddingRight: 40},
  ton: {color: 'grey', fontSize: 13, fontFamily: 'Montserrat-Light', borderWidth: 0.5, marginHorizontal: 10, height: 35, padding: 8, borderColor: 'grey'},
  tons: {borderWidth: 0.5, borderColor: 'grey', marginLeft: 10, marginRight: 10, height: 100, paddingLeft: 10, color: 'grey', fontSize: 13, fontFamily: 'Montserrat-Light', textAlignVertical: 'top'},
  iconContainer: {position: 'absolute', right: 10, top: '50%', transform: [{translateY: -10}], justifyContent: 'center', alignItems: 'center'},
  inputsss: {flexDirection: 'row', alignItems: 'center', marginHorizontal: 8, backgroundColor: '#fff', height: 30, borderWidth: 0.5, borderColor: 'grey'},
  inputValue: {color: 'grey', fontSize: 12, fontFamily: 'Montserrat-Light', paddingLeft: 10, paddingRight: 40},
  modalContainer: {flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)'},
  modalContent: {width: '80%', backgroundColor: '#fff', borderRadius: 10, padding: 20},
  modalOption: {paddingVertical: 10, flexDirection: 'row', alignItems: 'center'},
  radioContainer: {flexDirection: 'row', alignItems: 'center'},
  radioButton: {width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#ccc', marginRight: 10},
  radioButtonSelected: {backgroundColor: '#FC9176', borderColor: '#FC9176'},
  modalOptionText: {fontSize: 16, fontFamily: 'Montserrat-Light', color: '#333'},
  buttonContainer: {width: '100%', marginTop: 20, marginLeft: 15,marginBottom:30},
  buttonGradient: {justifyContent: 'center', alignItems: 'center', borderRadius: 5, height: 35, width: 80},
  button: {color: 'black', fontSize: 14, fontFamily: 'Montserrat-Regular', textAlign: 'center'},
  uploadBtn: {margin: 10,color: 'grey', padding: 10, backgroundColor: '#FFF',borderWidth:0.5,borderColor:'grey', borderRadius: 5, alignItems: 'center', width: 80},
});
