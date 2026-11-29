import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from './RootStackParamList';

import MainHeader from '../components/MainHeader';

// Screens
import HomeScreen from '../screens/HomeScreen';
import ProductList from '../screens/ProductList';
import ProductRegistration from '../screens/ProductRegistration';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import SupplierList from '../screens/SupplierList';
import SupplierDetailScreen from '../screens/SupplierDetailScreen';
import SupplierRegistration from '../screens/SupplierRegistration';
import OrderList from '../screens/OrderList';
import OrderDetails from '../screens/OrderDetails';
import RealTimeMonitor from '../screens/RealTimeMonitor';
import CreditManagement from '../screens/CreditManagement';
import TrackingProductiveChain from '../screens/TrackingProductiveChain';
import CertificationProductionChain from '../screens/CertificationProductiveChain';
import PrecisionAgriculture from '../screens/PrecisionAgriculture';
import Options from '../screens/Options';
import WeatherDetails from '../screens/WeatherDetails';
import WeatherInsights from '../screens/WeatherInsights';
import ProductListForTrace from '../screens/ProductListForTrace';
import FarmRegistration from '../screens/FarmRegistration';
import PlantGuardAI from '../screens/PlantGuardAI';
import DevicesTelemetryScreen from '../screens/RealTimeMonitor/DevicesTelemetryScreen';
import AlertScreen from '../screens/AlertScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SellProduction from '../screens/SellProduction';
import MyListings from '../screens/MyListings';
import NotificationsScreen from '../screens/NotificationsScreen';
import LotList from '../screens/LotList';
import LotDetail from '../screens/LotDetail';
import DeviceRegistration from '../screens/RealTimeMonitor/DeviceRegistration';
import DeviceHistory from '../screens/RealTimeMonitor/DeviceHistory';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="ProductList" component={ProductList} />
            <Stack.Screen name="ProductRegistration" component={ProductRegistration} />
            <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="SupplierList" component={SupplierList} />
            <Stack.Screen name="SupplierDetail" component={SupplierDetailScreen} />
            <Stack.Screen name="SupplierRegistration" component={SupplierRegistration} />
            <Stack.Screen name="OrderList" component={OrderList} />
            <Stack.Screen name="OrderDetails" component={OrderDetails} />
            <Stack.Screen name="RealTimeMonitor" component={RealTimeMonitor} />
            <Stack.Screen name="CreditManagement" component={CreditManagement} />
            <Stack.Screen name="TrackingProductiveChain" component={TrackingProductiveChain} />
            <Stack.Screen name="ProductListForTrace" component={ProductListForTrace} />
            <Stack.Screen
                name="CertificationProductiveChain"
                component={CertificationProductionChain}
            />
            <Stack.Screen name="PrecisionAgriculture" component={PrecisionAgriculture} />
            <Stack.Screen name="Options" component={Options} />
            <Stack.Screen name="WeatherDetails" component={WeatherDetails} />
            <Stack.Screen name="WeatherInsights" component={WeatherInsights} />
            <Stack.Screen name="FarmRegistration" component={FarmRegistration} />
            <Stack.Screen name="PlantGuardAI" component={PlantGuardAI} />
            <Stack.Screen name="DevicesTelemetryScreen" component={DevicesTelemetryScreen} />
            <Stack.Screen name="AlertScreen" component={AlertScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="SellProduction" component={SellProduction} />
            <Stack.Screen name="MyListings" component={MyListings} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="LotList" component={LotList} />
            <Stack.Screen name="LotDetail" component={LotDetail} />
            <Stack.Screen name="DeviceRegistration" component={DeviceRegistration} />
            <Stack.Screen name="DeviceHistory" component={DeviceHistory} />
        </Stack.Navigator>
    );
};

export default AppNavigator;
