// ImagePickerModal.js
import React from 'react';
import {View, Text, Button, Modal, StyleSheet} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';

const ImagePickerModal = ({visible, onClose, onImageSelect}) => {
  const handleImageSelect = async source => {
    let result;
    if (source === 'camera') {
      result = await launchCamera({mediaType: 'photo'});
    } else {
      result = await launchImageLibrary({mediaType: 'photo'});
    }

    if (!result.didCancel && result.assets && result.assets.length > 0) {
      onImageSelect(result.assets[0].uri);
    }
    onClose();
  };

  return (
    <Modal transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Select Image</Text>
          <Button
            title="Take a Photo"
            onPress={() => handleImageSelect('camera')}
          />
          <Button
            title="Choose from Gallery"
            onPress={() => handleImageSelect('gallery')}
          />
          <Button title="Cancel" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: 300,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    marginBottom: 20,
  },
});

export default ImagePickerModal;
