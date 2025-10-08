import React, {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Header from '../comman/Header';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';

const Chat = () => {
  const route = useRoute();
  const {bookingItem} = route.params;

  const booking_id = bookingItem.id;
  const user_id = bookingItem.user.user_id;

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const scrollViewRef = useRef();

  useEffect(() => {
    fetchProfileData();
    const interval = setInterval(() => {
      getMessages();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchProfileData = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const response = await axios.post(
        `${API_BASE_URL}user-details`,
        {},
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${parsedUserData}`,
          },
        },
      );
      setProfileData(response?.data?.data?.user_id);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const getMessages = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const data = {
        receiver_id: user_id,
        booking_id: booking_id,
      };

      const response = await axios.post(`${API_BASE_URL}getMessage`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      const receivedMessages = response.data.data.map(item => ({
        id: item.id.toString(),
        text: item.message,
        image: item.media_file_url || null,
        senderId: item.sender_id,
        receiverId: item.receiver_id,
        createdAt: item.created_at,
      }));

      setMessages(receivedMessages);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSubmit = async () => {
    if (!inputText.trim() && !selectedImage) return;

    setInputText('');

    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const formData = new FormData();
      formData.append('booking_id', booking_id);
      formData.append('receiver_id', user_id);
      formData.append('message', inputText);

      if (selectedImage) {
        formData.append('media_file', {
          uri: selectedImage,
          type: 'image/jpeg',
          name: `image_${Date.now()}.jpg`,
        });
      }

      const response = await axios.post(`${API_BASE_URL}sendMessage`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      if (response.data.status === 200) {
        getMessages();
        setSelectedImage(null);
        setPreviewImage(null);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleImageSelect = uri => {
    setSelectedImage(uri);
    setPreviewImage(uri);
    setModalVisible(false);
  };

  const openImagePicker = () => {
    launchImageLibrary({mediaType: 'photo'}, response => {
      if (!response.didCancel && !response.errorCode) {
        handleImageSelect(response.assets[0].uri);
      }
    });
  };

  const openCamera = () => {
    launchCamera({mediaType: 'photo'}, response => {
      if (!response.didCancel && !response.errorCode) {
        handleImageSelect(response.assets[0].uri);
      }
    });
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({animated: true});
  }, [messages]);

  const handleCancelImage = () => {
    setSelectedImage(null);
    setPreviewImage(null);
  };

  // 🟡 Show Alert on message press
  const handleMessagePress = (message) => {
    Alert.alert(
      'Message Options',
      `Message ID: ${message.id}`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
           onPress: () => handleDeleteMessage(message.id),
          style: 'destructive',
        },
      ],
      {cancelable: true},
    );
  };

 
const handleDeleteMessage = async (id) => {
  try {
    const userData = await AsyncStorage.getItem('userData');
    const token = JSON.parse(userData).data.api_token;

    const response = await axios.post(
      `${API_BASE_URL}deleteMessage`,
      { id: id },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: '*/*',
          Authorization: `Bearer ${token}`,
        },
      },
    );
    console.log(response)

    if (response.data.status === 200) {
      const updatedMessages = messages.filter(msg => msg.id !== id);
      setMessages(updatedMessages);

    } else {
      Alert.alert('Error', 'Message could not be deleted.');
    }
  } catch (error) {
    console.error('Delete message error:', error);
    Alert.alert('Error', 'Something went wrong while deleting message.');
  }
};

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.chatContainer}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollView}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({animated: true})
          }>
          {messages.map(item => {
            const isMyMessage = item?.senderId === profileData;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => handleMessagePress(item)}
                style={[
                  styles.message,
                  {
                    alignSelf: isMyMessage ? 'flex-end' : 'flex-start',
                    backgroundColor: isMyMessage ? '#d1e7dd' : '#f8d7da',
                  },
                ]}>
                {item.image && (
                  <Image source={{uri: item.image}} style={styles.image} />
                )}
                <Text style={styles.messageText}>{item.text}</Text>
              </TouchableOpacity>
            );
          })}

          {previewImage && (
            <View style={styles.previewContainer}>
              <Image source={{uri: previewImage}} style={styles.previewImage} />
              <TouchableOpacity onPress={handleCancelImage} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
      <View style={styles.inputContainer}>
        <View style={styles.textInputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
          />
          <TouchableOpacity
            style={styles.cameraButton}
            onPress={() => setModalVisible(true)}>
            <Icon name="camera" size={24} color="#bf863b" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleSubmit} style={styles.sendButton}>
          <Icon name="send-circle" size={40} color="#FC9176" />
        </TouchableOpacity>
      </View>

      {/* Image Picker Modal */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* <TouchableOpacity style={styles.optionButton} onPress={openCamera}>
              <Text style={styles.optionText}>Open Camera</Text>
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.optionButton} onPress={openImagePicker}>
              <Text style={styles.optionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  chatContainer: {flex: 1},
  scrollView: {flexGrow: 1, justifyContent: 'flex-end'},
  message: {
    padding: 10,
    margin: 5,
    borderRadius: 10,
    maxWidth: '80%',
  },
  messageText: {fontSize: 16},
  image: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 5,
  },
  previewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f1f1f1',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 10,
  },
  cancelButton: {
    padding: 10,
    backgroundColor: 'gray',
    borderRadius: 5,
  },
  cancelText: {
    color: 'white',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    backgroundColor: '#fff',
  },
  textInputWrapper: {
    flex: 1,
    position: 'relative',
  },
  input: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingRight: 50,
  },
  cameraButton: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{translateY: -12}],
  },
  sendButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 300,
    backgroundColor: 'white',
    borderRadius: 10,
    overflow: 'hidden',
  },
  optionButton: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  optionText: {
    fontSize: 16,
    color: '#ed9a79',
  },
});

export default Chat;
