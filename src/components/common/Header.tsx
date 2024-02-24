import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BackButtonIcon } from '../icons';

interface HeaderProp {
    variant?: string;
    title: string;
    navigation?: any;
};

const Header = ({ variant, title = 'Screen Header', navigation }: HeaderProp): React.JSX.Element => {
    switch (variant?.toUpperCase()) {
        case "STACK":
            return (
                <View>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <BackButtonIcon />
                    </TouchableOpacity>

                    <Text style={styles.title}>{title}</Text>
                </View>
            );

        default:
            return (
                <View>
                    <Text style={styles.title}>{title}</Text>
                </View>
            );
    };
};

const styles = StyleSheet.create({
    title: {
        color: 'white',
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
        marginTop: 20,
    },
});

export default Header;