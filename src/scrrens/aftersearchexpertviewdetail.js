import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import React, {useState, useEffect} from 'react';
import HeaderBack from '../comman/HeaderBack';
import {useRoute, useNavigation} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome';
import axios from 'axios';
import API_BASE_URL from '../comman/baseurl';

const AfterSearchExpertViewDetail = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const {item} = route.params || {};
  const [selected, setSelected] = useState(0); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [achievements, setAchievements] = useState(null);
  const [documents, setDocuments] = useState(null);
  const [category, setCategory] = useState(null);

  const handlePress = index => {
    setSelected(index);
  };

  const fetchProfileData = async () => {
    setLoading(true);
    setError(null);
    try {
      const api = item?.api_token;
      const url = `${API_BASE_URL}user-details`;

      const response = await axios.post(
        url,
        {},
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: '*/*',
            Authorization: `Bearer ${api}`,
          },
        },
      );

      const fetchedAchievements = response?.data?.data?.achivements?.[0] || null;
      const fetchDocuments = response?.data?.data?.documents?.[0] || null;
      const fethCategory = response?.data?.data?.category?.[0] || null;

      setDocuments(fetchDocuments);
      setCategory(fethCategory);
      setAchievements(fetchedAchievements);
    } catch (error) {
      setError('Failed to fetch profile data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (item?.api_token) {
      fetchProfileData();
    }
  }, [item?.api_token]);

  const contentMap = {
    0: item?.description || 'No description available',
    1: achievements?.description || 'No achievements available',
    2: documents?.media_url ? (
      <Image
        source={{ uri: documents.media_url }}
        style={styles.image7}
      />
    ) : (
      <Text style={styles.errorText}>No gallery available</Text>
    ),
    3: 'No reviews available',
    4: [
      {icon: 'phone', text: item?.phone || 'No phone available'},
      {icon: 'envelope', text: item?.email || 'No email available'},
    ],
  };

  const styleMap = {
    0: styles.aboutContent,
    1: styles.achievementsContent,
    2: styles.galleryContent,
    3: styles.reviewsContent,
    4: styles.inform,
  };

  return (
    <View style={styles.container}>
      <HeaderBack onPress={() => navigation.goBack()} />
      <Text style={styles.profile}>View Profile</Text>

      <View style={styles.bookingItem}>
        <View style={styles.bookingContent}>
          <Image
            source={{
              uri:
                item?.image_url ||
                'https://domicileready.com/storage/default/user.png',
            }}
            style={styles.image3}
          />
          <View style={styles.bookingDetails}>
            <Text style={styles.plan}>{item?.name || 'No name available'}</Text>
            <Text style={styles.down}>{category?.name || 'No category available'}</Text>
            <Text style={styles.address}>{item?.address || 'No address available'}</Text>
            <Text style={styles.download}>Estimate USD</Text>
            <Text style={styles.download}>
              {item?.user_rate?.hourly_rate || 'No rate available'}
            </Text>
          </View>
          <View style={styles.bookingDetailsRight}>
            <Text></Text>
            <Text style={styles.downloads}></Text>
            <Text style={styles.downloads}></Text>
          </View>
        </View>
      </View>

      <View style={styles.con}>
        <View style={styles.bookingCont}>
          {['About', 'Achievements', 'Gallery', 'Reviews', 'Contact'].map(
            (label, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.bookingDetailsRight,
                  selected === index && styles.selected,
                ]}
                onPress={() => handlePress(index)}>
                <Text
                  style={[
                    styles.com,
                    selected === index
                      ? styles.selectedText
                      : styles.defaultText,
                  ]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </View>
      </View>

      <View style={styles.additionalContent}>
        {loading && <Text>Loading...</Text>}
        {error && <Text style={styles.errorText}>{error}</Text>}
        {selected !== null && (() => {
          const content = contentMap[selected];

          if (Array.isArray(content)) {
            return content.map((c, idx) => (
              <View
                key={idx}
                style={{
                  flexDirection: 'row',
                  columnGap: 15,
                  rowGap: 5,
                  marginTop: 10,
                }}>
                <Icon name={c.icon} size={16} color="#FC9176" />
                <Text style={{color: 'black'}}>{c.text}</Text>
              </View>
            ));
          }

          if (typeof content === 'string') {
            return <Text style={styleMap[selected]}>{content}</Text>;
          }

          if (React.isValidElement(content)) {
            return content;
          }

          return <Text style={styles.errorText}>No content available</Text>;
        })()}
      </View>
    </View>
  );
};

export default AfterSearchExpertViewDetail;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5e5da',
  },
  profile: {
    color: 'black',
    margin: 5,
    fontFamily: 'Montserrat-SemiBlod',
  },
  bookingItem: {
    padding: 10,
    backgroundColor: '#f0d8a8',
    flexDirection: 'row',
    borderRadius: 5,
    overflow: 'hidden',
    margin: 5,
  },
  bookingContent: {
    flexDirection: 'row',
    flex: 1,
  },
  image3: {
    width: 55,
    height: 55,
    borderRadius: 5,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 50,
  },
  bookingDetails: {
    flex: 1,
    paddingLeft: 10,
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
  down: {
    color: '#FC9176',
    fontSize: 12,
    color: 'black',
    marginTop: 5,
    fontFamily: 'Montserrat-SemiBold',
  },
  address: {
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
    marginHorizontal: 5,
  },
  reviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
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
  book: {
    backgroundColor: '#FC9176',
    width: 60,
    fontSize: 10,
    paddingLeft: 10,
    color: 'white',
    borderRadius: 2,
    height: 15,
  },

  con: {
    backgroundColor: '#FC9176',
    paddingHorizontal: 15,
    paddingVertical: 10,
    flexDirection: 'row',
    overflow: 'hidden',
    margin: 5,
    height: 35,
  },
  bookingCont: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  bookingDetailsRight: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  com: {
    fontSize: 10,
  },
  defaultText: {
    color: 'white',
  },
  selected: {
    backgroundColor: 'white',
    height: 24,
    borderBottomLeftRadius: 15,
    borderTopRightRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedText: {
    color: 'red',
  },
  additionalContent: {
    padding: 10,
    backgroundColor: '#e8d68e',
    marginLeft: 10,
    marginRight: 10,
  },
  additionalText: {
    fontSize: 14,
    color: 'black',
  },
  // Custom styles for each section
  aboutText: {
    color: '#FC9176',
    fontSize: 10,
    fontWeight: 'bold',
  },
  achievementsText: {
    color: '#FC9176',
    fontSize: 10,
    fontWeight: 'bold',
  },
  galleryText: {
    color: '#FC9176',
    fontSize: 10,
    fontWeight: 'bold',
  },
  reviewsText: {
    color: '#FC9176',
    fontSize: 10,
    fontWeight: 'bold',
  },
  contactText: {
    color: '#FC9176',
    fontSize: 10,
    fontWeight: 'bold',
  },
  aboutContent: {
    fontSize: 12,
    color: 'black',
    borderWidth: 1,
    borderColor: '#e8d68e',
    backgroundColor: '#e8d68e',
    paddingLeft: 5,
    paddingBottom: 5,
    paddingTop: 5,
    borderRadius: 5,
  },
  inform: {
    display: 'flex',
    flexDirection: 'row',
    fontSize: 12,
    color: 'black',
  },
  image7: {
    width: 100,
    height: 100,
  },
  achievementsContent: {
    color: 'black',
    borderWidth: 1,
    borderColor: '#e8d68e',
    backgroundColor: '#e8d68e',
    paddingTop: 5,
    paddingLeft: 5,
    paddingBottom: 5,
    borderRadius: 5,
  },
  reviewsContent: {
    color: 'black',
    backgroundColor: '#e8d68e',
    borderRadius: 5,
    paddingTop: 5,
    paddingLeft: 5,
    paddingBottom: 5,
  },
  // inform: {
  //   color: 'black',
  //   backgroundColor: '#e8d68e',
  //   borderColor: 'black',
  // },
  galleryContent: {
    width: '100%',
    height: 200,
  },
});
