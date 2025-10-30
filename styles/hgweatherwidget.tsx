import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    cardContainer: {
        width: '90%',
        height: 180,
        alignSelf: 'center',
        marginVertical: 10,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    loadingContainer: {
        width: '90%',
        height: 150,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        color: '#555',
    },
    content: {
        flex: 1,
        padding: 15,
        justifyContent: 'space-between',
    },
    city: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        width: 60,
        height: 60,
        marginRight: 15,
    },
    tempContainer: {
        justifyContent: 'center',
    },
    temperature: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    day: {
        fontSize: 16,
        color: '#fff',
    },
    minMax: {
        fontSize: 14,
        color: '#fff',
    },
    description: {
        fontSize: 16,
        color: '#fff',
        marginTop: 5,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    infoText: {
        fontSize: 14,
        color: '#fff',
    },
});