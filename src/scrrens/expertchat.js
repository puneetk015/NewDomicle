import React, {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Header from '../comman/Header';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import chat from './chat';
import API_BASE_URL from '../comman/baseurl';

const expertchat = porps => {
  const route = useRoute();
  const chatData = porps.route.params.chatData;

  const booking_id = chatData.booking_id;

  const user_id = chatData.user_id;

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const scrollViewRef = useRef();

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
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

      setProfileData(response?.data?.data?.user_id);
    } catch (error) {
      console.error('Error fea:', error);
    }
  };

  const handleSubmit = async () => {
    // if (!validateFields()) return;
    if (!inputText.trim() && !selectedImage) return;
    const newMessage = {
      id: Date.now().toString(),
      text: inputText,
      image: selectedImage,
      senderId: profileData, // Apne user ka ID
      receiverId: user_id,
      createdAt: new Date().toISOString(),
    };

    // UI par message turant add karein
    setMessages(prevMessages => [...prevMessages, newMessage]);

    setInputText('');
    setSelectedImage(null);
    setPreviewImage(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      // Create FormData object
      const formData = new FormData();

      formData.append('booking_id', booking_id);
      formData.append('receiver_id', user_id);
      formData.append('message', inputText);
      if (selectedImage) {
        formData.append('media_file', {
          uri: selectedImage,
          name: 'image.jpg',
          type: 'image/jpeg',
        });
      }

      const url = `${API_BASE_URL}sendMessage`;

      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  useEffect(() => {
    getmessage();
  }, []);

  const getmessage = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;
      const data = {
        receiver_id: user_id,
        booking_id: booking_id,
      };
      const url = `${API_BASE_URL}getMessage`;
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Authorization: `Bearer ${parsedUserData}`,
        },
      });

      const receivedMessages = response.data.data.map(item => ({
        id: item.id.toString(),
        text: item.message,
        image: item.media_file_url ? item.media_file_url : null,
        senderId: item.sender_id,
        receiverId: item.receiver_id,
        createdAt: item.created_at,
      }));
      setMessages(prevMessages => [...prevMessages, ...receivedMessages]);
    } catch (error) {
      console.error('Error message:', error);
      // Alert.alert('Error', 'Failed to send message.');
    }

    if (loading) {
      return (
        <View style={styles.centered}>
          <Loader />
        </View>
      );
    }
  };

  const handleSend = () => {
    if (inputText.trim() || selectedImage) {
      setMessages(prevMessages => [
        ...prevMessages,
        {
          id: Date.now().toString(),
          text: inputText,
          image: selectedImage,
        },
      ]);
      setInputText('');
      setSelectedImage(null);
      setPreviewImage(null);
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
    // Scroll to the bottom whenever messages change
    scrollViewRef.current?.scrollToEnd({animated: true});
  }, [messages]);

  const handleCancelImage = () => {
    setSelectedImage(null);
    setPreviewImage(null);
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
            const ismymessage = item?.senderId === profileData;

            return (
              <View
                key={item.id}
                style={{
                  padding: 10,
                  margin: 5,
                  borderRadius: 10,
                  backgroundColor: '#f1f1f1',
                  alignSelf: ismymessage ? 'flex-end' : 'flex-start',
                }}>
                {item.image && (
                  <Image source={{uri: item.image}} style={styles.image} />
                )}
                <Text style={styles.messageText}>{item.text}</Text>
              </View>
            );
          })}

          {previewImage && (
            <View style={styles.previewContainer}>
              <Image source={{uri: previewImage}} style={styles.previewImage} />
              <TouchableOpacity
                onPress={handleCancelImage}
                style={styles.cancelButton}>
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
            placeholderTextColor={'grey'}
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
            <TouchableOpacity
              style={styles.optionButton}
              onPress={openImagePicker}>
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  chatContainer: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  message: {
    padding: 10,
    margin: 5,
    borderRadius: 10,
    backgroundColor: '#f1f1f1',
    alignSelf: 'flex-start',
  },
  messageText: {
    fontSize: 16,
    color: 'black',
  },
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
    backgroundColor: '#f8f8f8',
    padding: 10,
    borderRadius: 5,
  },
  cancelText: {
    color: '#f2b55a',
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
    color: 'black',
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
  cancelButton: {
    padding: 15,
    backgroundColor: '#f8f8f8',
  },
  cancelText: {
    fontSize: 16,
    marginLeft: 100,
    marginRight: 100,
    height: 30,
    color: '#f2b55a',
    textAlign: 'center',
    paddingTop: 5,
    fontWeight: 'bold',
    backgroundColor: 'grey',
    borderRadius: 5,
  },
});

export default expertchat;
