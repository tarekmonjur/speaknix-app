import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { SECONDARY_BG_COLOR } from '../../types';

interface ButtonProp {
    children?: React.ReactNode;
};

interface RestProp {
    title: string;
    variant?: string;
    onPress?: () => void;
    customStyles?: Object;
    customTitleStyles?: Object;
};

const Button = ({ children, ...rest }: ButtonProp & RestProp): React.JSX.Element => {
    const { title, variant, onPress, customStyles, customTitleStyles } = rest;

    switch (variant) {
        default:
            return (
                <TouchableOpacity style={[styles.baseButton, customStyles]} onPress={onPress}>
                    <Text style={[styles.baseButtonTitle, customTitleStyles]}>
                        {title}
                    </Text>
                </TouchableOpacity>
            );
    };
};

const styles = StyleSheet.create({
    baseButton: {
        backgroundColor: SECONDARY_BG_COLOR,
        padding: 10,
        borderRadius: 10,
        width: '100%',
    },
    baseButtonTitle: {
        color: 'white',
        fontSize: 15,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});


export default Button;