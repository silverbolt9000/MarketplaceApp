import { StyleSheet } from 'react-native';

export const chartConfig = {
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
        borderRadius: 16,
    },
};

export const styles = StyleSheet.create({
    container: {
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginVertical: 12,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    title: {
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '600',
        color: '#2E7D32',
        marginBottom: 10,
    },
    chartContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
