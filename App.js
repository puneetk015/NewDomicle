// import {StatusBar, StyleSheet, Text, View} from 'react-native';
// import React, {useEffect} from 'react';
// import AppNavigator from './src/routes/AppNavigator';
// import Toast from 'react-native-toast-message';
// import {LanguageProvider} from './src/contexts/LanguageContext';

// const App = () => {
//   // useEffect(() => {
//   //   SplashScreen.hide();
//   // }, []);
//   return (
//     <View style={{flex: 1}}>
//       <LanguageProvider>
//         <AppNavigator />
//       </LanguageProvider>
//       <Toast position="top" />
//     </View>
//   );
// };

// export default App;

// const styles = StyleSheet.create({});

import {StatusBar, StyleSheet, View, Text, SafeAreaView} from 'react-native';
import React, {useEffect} from 'react';
import AppNavigator from './src/routes/AppNavigator';
import Toast from 'react-native-toast-message';
import {LanguageProvider} from './src/contexts/LanguageContext';
import {StripeProvider} from '@stripe/stripe-react-native';
import SplashScreen from 'react-native-splash-screen';
// import {Text} from 'react-native-render-html';

// Replace with your actual Stripe public key
const stripePublicKey =
  'pk_test_51JW1JmAJrfBVx8LxNfMdYu1l967ESAr2DqwGrv8cQGjsZb4AizEzzsienzNpPBP4yiuXYQiMkGdWxhRN7eD6Ynpn006C64GwtN';

const App = () => {
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <StripeProvider publishableKey={stripePublicKey}>
      <View style={{flex: 1}}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <SafeAreaView />

        <LanguageProvider>
          <AppNavigator />
        </LanguageProvider>
        <Toast position="top" />
      </View>
    </StripeProvider>
  );
};

const styles = StyleSheet.create({});

export default App;
