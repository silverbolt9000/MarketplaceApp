import React from 'react';
import { View, Text } from 'react-native';
import { styles } from '../styles/accuweather_api';


export const WeatherDetails: React.FC = () => {
    return (
        <View style={styles.container}>
            <Text>Detalhes do clima</Text>
        </View>
    );
};

export default WeatherDetails;