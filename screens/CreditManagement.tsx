import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const RealTimeMonitor: React.FC = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>Gestão financeira e de crédito automatizada</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    text: {
        fontSize: 20,
        fontWeight: 'bold',
    },
});

export default RealTimeMonitor;
