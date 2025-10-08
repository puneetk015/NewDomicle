import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import Svg, {Path, Defs, LinearGradient, Stop} from 'react-native-svg';

const gradientIcon = ({icon, size, gradientColors}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
        {gradientColors.map((color, index) => (
          <Stop key={index} offset={`${index * 100}%`} stopColor={color} />
        ))}
      </LinearGradient>
    </Defs>
    <Path d={icon} fill="url(#grad)" />
  </Svg>
);

export default gradientIcon;

const styles = StyleSheet.create({});
