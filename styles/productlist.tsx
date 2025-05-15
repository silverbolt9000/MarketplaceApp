import { StyleSheet } from "react-native/Libraries/StyleSheet/StyleSheet";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 10,
    },
    searchInput: {
        height: 40,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 10,
        backgroundColor: '#fff',
    },
    noResults: {
        textAlign: 'center',
        fontSize: 16,
        marginTop: 20,
        color: '#888',
    },
    productCard: {
        flex: 1,
        margin: 5,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 10,
        alignItems: 'center',
        elevation: 3,
    },
    productImage: {
        width: 100,
        height: 100,
        borderRadius: 8,
    },
    productName: {
        marginTop: 8,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});