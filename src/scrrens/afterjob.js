import React, {useState,useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import HeaderBack from '../comman/HeaderBack';
import Icon from 'react-native-vector-icons/Entypo';
import Icon1 from 'react-native-vector-icons/FontAwesome';
import Icon2 from 'react-native-vector-icons/MaterialCommunityIcons';
import Icon3 from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import {launchImageLibrary} from 'react-native-image-picker';
import {useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';
import Loader from '../helper/Loader';
import MapView, {Marker} from 'react-native-maps';
import { CLIENT_RENEG_LIMIT } from 'tls';

const afterjob = () => {
  const navigation = useNavigation();
  const [beforeJobImage, setBeforeJobImage] = useState(null);
  const [duringJobImage, setDuringJobImage] = useState(null);
  const [afterJobImage, setAfterJobImage] = useState(null);
  const [laborCost, setLaborCost] = useState('');
  const [materialCost, setMaterialCost] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [remark, setRemark] = useState('');
     const [loading, setLoading] = useState(false);
  const route = useRoute();

  const {bookingItem} = route.params;
  console.log('~~~~~~~~~~~~~~~~~',bookingItem,)
const ButtonDisabled = bookingItem.status === 'customer_verify';
    useEffect(() => {
    if (bookingItem) {
      setBeforeJobImage(bookingItem.before_job_image_url || null);
      setDuringJobImage(bookingItem.during_job_image_url || null);
      setAfterJobImage(bookingItem.after_job_image_url || null);
      setLaborCost(bookingItem.labor_cost || '');
      setMaterialCost(bookingItem.material_cost || '');
      setTotalCost(bookingItem.total_cost || '');
      setRemark(bookingItem.remark || '');
    }
  }, [bookingItem]);
    useEffect(() => {
    const labor = parseFloat(laborCost) || 0;
    const material = parseFloat(materialCost) || 0;
    setTotalCost((labor + material).toString());
  }, [laborCost, materialCost]);

  const handleImagePick = section => {
    launchImageLibrary({mediaType: 'photo', quality: 1}, response => {
      if (response.didCancel) {
        Alert.alert('User cancelled image picker');
      } else if (response.errorCode) {
        Alert.alert('Image Picker Error: ', response.errorMessage);
      } else {
        const imageUri = response.assets[0].uri;
        switch (section) {
          case 'beforeJob':
            setBeforeJobImage(imageUri);
            break;
          case 'duringJob':
            setDuringJobImage(imageUri);
            break;
          case 'afterJob':
            setAfterJobImage(imageUri);
            break;
          default:
            break;
        }
      }
    });
  };

  const token = bookingItem.user ? bookingItem.user.api_token : null;
   const isButtonDisabled = !(
  beforeJobImage &&
  duringJobImage &&
  afterJobImage &&
  laborCost &&
  materialCost &&
  totalCost &&
  remark
);

  const submit = async () => {
    if (
      !beforeJobImage ||
      !duringJobImage ||
      !afterJobImage ||
      !laborCost ||
      !materialCost ||
      !totalCost ||
      !remark
    ) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }
    
  setLoading(true);
    try {
      const userData = await AsyncStorage.getItem('userData');
      console.log(userData,'@@@')
      const formData = new FormData();
      const api = token;
      const id = bookingItem ? bookingItem.id : null;

     formData.append('before_job', {
  uri: beforeJobImage,
  name: 'before_job.jpg',
  type: beforeJobImage.endsWith('.png') ? 'image/png' : 'image/jpeg',
});

formData.append('during_job', {
  uri: duringJobImage,
  name: 'during_job.jpg',
  type: duringJobImage.endsWith('.png') ? 'image/png' : 'image/jpeg',
});

formData.append('after_job', {
  uri: afterJobImage,
  name: 'after_job.jpg',
  type: afterJobImage.endsWith('.png') ? 'image/png' : 'image/jpeg',
});
      formData.append('labor_cost', laborCost);
      formData.append('material_cost', materialCost);
      formData.append('total_cost', totalCost);
      formData.append('remark', remark);
      formData.append('booking_id', id);
      

      const response = await axios.post(
        `${API_BASE_URL}uploadJobImage`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Accept: '*/*',
            Authorization: `Bearer ${api}`,
          },
        },
      );

      if (response.status === 200) {
        Alert.alert('Success', response.data.message);
        navigation.navigate('Home');
      } else {
        Alert.alert('Error', response.data.message);
      }
    } catch (error) {
      if (error.response) {
        Alert.alert(
          'Error',
          error.response.data.message || 'An error occurred',
        );
      } else if (error.request) {
        Alert.alert('Error', 'Network error. Please try again later.');
      } else {
        Alert.alert('Error', error.message);
      }
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <ScrollView>
        <View style={styles.con}>
          <MapView
            style={{width: '100%', height: 200}}
            initialRegion={{
              latitude: parseFloat(bookingItem.latitude),
              longitude: parseFloat(bookingItem.longitude),
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}>
            <Marker
              coordinate={{
                latitude: parseFloat(bookingItem.latitude),
                longitude: parseFloat(bookingItem.longitude),
              }}
              title={'Your Location'}
              description={'This is your booking location.'}
            />
          </MapView>
          <View style={styles.row}>
            <Icon
              name="location"
              size={20}
              color="#FC9176"
              style={styles.icon}
            />
            <Text style={styles.txt}>Address</Text>
          </View>
          <Text style={styles.location}>
            {bookingItem.user ? bookingItem.user.address : 'N/A'}
          </Text>
          <View style={styles.row}>
            <Icon1
              name="calendar-check-o"
              size={23}
              color="black"
              style={styles.icon}
            />
            <Text style={styles.txts}>My Booking</Text>
          </View>
          <View style={styles.bookingItem}>
            <View style={styles.bookingContent}>
              <View style={styles.bookingDetails}>
                <Image
                  source={{
                    uri:
                      bookingItem.user?.image_url ||
                      'https://via.placeholder.com/150',
                  }}
                  style={styles.image2}
                />
                <Text
                  style={{
                    color: 'black',
                    fontSize: 12,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Review
                </Text>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 12,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Views
                </Text>
                <Text
                  style={{
                    color: 'black',
                    fontSize: 12,
                    fontFamily: 'Montserrat-SemiBold',
                  }}>
                  Location
                </Text>
              </View>
              <View style={styles.bookingDetails}>
                <Text style={styles.plan}>
                  {bookingItem.user ? bookingItem.user.name : 'N/A'}
                </Text>
                <Text style={styles.download}>Service</Text>
                <Text style={styles.download}>Start</Text>
                <Text style={styles.download}>Status</Text>
                <Text style={styles.download}>(12)</Text>
                <Text style={styles.download}>
                  {bookingItem.user ? bookingItem.user.user_views : 'N/A'}
                </Text>
                <Text style={styles.downloadsss}>
                  {bookingItem.user ? bookingItem.user.address : 'N/A'}
                </Text>
              </View>
              <View style={styles.bookingDetailsRight}>
                <Text style={styles.downloads}>
                  {bookingItem.user_category
                    ? bookingItem.user_category.name
                    : 'N/A'}
                </Text>
                <View style={styles.dateContainer}>
                  <Icon3
                    name="calendar-outline"
                    size={12}
                    color="#FC9176"
                    style={styles.data}
                  />
                  <Text style={styles.date}>
                    {bookingItem && bookingItem.start_at
                      ? new Date(bookingItem.start_at).toLocaleDateString()
                      : 'N/A'}
                  </Text>
                  <Icon
                    name="clock"
                    size={12}
                    color="#FC9176"
                    style={styles.data}
                  />
                  <Text style={styles.date}>
                    {bookingItem && bookingItem.start_at
                      ? new Date(bookingItem.start_at).toLocaleTimeString()
                      : 'N/A'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.downloadss}>
                    {bookingItem ? bookingItem.status : 'N/A'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.downloadss}>Emergency</Text>
                  <Text style={styles.download}>Hire Type</Text>
                </View>
              </View>
              <View style={styles.flexEnd}>
                {/* <Text style={styles.amount}>
                  {bookingItem ? bookingItem.emergency : 'N/A'}
                </Text> */}
                <Text></Text>
                <Text style={styles.amount}>
                  {bookingItem ? bookingItem.hire_type : 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View style={styles.row}>
          <Icon2
            name="account-search"
            size={29}
            color="#FC9176"
            style={styles.icon}
          />
          <Text style={styles.job}>Job Detail</Text>
        </View>
        <Text style={styles.cost}>Cost</Text>
        <View style={styles.labor}>
          <View style={styles.opation}>
            <Text style={styles.material}>Labor Cost</Text>
            <Text style={styles.material}>Material Cost</Text>
            <Text style={styles.materials}>Total Cost</Text>
          </View>
          <View style={styles.opation}>
            <TextInput
              style={styles.input1}
              value={laborCost}
              onChangeText={setLaborCost}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input2}
              value={materialCost}
              onChangeText={setMaterialCost}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input3}
              value={totalCost}
              onChangeText={setTotalCost}
              keyboardType="numeric"
            />
          </View>
        </View>
        <Text style={styles.cost}>Before Job</Text>
        <View style={styles.labors}>
          <View style={styles.chose}>
            <Image
              source={
                beforeJobImage
                  ? {uri: beforeJobImage}
                  : require('../assests/images/noimage.jpg')
              }
              style={styles.selectimage}
            />
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={() => handleImagePick('beforeJob')}>
              <Icon1
                name="image"
                size={16}
                color="black"
                style={styles.image}
              />
              <Text style={styles.chooseText}>Choose pic</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.cost}>During Job</Text>
        <View style={styles.labors}>
          <View style={styles.chose}>
            <Image
              source={
                duringJobImage
                  ? {uri: duringJobImage}
                  : require('../assests/images/noimage.jpg')
              }
              style={styles.selectimage}
            />
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={() => handleImagePick('duringJob')}>
              <Icon1
                name="image"
                size={16}
                color="black"
                style={styles.image}
              />
              <Text style={styles.chooseText}>Choose pic</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.cost}>After Job</Text>
        <View style={styles.labors}>
          <View style={styles.chose}>
            <Image
              source={
                afterJobImage
                  ? {uri: afterJobImage}
                  : require('../assests/images/noimage.jpg')
              }
              style={styles.selectimage}
            />
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={() => handleImagePick('afterJob')}>
              <Icon1
                name="image"
                size={16}
                color="black"
                style={styles.image}
              />
              <Text style={styles.chooseText}>Choose pic</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.cost}>Remark</Text>
        <View style={styles.lab}>
          <Text
            style={{
              color: 'black',
              marginLeft: 10,
              fontSize: 16,
              fontFamily: 'Montserrat-Medium',
            }}>
            Remark
          </Text>
          <TextInput
            style={styles.remark}
            value={remark}
            placeholder="Add Remark"
            placeholderTextColor={'grey'}
            onChangeText={setRemark}
          />
        </View>

        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 30,
          }}>
     {bookingItem.status !== 'customer_verify' && (
  <TouchableOpacity onPress={submit}>
    <LinearGradient
      colors={['#fd8b75', '#e8c574']}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 10,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        marginVertical: 10,
      }}>
      <Text
        style={{
          fontSize: 12,
          color: 'white',
          fontFamily: 'Montserrat-SemiBold',
        }}
        allowFontScaling={false}>
        Submit for Customer verification
      </Text>
    </LinearGradient>
  </TouchableOpacity>
)}

        </View>
      </ScrollView>
         <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default afterjob;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  image1: {
    margin: 10,
    width: '95%',
    height: 150,
  },
  con: {
    backgroundColor: '#faf6c5',
    margin: 5,
  },
  ions: {
    marginLeft: 5,
  },
  ion: {
    marginLeft: 10,
  },
  txt: {
    color: '#FC9176',
    marginLeft: 10,
    fontSize: 14,
    fontFamily: 'Montserrat-Bold',
  },
  loction: {
    marginTop: 5,
    marginLeft: 10,
    marginBottom: 5,
    color: 'black',
    fontFamily: 'Montserrat-Medium',
    fontSize: 14,
  },
  txts: {
    color: 'black',
    marginLeft: 10,
    fontSize: 17,
    fontFamily: 'Montserrat-semi-Bold',
  },

  bookingItem: {
    // backgroundColor: '#fff',

    // elevation: 1,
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
  downloadsss: {
    fontSize: 12,
    color: 'black',
    marginTop: 5,
    fontFamily: 'Montserrat-SemiBold',
    width: 150,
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
    marginHorizontal: 2,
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
    marginTop: 5,
    padding: 2,
  },
  image2: {
    width: 60,
    height: 60,
    borderWidth: 3,
    borderColor: 'white',
    borderRadius: 5,
    marginBottom: 5,
  },
  job: {
    color: '#FC9176',
    marginLeft: 10,
    fontSize: 15,
    fontFamily: 'Montserrat-Bold',
    marginTop: 10,
  },
  cost: {
    backgroundColor: 'orange',
    marginTop: 10,
    marginLeft: 10,
    marginRight: 10,
    height: 40,
    padding:5,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    color: 'black',
    fontSize: 18,
  },
  labor: {
    backgroundColor: '#faf6c5',
    marginHorizontal: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
    height: 80,
  },
  lab: {
    backgroundColor: '#faf6c5',
    marginHorizontal: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
    height: 90,
  },
  labors: {
    backgroundColor: '#faf6c5',
    marginHorizontal: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
    height: 100,
  },
  opation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginHorizontal: 20,
  },
  material: {
    color: 'grey',
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
  },
  materials: {
    color: 'grey',
    fontSize: 14,
    fontFamily: 'Montserrat-Medium',
    paddingRight: 16,
  },
  input1: {
    backgroundColor: 'white',
    marginTop: 5,
    color: 'black',
    width: 85,
    height: 35,
    borderRadius: 5,
    paddingLeft: 10,
  },
  input2: {
    backgroundColor: 'white',
    marginTop: 5,
    width: 85,
    height: 35,
    borderRadius: 5,
    color: 'black',
    marginLeft: 10,
    paddingLeft: 10,
  },
  input3: {
    backgroundColor: 'white',
    marginTop: 5,
    width: 85,
    height: 35,
    borderRadius: 5,
    black: 'black',
    marginLeft: 10,
    paddingLeft: 10,
  },

  selectimage: {
    borderWidth: 1,
    width: 155,
    height: 80,
    borderColor: 'orange',
  },
  selectimages: {
    borderWidth: 1,
    width: 155,
    height: 80,
    borderColor: 'orange',
    textAlign: 'center',
  },
  image: {
    paddingLeft: 40,
    paddingTop: 30,
  },
  chose: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  remark: {
    marginLeft: 10,
    marginRight: 10,
    height: 40,
    backgroundColor: 'white',
    borderWidth: 0.5,
    borderColor: 'grey',
    color: 'black',
    paddingLeft: 10,
  },
  down: {
    backgroundColor: 'orange',
    width: 15,
    borderRadius: 50,
    marginTop: 5,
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
  row: {
    flexDirection: 'row',
  },
  imagePicker: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  chooseText: {
    flexDirection: 'row',
    justifyContent: 'center',
    color: 'black',
    paddingLeft: 10,
    paddingTop: 30,
  },
});
