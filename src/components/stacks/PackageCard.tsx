import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VoiceWaveSmallIcon } from '../icons';
import { SECONDARY_DARK_BG_COLOR } from '../../types';
import Button from '../widgets/Button';

interface PackageCardProp {
    title: string;
    content: string;
    includes?: Array<string>;
    trialText?: string;
    buttonText?: string;
};

const PackageCard = ({ title, content, includes, trialText, buttonText }: PackageCardProp): React.JSX.Element => {
    return (
        <View style={styles.planCard}>
            <Text style={[styles.planCardTitleText, styles.textWhite]}>{title}</Text>
            <Text style={[styles.planCardContentText, styles.textWhite]}>{content}</Text>

            <Text style={styles.blueText}>What's included</Text>

            {
                includes?.length && includes.map((_, index) => {
                    return (
                        <View style={styles.planCardTipsWrapper} key={index}>
                            <VoiceWaveSmallIcon />
                            <Text style={[styles.planCardTipsText, styles.textWhite]}>{includes[index]}</Text>
                        </View>
                    )
                })
            }

            <Text style={[styles.textWhite, styles.planCardTrialText]}>{trialText}</Text>

            <Button title={buttonText ? buttonText : 'Start Free Trial'} />
        </View>
    );
};


const styles = StyleSheet.create({
    planCard: {
        backgroundColor: SECONDARY_DARK_BG_COLOR,
        padding: 10,
        paddingTop: 20,
        paddingLeft: 15,
        paddingRight: 15,
        height: 380,
        width: 300,
        margin: 10,
        borderRadius: 10,
    },
    planCardTitleText: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    planCardContentText: {
        fontSize: 12,
        marginBottom: 20,
    },
    blueText: {
        color: '#6B83EF',
        fontSize: 14,
        marginBottom: 5,
    },
    planCardTipsWrapper: {
        flexDirection: 'row',
        marginBottom: 6,
        alignItems: 'center',
        gap: 10,
    },
    planCardTipsText: {
        fontSize: 14,
        marginTop: 3,
    },
    textWhite: {
        color: 'white',
    },
    planCardTrialText: {
        fontSize: 12,
        fontWeight: "300",
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
});


export default PackageCard;