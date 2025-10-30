import { StyleSheet, Dimensions } from "react-native";

const screenWidth = Dimensions.get('window').width;

export const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    weatherContainer: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 16,
        marginTop: 16,
        textAlign: 'center',
    },
    supplierGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-around',
    },
    supplierCard: {
        width: screenWidth / 2 - 20,
        marginBottom: 16,
    },
    supplierImage: {
        height: 120,
    },
    productCard: {
        marginHorizontal: 8,
    },
    productImage: {
        height: 120,
    },
    viewMoreButton: {
        alignSelf: 'center',
        marginVertical: 16,
    },

    // Loading styles
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#4CAF50',
    },

    // Error styles
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#E53935',
        textAlign: 'center',
        marginBottom: 15,
    },


});