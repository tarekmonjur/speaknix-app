import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BVLinearGradient from 'react-native-linear-gradient';
import { NAV_COLOR, SECONDARY_BG_COLOR } from '../../types';

interface PropsTypes {
  title: string;
  subtitle?: string;
  voice?: number;
  characters?: number;
  subscriptionEnd?: string;
  buttonText?: string;
  buttonPress?: () => void;
}

const PremiumCard = ({
  title,
  subtitle,
  voice,
  characters,
  subscriptionEnd,
  buttonText,
  buttonPress,
}: PropsTypes): React.JSX.Element => {
  return (
    <BVLinearGradient
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      colors={[NAV_COLOR, SECONDARY_BG_COLOR]}
      style={styles.premiumCard}>
      <Text style={styles.premiumCardTitle}>{title}</Text>
      <Text style={styles.premiumCardContent}>{subtitle}</Text>
      <View style={{ gap: 3, marginTop: 10, marginBottom: 10 }}>
        {voice && <Text style={styles.premiumCardContent}>Voice Remaining: {voice}</Text>}
        {characters && (
          <Text style={styles.premiumCardContent}>Characters Remaining: {characters}</Text>
        )}
        {subscriptionEnd && (
          <Text style={styles.premiumCardContent}>Next Billing: {subscriptionEnd}</Text>
        )}
      </View>

      <TouchableOpacity style={styles.premiumCardButton} onPress={buttonPress}>
        <Text style={styles.premiumCardButtonText}>{buttonText}</Text>
      </TouchableOpacity>
    </BVLinearGradient>
  );
};

const styles = StyleSheet.create({
  premiumCard: {
    backgroundColor: '#1b1452',
    padding: 10,
    borderRadius: 10,
    // marginTop: 10,
    marginBottom: 20,
    paddingLeft: 20,
    paddingRight: 20,
  },
  premiumCardTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  premiumCardContent: {
    color: 'white',
    fontSize: 14,
    marginTop: 5,
  },
  premiumCardButton: {
    backgroundColor: '#03010F',
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  premiumCardButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default PremiumCard;
