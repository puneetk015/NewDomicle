import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';

const SearchPlaces = () => {
  return (
    <GooglePlacesAutocomplete
      placeholder="Search"
      onPress={(data, details = null) => {
        // 'details' is provided when fetchDetails = true
        console.log(data, details);
      }}
      query={{
        key: 'AIzaSyChvoS4G9146BboNh_ShU0MmgSg3InBiZU',
        language: 'en',
      }}
    />
  );
};

export default SearchPlaces;

const styles = StyleSheet.create({});
