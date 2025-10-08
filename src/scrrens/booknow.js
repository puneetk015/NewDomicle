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
import {useRoute, useNavigation} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import {showSuccessAlert, showFailedAlert} from '../helper/tostify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import {launchImageLibrary} from 'react-native-image-picker';

const BookNow = () => {
  const route = useRoute();
  const {item} = route.params || {};
  const navigation = useNavigation();

  const [loading, setLoading] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]); // images state

  const [selectedValues, setSelectedValues] = useState({
    hire_type: '',
    emergency: '',
    location_type: '',
    amount: '10-15',
    professional_id: item?.user_id || '',
    category_id: categoryId || '',
    start_date: '',
    start_time: '',
    address: item?.address || '',
    street: 'ds',
    apartment: '',
    description: '',
    latitude: item?.latitude || '',
    longitude: item?.longitude || '',
    type: 'normal',
  });

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);

  const locationOptions = ['Home', 'Business'];
  const statusOptions = ['Ready to hire', 'Planning and budgeting'];
  const emergencyOptions = ['Yes', 'No'];

  useEffect(() => {
    if (item && Array.isArray(item.category) && item.category.length > 0) {
      const firstCategory = item.category[0];
      setCategoryId(firstCategory.id);
      setCategoryName(firstCategory.name);
    }
  }, [item]);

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

  // 📌 Image Picker
  const pickImages = () => {
    const options = {
      mediaType: 'photo',
      selectionLimit: 0, // multiple select
    };
    launchImageLibrary(options, response => {
      if (!response.didCancel && !response.errorMessage) {
        const assets = response.assets || [];
        setSelectedImages(prev => [...prev, ...assets]);
      }
    });
  };

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);
  const handleConfirmDate = date => {
    const dateString = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    setSelectedValues(prevValues => ({...prevValues, start_date: dateString}));
    hideDatePicker();
  };

  const showTimePicker = () => setTimePickerVisibility(true);
  const hideTimePicker = () => setTimePickerVisibility(false);
  const handleConfirmTime = time => {
    const timeString = `${time.getHours()}:${time.getMinutes()}`;
    setSelectedValues(prevValues => ({...prevValues, start_time: timeString}));
    hideTimePicker();
  };

  // 📌 Submit with FormData + images[]
  const handleSubmit = async () => {
    try {
      setLoading(true);

      const requiredFields = [
        'hire_type',
        'emergency',
        'location_type',
        'amount',
        'start_date',
        'start_time',
        'address',
        'description',
      ];
      for (let field of requiredFields) {
        if (!selectedValues[field]) {
          showFailedAlert(`Please fill in the ${field.replace('_', ' ')} field.`);
          setLoading(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append('hire_type', selectedValues.hire_type);
      formData.append('emergency', selectedValues.emergency);
      formData.append('location_type', selectedValues.location_type);
      formData.append('amount', selectedValues.amount);
      formData.append('professional_id', selectedValues.professional_id);
      formData.append('category_id', selectedValues.category_id);
      formData.append('start_date', selectedValues.start_date);
      formData.append('start_time', selectedValues.start_time);
      formData.append('address', selectedValues.address);
      formData.append('street', selectedValues.street);
      formData.append('apartment', selectedValues.apartment);
      formData.append('description', selectedValues.description);
      formData.append('latitude', selectedValues.latitude);
      formData.append('longitude', selectedValues.longitude);
      formData.append('type', selectedValues.type);

      // 📌 append multiple images
      selectedImages.forEach((img, index) => {
        formData.append('images[]', {
          uri: img.uri,
          name: img.fileName || `image_${index}.jpg`,
          type: img.type || 'image/jpeg',
        });
      });
      console.log('@@',formData,'23333')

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
      {loading && <Loader />}
      <HeaderBack onPress={() => navigation.goBack()} />
      <ScrollView>
        <View>
          <Text style={styles.first}>Request an Expert</Text>
          <Text style={styles.serv}>Service</Text>
          <Text style={styles.ton}>{categoryName}</Text>

          {/* Dropdowns */}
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

          <Text style={styles.servs}>Choose the appropriate status of this project</Text>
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

          {/* Date & Time */}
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

          {/* Address + Description */}
          <Text style={styles.servs}>Address</Text>
          <Text style={styles.ton}>{selectedValues.address}</Text>

          <Text style={styles.servs}>Job Description</Text>
          <TextInput
            style={styles.tons}
            value={selectedValues.description}
            allowFontScaling={false}
            onChangeText={text =>
              setSelectedValues(prevValues => ({
                ...prevValues,
                description: text,
              }))
            }
          />

          {/* 📌 Pick Images */}
          <Text style={styles.servs}>Upload Images</Text>
          <TouchableOpacity
            style={{
              margin: 10,
              padding: 10,
              backgroundColor: '#FFF',
              borderWidth:0.5,
              borderColor:"black",
              borderRadius: 5,
              alignSelf: 'flex-start',
              width:80
            }}
            onPress={pickImages}>
            <Text style={{color: 'grey',textAlign:'center'}}>Pick Images</Text>
          </TouchableOpacity>

          <ScrollView horizontal>
            {selectedImages.map((img, index) => (
              <Image
                key={index}
                source={{uri: img.uri}}
                style={{width: 80, height: 80, margin: 5, borderRadius: 5}}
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
              <Text style={styles.button} allowFontScaling={false}>
                Submit
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Modal for Dropdown */}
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
    </View>
  );
};

export default BookNow;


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
    height: 35,
    borderWidth: 0.5,
    borderColor: 'grey',
  },
  input: {
    color: 'grey',
    fontSize: 12,
    fontFamily: 'Montserrat-Medium',
    paddingLeft: 10,
    paddingRight: 40,
  },
  ton: {
    color: 'grey',
    fontSize: 13,
    fontFamily: 'Montserrat-Medium',
    borderWidth: 0.5,
    marginHorizontal: 10,
    height: 35,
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
    color: 'grey',
    fontSize: 13,
    fontFamily: 'Montserrat-Medium',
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
    height: 35,
    borderWidth: 0.5,
    borderColor: 'grey',
  },
  inputValue: {
    color: 'grey',
    fontSize: 12,
    fontFamily: 'Montserrat-Medium',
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
  // modalButtonText: {
  //   color: '#fff',
  //   fontSize: 16,
  //   fontFamily: 'Montserrat-Light',
  // },
  buttonContainer: {
    width: '100%',
    marginTop: 20,
    marginLeft: 15,
    marginBottom:30
  },
  buttonGradient: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    height: 35,
    width: 80,
  },
  button: {
    color: 'black',
    fontSize: 14,
    fontFamily: 'Montserrat-Regular',
    textAlign: 'center',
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
    color: 'grey',
  },
});
