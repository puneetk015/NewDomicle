// import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
// import React, {useState, useRef, useEffect} from 'react';
// import Header from '../comman/Header';
// import {useNavigation, useRoute} from '@react-navigation/native';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import API_BASE_URL from '../comman/baseurl';

// const userinbox = () => {
//   const navigation = useNavigation();
//   const [profileData, setProfileData] = useState(null);
//   useEffect(() => {
//     fetchProfileData();
//   }, []);
//   const fetchProfileData = async () => {
//     try {
//       const userData = await AsyncStorage.getItem('userData');
//       const parsedUserData = JSON.parse(userData).data.api_token;
//       const url = `https://domicileready.com/api/getAllUserChat`;
//       const response = await axios.get(url, {
//         headers: {
//           'Content-Type': 'application/x-www-form-urlencoded',
//           Accept: '*/*',
//           Authorization: `Bearer ${parsedUserData}`,
//         },
//       });
//       console.log('response=======', response);

//       setProfileData(response.data);
//     } catch (error) {
//       console.error('Error fetching profile data:', error.response);
//     }
//   };
//   return (
//     <View style={styles.container}>
//       <Header />
//       {profileData && profileData.data.length > 0 && (
//         <TouchableOpacity
//           style={styles.messageContainer}
//           onPress={() => {
//             navigation.navigate('inbox', {
//               chatData: profileData.data[0],
//             });
//           }}>
//           <Image
//             source={require('../assests/images/earning2.png')}
//             style={styles.image}
//           />
//           <View style={styles.textContainer}>
//             <Text style={{color: 'black'}}>{profileData.data[0].name}</Text>
//             <Text style={{color: 'black'}}>Hello</Text>
//           </View>
//           <View style={styles.timeContainer}>
//             <Text style={{color: 'black'}}>
//               {profileData.data[0].created_at}
//             </Text>
//           </View>
//         </TouchableOpacity>
//       )}
//     </View>
//   );
// };

import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import React, {useState, useEffect} from 'react';
import Header from '../comman/Header';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';

const userinbox = () => {
  const navigation = useNavigation();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const url = `${API_BASE_URL}getAllUserChat`;
      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });
console.log('*&&&&------',response.data.image)
      setProfileData(response.data);
    } catch (error) {
      console.error('Error dsd', error.response);
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      {profileData && profileData.data.length > 0 ? (
        profileData.data.map((chatItem, index) => 
          (
          
          <TouchableOpacity
            key={index}
            style={styles.messageContainer}
            onPress={() => {
              navigation.navigate('inbox', {
                chatData: chatItem,
              });
            }}>
              
            {/* {chatItem.image && (
              <Image
                source={{uri: `https://domicileready.com/api${chatItem.image}`}}
                style={styles.image}
              />
            )} */}
            <Image
              source={require('../assests/images/comman.jpg')}
              style={styles.image}
            />
            <View style={styles.textContainer}>
              <Text style={{color: 'black'}}>{chatItem.name}</Text>
              <Text style={{color: 'black'}}>{chatItem.message}</Text>
            </View>
            <View style={styles.timeContainer}>
              <Text style={{color: 'black'}}>{chatItem.created_at}</Text>
            </View>
          </TouchableOpacity>
        ))
      ) : (
        <Text>No chats available</Text>
      )}
    </View>
  );
};

export default userinbox;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  messageContainer: {
    borderWidth: 0.5,
    height: 80,
    marginTop: 5,
    marginLeft: 3,
    marginRight: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: 'grey',
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 50,
    borderWidth: 0.5,
    borderColor: 'black',
    marginLeft: 10,
  },
  textContainer: {
    flex: 1,
    marginLeft: 10,
  },
  timeContainer: {
    alignSelf: 'flex-end',
  },
});
