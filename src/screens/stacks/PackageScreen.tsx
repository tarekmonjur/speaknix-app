import React from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { CrossBgIcon } from '../../components/icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import PackageCard from "../../components/stacks/PackageCard";

interface PackageScreenProp extends StackScreenProps<RootStackParamList, 'Package'> { };

const PackageScreen: React.FC<PackageScreenProp> = ({ navigation }): React.JSX.Element => {
    return (
        <GradientView customStyles={styles.customView}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.crossIcon}>
                        <CrossBgIcon />
                    </TouchableOpacity>

                    <Image
                        style={{ width: '100%', height: 100, }}
                        source={require('../../../assets/bg2.png')}
                    />
                    <Image
                        style={{ width: '100%', height: 100, }}
                        source={require('../../../assets/bg2.png')}
                    />
                    <Image
                        style={{ width: '100%', height: 200 }}
                        source={require('../../../assets/bg1.png')}
                    />
                </View>


                <ScrollView style={styles.container} horizontal={true} showsHorizontalScrollIndicator={false}>
                    <PackageCard
                        title="Basic"
                        content="Ideal for creators aiming for captivating narrations and an introduction to Professional Voice Cloning."
                        includes={[
                            "All the benefits of the Starter Pack",
                            "Monthly quota of 100,000 characters",
                            "Craft up to 30 tailor-made voices",
                            "Advanced Voice Cloning",
                            "Pristine audio output at 96kbps"
                        ]}
                        trialText="Try 7 days free, then $20/month"
                        buttonText="Get Started"
                    />

                    <PackageCard
                        title="Pro Plan"
                        content="Ideal for creators aiming for captivating narrations and an introduction to Professional Voice Cloning."
                        includes={[
                            "All the benefits of the Starter Pack",
                            "Monthly quota of 100,000 characters",
                            "Craft up to 30 tailor-made voices",
                            "Advanced Voice Cloning",
                            "Pristine audio output at 96kbps"
                        ]}
                        trialText="Try 7 days free, then $20/month"
                        buttonText="Get Started"
                    />

                    <PackageCard
                        title="Premium Plan"
                        content="Ideal for creators aiming for captivating narrations and an introduction to Professional Voice Cloning."
                        includes={[
                            "All the benefits of the Starter Pack",
                            "Monthly quota of 100,000 characters",
                            "Craft up to 30 tailor-made voices",
                            "Advanced Voice Cloning",
                            "Pristine audio output at 96kbps"
                        ]}
                        trialText="Try 7 days free, then $20/month"
                        buttonText="Get Started"
                    />
                </ScrollView>
            </ScrollView>

        </GradientView>
    );
};

const styles = StyleSheet.create({
    customView: {
        padding: 10,
        paddingTop: 0,
        marginTop: -80,
    },
    crossIcon: {
        position: 'absolute',
        top: 150,
        right: 15,
        zIndex: 9999,
    },
    container: {
        flex: 1,
    }
});

export default PackageScreen;