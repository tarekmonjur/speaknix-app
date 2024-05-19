import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { DeleteIcon, DownloadIcon, MusicPlayIcon, VoiceCircleIcon } from '../icons';

const SpeechCard = ({ item }: { item: any }): React.ReactElement => {
  return (
    <View style={styles.speechView}>
      <VoiceCircleIcon />
      <View style={{ alignItems: 'flex-start', flex: 1}}>
        <Text style={[styles.textWhite, styles.title]}>{item?.content}</Text>
        <View style={styles.speechTimeView}>
          <Text style={styles.textGray}>{item?.voice?.name}</Text>
          <Text style={styles.textGray}>{item?.voice?.created_at}</Text>
        </View>
      </View>

      <View style={styles.iconContainer}>
        <TouchableOpacity>
          <MusicPlayIcon width={26} height={26} />
        </TouchableOpacity>

        <TouchableOpacity>
          <DownloadIcon width={18} height={18} color="#6B83EF" />
        </TouchableOpacity>

        <TouchableOpacity>
          <DeleteIcon width={18} height={19} color="#6B83EF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  speechView: {
    flex: 1,
    flexDirection: 'row',
    padding: 5,
    gap: 5,
    backgroundColor: '#161A27',
    marginBottom: 10,
    borderRadius: 10,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
  },
  textWhite: {
    color: 'white',
  },
  textGray: {
    color: '#939393',
    fontSize: 12,
  },
  speechTimeView: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },
  iconContainer: {
    width: 'auto',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});

export default SpeechCard;
