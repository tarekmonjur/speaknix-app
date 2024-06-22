import { NavigationProp, RouteProp } from '@react-navigation/native';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import PremiumCard from '../components/common/PremiumCard';
import { MusicListIcon, ProfileAvatarIcon } from '../components/icons';
import {
  authLoadingSelector,
  authLogout,
  resetContextState,
  useGetSubscriptionDetailsQuery,
  userDetailsSelector,
} from '../store';
import { useAppDispatch } from '../store/hooks';
import { IUnSafeObject, MainTabParamList, RootStackParamList } from '../types';

type ProfileScreenRouteProp = RouteProp<MainTabParamList, 'Profile'>;
type ProfileScreenNavigationProp = NavigationProp<RootStackParamList, 'Package'>;

interface ProfileScreenProps {
  route: ProfileScreenRouteProp;
  navigation: ProfileScreenNavigationProp;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }): React.JSX.Element => {
  const { data: subscription, isLoading } = useGetSubscriptionDetailsQuery();
  const dispatch = useAppDispatch();
  const authLoading = useSelector(authLoadingSelector);
  const userDetails = useSelector(userDetailsSelector) as IUnSafeObject<any>;

  const handleLogout = async () => {
    await dispatch(authLogout());
    await dispatch(resetContextState({}));
  };

  return (
    <GradientView>
      {(authLoading || isLoading) && <Loading />}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Header title="Profile" />
        </View>

        <View style={styles.profileContainer}>
          <View>
            {!userDetails?.profile_pic_url ? (
              <ProfileAvatarIcon />
            ) : (
              <Image
                source={{ uri: userDetails?.profile_pic_url }}
                style={{ width: 35, height: 40 }}
              />
            )}
          </View>

          <View style={{ marginTop: -15 }}>
            <Text style={[styles.textWhite, styles.profileName]}>{userDetails?.name}</Text>
            <Text style={[styles.textWhite, styles.profileEmail]}>{userDetails?.email}</Text>
            <TouchableOpacity onPress={handleLogout}>
              <Text style={[styles.textWhite, styles.profileEmail]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.musicListViewWrapper}>
          {/* ===== SPEECH HISTORY ===== */}
          <TouchableOpacity
            style={styles.musicListView}
            onPress={() => navigation.navigate('SpeechHistory')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Speech History</Text>
          </TouchableOpacity>

          {/* ===== VOICE LAB ===== */}
          <TouchableOpacity
            style={styles.musicListView}
            onPress={() => navigation.navigate('VoiceHistory')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Voice Lab</Text>
          </TouchableOpacity>

          {/* ===== VOICE LIBRARY ===== */}
          <TouchableOpacity
            style={styles.musicListView}
            onPress={() => navigation.navigate('VoiceLibrary')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Voice Library</Text>
          </TouchableOpacity>

          {/* ===== GENERATED VOICE ===== */}
          <TouchableOpacity
            style={styles.musicListView}
            onPress={() => navigation.navigate('PremadeVoice')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Premade Voice</Text>
          </TouchableOpacity>

          {/* ===== PROJECTS ===== */}
          <TouchableOpacity
            style={[styles.musicListView, styles.borderNull]}
            onPress={() => navigation.navigate('Projects')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Projects</Text>
          </TouchableOpacity>

          {/* THE PREMIUM CARD */}
          {subscription?.subscription_status === 'free' ? (
            <PremiumCard
              title="Experience Premium!"
              subtitle="Enjoy all voice effects and export files"
              buttonText="Get Started"
              buttonPress={() => navigation.navigate('Package')}
            />
          ) : (
            <PremiumCard
              title={subscription?.plan_name}
              subtitle="Enjoy all voice effects and export files"
              voice={subscription?.voices_remaining}
              characters={subscription?.remaining_characters}
              subscriptionEnd={subscription?.next_character_reset}
              buttonText="Upgrade Plan"
              buttonPress={() => navigation.navigate('Package')}
            />
          )}

          {/* ===== TERMS OF SERVICES ===== */}
          <TouchableOpacity
            style={[styles.musicListView, styles.borderNull]}
            onPress={() => navigation.navigate('Terms')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Terms of Service</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </GradientView>
  );
};

// @ts-ignore
const styles = StyleSheet.create({
  scrollView: {
    paddingTop: 20,
  },
  textWhite: {
    color: 'white',
  },
  mainText: {
    fontWeight: 'bold',
    fontSize: 24,
    marginTop: 20,
  },

  profileContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    marginTop: 30,
    marginLeft: 10,
    marginBottom: 60,
  },
  profileName: {
    fontWeight: 'bold',
    fontSize: 14,
    paddingBottom: 5,
    marginTop: 8,
  },
  profileEmail: {
    color: 'gray',
    fontSize: 11,
  },

  musicListViewWrapper: { flex: 4 },
  musicListView: {
    flexDirection: 'row',
    gap: 15,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1b1452',
    marginBottom: 20,
  },

  borderNull: {
    borderBottomWidth: 0,
  },
});

export default ProfileScreen;
