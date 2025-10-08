import Toast from 'react-native-toast-message';
import React from 'react';

export const showSuccessAlert = message => {
  Toast.show({
    type: 'success',
    position: 'top',
    text1: message,
    visibilityTime: 4000,
    hideProgressBar: false,
    autoHide: true,
    topOffset: 30,
    bottomOffset: 40,
    theme: 'light',
  });
};

export const showFailedAlert = message => {
  Toast.show({
    type: 'error',
    position: 'top',
    text1: message,
    visibilityTime: 4000,
    hideProgressBar: false,
    autoHide: true,
    topOffset: 30,
    bottomOffset: 40,
    theme: 'light',
  });
};
