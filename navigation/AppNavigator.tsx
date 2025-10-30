import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import HomeScreen from '../screens/HomeScreen';
import { ProductDetailScreen } from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import SupplierDetailScreen from '../screens/SupplierDetailScreen';
import SupplierRegistration from '../screens/SupplierRegistration';
import SupplierList from '../screens/SupplierList';
import RealTimeMonitor from '../screens/RealTimeMonitor';
import CreditManagement from '../screens/CreditManagement';
import OrderList from '../screens/OrderList';
import OrderDetails from '../screens/OrderDetails';
import TrackingProductiveChain from '../screens/TrackingProductiveChain';
import CertificationProductionChain from '../screens/CertificationProductiveChain';
import PrecisionAgriculture from '../screens/PrecisionAgriculture';
import ProductList from '../screens/ProductList';
import ProductRegistration from '../screens/ProductRegistration';
import WeatherDetails from '../screens/WeatherDetails';
import Options from '../screens/Options';
import ProductListForTrace from '../screens/ProductListForTrace';
import FarmRegistration from '../screens/FarmRegistration';
import PlantGuardAI from '../screens/PlantGuardAI';
import WeatherInsights from '../screens/WeatherInsights';



const Stack = createStackNavigator<RootStackParamList>();
const AppNavigator: React.FC = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator>
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ title: "Início" }}
                />
                <Stack.Screen
                    name="ProductList"
                    component={ProductList}
                    options={{ title: "Lista de Produtos" }}
                />
                <Stack.Screen
                    name="ProductRegistration"
                    component={ProductRegistration}
                    options={{ title: "Cadastro de Produto" }}
                />
                <Stack.Screen
                    name="ProductDetail"
                    component={ProductDetailScreen}
                    options={{ title: "Detalhes do Produto", }}
                />
                <Stack.Screen
                    name="Cart"
                    component={CartScreen}
                    options={{ title: "Carrinho de Compras" }}
                />
                <Stack.Screen
                    name="Checkout"
                    component={CheckoutScreen}
                    options={{ title: "Finalizar Pedido" }}
                />
                <Stack.Screen
                    name="SupplierDetail"
                    component={SupplierDetailScreen}
                    options={{ title: "Detalhes do Fornecedor" }}
                />
                <Stack.Screen
                    name="SupplierRegistration"
                    component={SupplierRegistration}
                    options={{ title: "Cadastro de Fornecedor" }}
                />
                <Stack.Screen
                    name="SupplierList"
                    component={SupplierList}
                    options={{ title: "Lista de Fornecedores" }}
                />
                <Stack.Screen
                    name="RealTimeMonitor"
                    component={RealTimeMonitor}
                    options={{ title: "Monitoramento em Tempo Real" }}
                />
                <Stack.Screen
                    name="CreditManagement"
                    component={CreditManagement}
                    options={{ title: "Gestão de Crédito" }}
                />
                <Stack.Screen
                    name="OrderList"
                    component={OrderList}
                    options={{ title: "Lista de Pedidos" }}
                />
                <Stack.Screen
                    name="OrderDetails"
                    component={OrderDetails}
                    options={{ title: "Detalhes do Pedido" }}
                />
                <Stack.Screen
                    name="TrackingProductiveChain"
                    component={TrackingProductiveChain}
                    options={{ title: "Rastreamento da Cadeia Produtiva" }}
                />
                <Stack.Screen
                    name="ProductListForTrace"
                    component={ProductListForTrace}
                    options={{ title: "Lista de Produtos para Rastreio" }}
                />
                <Stack.Screen
                    name="CertificationProductiveChain"
                    component={CertificationProductionChain}
                    options={{ title: "Certificação da Produção" }}
                />
                <Stack.Screen
                    name="PrecisionAgriculture"
                    component={PrecisionAgriculture}
                    options={{ title: "Agricultura de Precisão" }}
                />
                <Stack.Screen
                    name="Options"
                    component={Options}
                    options={{ title: "Opções" }}
                />
                <Stack.Screen
                    name="WeatherDetails"
                    component={WeatherDetails}
                    options={{ title: "Detalhes da Previsão do tempo" }}
                />
                <Stack.Screen
                    name="WeatherInsights"
                    component={WeatherInsights}
                    options={{ title: "Sugestões da Previsão do tempo" }}
                />
                <Stack.Screen
                    name="FarmRegistration"
                    component={FarmRegistration}
                    options={{ title: "Dados da Fazenda" }}
                />
                <Stack.Screen
                    name="PlantGuardAI"
                    component={PlantGuardAI}
                    options={{ title: "PlantGuard AI" }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
