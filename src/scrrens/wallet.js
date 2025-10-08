import {StyleSheet, Text, View, FlatList} from 'react-native';
import React, {useState, useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import HeaderBack from '../comman/HeaderBack';
import Loader from '../helper/Loader';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../comman/baseurl';

const Wallet = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await AsyncStorage.getItem('userData');
      const parsedUserData = JSON.parse(userData).data.api_token;

      const url = `${API_BASE_URL}getUserTrans`;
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
      setTransactions(response.data.data.data);
    } catch (error) {
      console.error('Error fetching dsdssasd', error);
      setError('Error fetchindsds.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const getLetterAndColor = fullName => {
    const words = fullName.split(' ');
    if (words.length < 2) {
      return {letter: 'N/A', color: '#ccc'};
    }
    const secondWord = words[1];
    const firstLetter = secondWord.charAt(0).toUpperCase();
    let color;
    switch (firstLetter) {
      case 'S':
        color = 'orange';
        break;
      case 'B':
        color = 'grey';
        break;
      case 'G':
        color = 'brown';
        break;
      default:
        color = '#ccc';
    }

    return {letter: firstLetter, color};
  };

  const renderTransaction = ({item}) => {
    const {letter, color} = getLetterAndColor(item.get_package.name);

    return (
      <View style={styles.transactionContainer}>
        <View style={styles.transactionHeader}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, {backgroundColor: color}]}>
              <Text style={styles.single}>{letter}</Text>
            </View>
          </View>
          <View style={styles.transactionDetails}>
            <Text style={styles.planName}>
              {item.get_package.name || 'N/A'}
            </Text>
            <Text style={styles.planDescription}>Unlimited Downloads</Text>
          </View>
          <View style={styles.transactionAmountContainer}>
            <Text style={styles.amount}>${item.amount || 'N/A'}</Text>
            <Text style={styles.date}>{item.start_at || 'N/A'}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <Loader />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.navigate('menu')} />
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

export default Wallet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 10,
  },
  transactionContainer: {
    padding: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDetails: {
    flex: 1,
  },
  planName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  planDescription: {
    fontSize: 14,
    color: '#b4b6b8',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FC9176',
  },
  date: {
    fontSize: 12,
    color: '#b4b6b8',
  },
  single: {
    fontSize: 18,
    color: '#fff',
  },
});
