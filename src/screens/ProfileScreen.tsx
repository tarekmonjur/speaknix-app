import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {PRIMARY_COLOR} from '../components/colors';
import {ProfileAvatarIcon, MusicListIcon} from '../components/icons';

const ProfileScreen = () => {
  return (
    <View style={styles.mainView}>
      <Text style={[styles.textWhite, styles.mainText]}>Profile</Text>

      <View style={styles.profileContainer}>
        <View>
          <ProfileAvatarIcon />
        </View>

        <View>
          <Text style={[styles.textWhite, styles.profileName]}>
            Itunuoluwa Abidoye
          </Text>
          <Text style={[styles.textWhite, styles.profileEmail]}>
            @Itunuoluwa
          </Text>
        </View>
      </View>

      <View style={styles.musicListViewWrapper}>
        <View style={styles.musicListView}>
          <View>
            <MusicListIcon />
          </View>

          <View>
            <Text style={[styles.textWhite]}>Saved Audio</Text>
          </View>
        </View>

        <View style={styles.musicListView}>
          <View>
            <MusicListIcon />
          </View>

          <View>
            <Text style={[styles.textWhite]}>Voice History</Text>
          </View>
        </View>

        <View style={styles.musicListView}>
          <View>
            <MusicListIcon />
          </View>

          <View>
            <Text style={[styles.textWhite]}>Voice Library</Text>
          </View>
        </View>

        <View style={styles.musicListView}>
          <View>
            <MusicListIcon />
          </View>

          <View>
            <Text style={[styles.textWhite]}>Saved Audio</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// @ts-ignore
const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    backgroundColor: PRIMARY_COLOR,
    padding: 20,
    paddingTop: 50,
    paddingBottom: 50,
    // paddingHorizontal: 20,
    // paddingVertical: 20,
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
    marginTop: 35,
    marginLeft: 10,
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
});

export default ProfileScreen;
