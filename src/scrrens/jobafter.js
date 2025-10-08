import {
    StyleSheet,
    Text,
    View,
    Image,
    TouchableOpacity,
    TextInput,
    ScrollView,
    Alert,
    ActivityIndicator,
  } from 'react-native';
  import React, {useState} from 'react';
  import HeaderBack from '../comman/HeaderBack';
  import Icon from 'react-native-vector-icons/Entypo';
  import Icon1 from 'react-native-vector-icons/FontAwesome';
  import Icon2 from 'react-native-vector-icons/MaterialCommunityIcons';
  import Icon3 from 'react-native-vector-icons/Ionicons';
  import LinearGradient from 'react-native-linear-gradient';
  import {useNavigation, useRoute} from '@react-navigation/native';
  import {launchImageLibrary} from 'react-native-image-picker';
  import axios from 'axios';
  import AsyncStorage from '@react-native-async-storage/async-storage';
  import API_BASE_URL from '../comman/baseurl';
  import MapView, {Marker} from 'react-native-maps';
  import Loader from '../helper/Loader';
  import { getCurrentLanguage } from '../assests/language/i18n';

  const jobafter = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const {bookingItem} = route.params;
    const [loading, setLoading] = useState(false);



    const status = async () => {
      try {
         setLoading(true);
        const userData = await AsyncStorage.getItem('userData');
        const parsedUserData = JSON.parse(userData).data.api_token;

        const payload = {
          booking_id: bookingItem.id,
          type: bookingItem.type,
          status: 'customer_verify',
        };
        console.log('Payload:', payload);

        const url = `${API_BASE_URL}chanageBookingStatus`;

        const response = await axios.post(
          url,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              Accept: '*/*',
              Authorization: `Bearer ${parsedUserData}`,
            },
          }
        );
        if (response.data.status === 200) {
        setLoading(false);
           Alert.alert(
          'Success',
          'Your work verified successfully.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('booking'),
            },
          ],
          {cancelable: false}
        );
        } else {
         
          Alert.alert(
            'Verifyed Failed',
            
            [{text: 'OK'}],
            {cancelable: false}
          );
          
        }
      } catch (error) {
        Alert.alert('Error', 'Something went wrong. Please try again.');
        setLoading(false);
      }
      finally {
      setLoading(false);
    }
    };

  return (
    <View style={styles.container}>
      <HeaderBack />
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
            <Icon name="location" size={20} color="#FC9176" />
            <Text style={styles.txt}>Address</Text>
          </View>
          <Text style={styles.location}>{bookingItem?.address || 'N/A'}</Text>

          <View style={styles.row}>
            <Icon1 name="calendar-check-o" size={23} color="black" />
            <Text style={styles.txts}>My Booking</Text>
          </View>

          <View style={styles.bookingItem}>
            <View style={styles.bookingContent}>
              <View style={styles.bookingDetails}>
                <Image
                  source={{
                    uri:
                      bookingItem?.professional?.image_url ||
                      'https://via.placeholder.com/150',
                  }}
                  style={styles.image2}
                />
                <Text style={{color: 'black', fontSize: 13}}>Review</Text>
                <Text style={{color: 'black', fontSize: 13}}>Views</Text>
                <Text style={{color: 'black', fontSize: 13}}>Location</Text>
              </View>

              <View style={styles.bookingDetails}>
                <Text style={styles.plan}>
                  {bookingItem?.professional?.name || 'N/A'}
                </Text>
                <Text style={styles.download}>Service</Text>
                <Text style={styles.download}>Start</Text>
                <Text style={styles.download}>Status</Text>
                <Text style={styles.download}>(12)</Text>
                <Text style={styles.download}>
                  {bookingItem?.professional?.user_views || 0}
                </Text>
                <Text style={styles.downloadsss}>
                  {bookingItem?.address || 'N/A'}
                </Text>
              </View>

              <View style={styles.bookingDetailsRight}>
                <Text style={styles.downloads}>
                  {bookingItem?.user_category?.name || 'N/A'}
                </Text>
                <View style={styles.dateContainer}>
                  <Icon3 name="calendar-outline" size={12} color="#FC9176" />
                  <Text style={styles.date}>
                    {bookingItem?.start_at
                      ? new Date(bookingItem.start_at).toLocaleDateString()
                      : 'N/A'}
                  </Text>
                  <Icon name="clock" size={12} color="#FC9176" />
                  <Text style={styles.date}>
                    {bookingItem?.start_at
                      ? new Date(bookingItem.start_at).toLocaleTimeString()
                      : 'N/A'}
                  </Text>
                </View>
                <Text style={styles.downloadss}>
                  {bookingItem?.status || 'N/A'}
                </Text>
                <Text style={styles.downloadss}>Emergency</Text>
                <Text style={styles.download}>Hire Type</Text>
              </View>

              <TouchableOpacity style={styles.flexEnd}>
                <Text style={styles.amount}>
                  {bookingItem?.emergency || 'N/A'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Job Detail Section */}
        <View style={styles.row}>
          <Icon2 name="account-search" size={29} color="#FC9176" />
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
             <TextInput style={styles.input1}>
               {' '}
               {bookingItem ? bookingItem.labor_cost : 'N/A'}
            </TextInput>
             <TextInput style={styles.input2}>
               {bookingItem ? bookingItem.material_cost : 'N/A'}
             </TextInput>
             <TextInput style={styles.input3}>
               {bookingItem ? bookingItem.total_cost : 'N/A'}
            </TextInput>
          </View>
         </View>

         <Text style={styles.cost}>Before Job</Text>
        <View style={styles.labors}>
           <View style={styles.chose}>
             <Image
              source={
                bookingItem.before_job_image_url
                  ? {uri: bookingItem.before_job_image_url}
                  : require('../assests/images/support-img.png')
              }
              style={styles.selectimage}
            />
          </View>
        </View>
        <Text style={styles.cost}>During Job</Text>
        <View style={styles.labors}>
          <View style={styles.chose}>
            <Image
              source={
                bookingItem.during_job_image_url
                  ? {uri: bookingItem.during_job_image_url}
                  : require('../assests/images/support-img.png')
              }
              style={styles.selectimage}
            />
          </View>
        </View>
        <Text style={styles.cost}>After Job</Text>
        <View style={styles.labors}>
          <View style={styles.chose}>
            <Image
              source={
                bookingItem.after_job_image_url
                  ? {uri: bookingItem.after_job_image_url}
                  : require('../assests/images/support-img.png')
              }
              style={styles.selectimage}
            />
          </View>
        </View>
 <Text style={styles.cost}>Remark</Text>
         <View style={styles.lab}>
          
           <TextInput style={styles.remark}>
             {' '}
             {bookingItem ? bookingItem.remark : 'N/A'}
           </TextInput>
         </View>

        {/* <View style={styles.submitContainer}>
          <TouchableOpacity onPress={status}>
            <LinearGradient
              colors={['#fd8b75', '#e8c574']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={styles.gradientButton}>
              <Text style={styles.submitText}>Verify</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View> */}

        <View style={styles.submitContainer}>
  <TouchableOpacity
    onPress={status}
    disabled={bookingItem?.status === 'customer_verify'}
  >
    <LinearGradient
      colors={['#fd8b75', '#e8c574']}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={[
        styles.gradientButton,
        bookingItem?.status === 'customer_verify' && {opacity: 0.5},
      ]}
    >
      <Text style={styles.submitText}>
        {bookingItem?.status === 'customer_verify' ? 'Customer Verified' : 'Verify'}
      </Text>
    </LinearGradient>
  </TouchableOpacity>
</View> 

      </ScrollView>
         <Loader modalVisible={loading} setModalVisible={setLoading} />
    </View>
  );
};

export default jobafter;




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
    padding: 10,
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
    paddingLeft: 5,
  },
  input2: {
    backgroundColor: 'white',
    marginTop: 5,
    width: 85,
    height: 35,
    borderRadius: 5,
    color: 'black',
    marginLeft: 10,
    paddingLeft: 5,
  },
  input3: {
    backgroundColor: 'white',
    marginTop: 5,
    width: 85,
    height: 35,
    borderRadius: 5,
    color: 'black',
    paddingLeft: 5,

    marginLeft: 10,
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
  submitContainer: {
    marginTop: 30,
    marginLeft: 20,
    marginRight: 20,
    borderRadius: 10,
    marginBottom: 50,
  },
  submitText: {
    textAlign: 'center',
    paddingTop: 5,
  },
  gradientButton: {
    height: 30,
    borderRadius: 10,
  },
  row: {
    flexDirection: 'row',
  },
});
