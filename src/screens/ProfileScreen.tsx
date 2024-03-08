import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ProfileAvatarIcon, MusicListIcon } from '../components/icons';
import PremiumCard from '../components/common/PremiumCard';
import GradientView from '../components/common/GradientView';
import { NavigationProp, RouteProp } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList } from '../types';
import Header from '../components/common/Header';
import { useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';

type ProfileScreenRouteProp = RouteProp<MainTabParamList, 'Profile'>;
type ProfileScreenNavigationProp = NavigationProp<RootStackParamList, 'Package'>;

interface ProfileScreenProps {
  route: ProfileScreenRouteProp;
  navigation: ProfileScreenNavigationProp;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }): React.JSX.Element => {
  const dispatch = useDispatch();
  return (
    <GradientView>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Header title="Profile" />
        </View>

        <View style={styles.profileContainer}>
          <View>
            <ProfileAvatarIcon />
          </View>

          <View style={{ marginTop: -15 }}>
            <Text style={[styles.textWhite, styles.profileName]}>Itunuoluwa Abidoye</Text>
            <Text style={[styles.textWhite, styles.profileEmail]}>@Itunuoluwa</Text>
            <TouchableOpacity onPress={() => dispatch(logout({}))}>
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

          {/* ===== VOICE HISTORY ===== */}
          {/* <TouchableOpacity style={styles.musicListView} onPress={() => navigation.navigate('VoiceHistory')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Voice History</Text>
          </TouchableOpacity> */}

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
            onPress={() => navigation.navigate('GeneratedVoice')}>
            <View>
              <MusicListIcon />
            </View>

            <Text style={[styles.textWhite]}>Generated Voice</Text>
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
          <PremiumCard
            title="Experience Premium!"
            subtitle="Enjoy all voice effects and export files"
            buttonText="Get Started"
            buttonPress={() => navigation.navigate('Package')}
          />

          {/* ===== TERMS OF SERVICES ===== */}
          <View style={[styles.musicListView, styles.borderNull]}>
            <View>
              <MusicListIcon />
            </View>

            <View>
              <Text style={[styles.textWhite]}>Terms of Service</Text>
            </View>
          </View>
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
    justifyContent: 'left',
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
