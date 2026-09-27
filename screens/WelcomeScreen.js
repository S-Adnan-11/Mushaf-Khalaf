import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import colors from '../constants/colors';


const WelcomeScreen = () => {
    const navigation = useNavigation();
    const fadeAnim = new Animated.Value(0);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
        }).start();

        setTimeout(() => {
            navigation.replace('Home');
        }, 3000);
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={{ opacity: fadeAnim }}>
                <Image source={require('../assets/logo.png')} style={styles.logo} />
                <Text style={styles.textArabic}>مصحف خلف عن حمزة</Text>
                <Text style={styles.text}>Khalaf 'an Hamzah Mushaf</Text>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.primary,
    },
    logo: {
        width: 220,
        height: 220,
        marginBottom: 20,
        alignContent: 'center',
        alignSelf: 'center',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.white,
        textAlign: 'center',
    },
    textArabic: {
        fontSize: 30,
        fontWeight: 'bold',
        color: colors.white,
        marginTop: 5,
        textAlign: 'center',
    },
});

export default WelcomeScreen;
