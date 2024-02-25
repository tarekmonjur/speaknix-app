import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList, SECONDARY_BG_COLOR, SECONDARY_DARK_BG_COLOR } from '../../types';
import TextArea from '../../components/widgets/TextArea';
import Button from '../../components/widgets/Button';

interface EditVoiceScreenProp extends StackScreenProps<RootStackParamList, 'EditVoice'> { };

const EditVoice: React.FC<EditVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
    return (
        <GradientView>
            <Header title='Edit Voice' variant='stack' navigation={navigation} />

            <TextArea variant='single-line' value="Alexa" />

            <Text style={{ fontSize: 16, color: 'white', marginTop: 20, marginBottom: 10, paddingLeft: 10 }}>Labels 3/3</Text>
            <TextArea 
                variant='tags' 
                tagsList={['Middle Aged', 'British', 'Female']}
            />

            <TextArea
                showCounters={false}
                placeholderText="Write how would you describe the voice?"
                customStyles={{ height: 140, marginTop: 10 }}
            />

            <View style={styles.actionButtonsWrapper}>
                <Button
                    title="Cancel"
                    customStyles={[styles.outlinedButton, { width: '48%' }]}
                />
                <Button
                    title="Save"
                    customStyles={{ width: '48%' }}
                />
            </View>
        </GradientView>
    );
};

const styles = StyleSheet.create({
    actionButtonsWrapper: {
        flexDirection: 'row',
        gap: 15,
        marginTop: 10,
    },
    outlinedButton: {
        backgroundColor: SECONDARY_DARK_BG_COLOR,
        borderColor: SECONDARY_BG_COLOR,
        borderWidth: 1,
    },
});

export default EditVoice;