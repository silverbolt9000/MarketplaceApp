import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Appbar, Card, Text, Menu, Button, Title } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { styles } from '../styles/home';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import Carousel from 'react-native-reanimated-carousel';
import { getSuppliers, getAllProducts } from '../services/middleware/mongodb-api-connections';
import { Supplier } from '../models/Supplier';
import { Product } from '../models/Product';
import { ActivityIndicator, IconButton } from 'react-native-paper';
import WeatherWidget from '../components/HgWeather/HgWeatherWidget';

type HomeScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ProductDetail' | 'SupplierDetail' | 'SupplierList' | 'SupplierRegistration'
>;

const { width: screenWidth } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();

  const [menuVisible, setMenuVisible] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Buscar fornecedores e produtos ao montar o componente
  useEffect(() => {
    const fetchData = async () => {
      try {
        const suppliersData = await getSuppliers();
        const productsData = await getAllProducts();

        // Verifique se os dados são arrays
        if (!Array.isArray(suppliersData)) {
          throw new Error('Dados de fornecedores não são um array');
        }
        if (!Array.isArray(productsData)) {
          throw new Error('Dados de produtos não são um array');
        }

        setSuppliers(suppliersData);
        setProducts(productsData); // Use products ou um array vazio se não existir
      } catch (error) {
        setError('Erro ao carregar dados. Tente novamente mais tarde.');
        console.error('Erro ao buscar dados:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" animating={true} color="#4CAF50" />
        <Text style={styles.loadingText}>Carregando dados...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <IconButton icon="alert-circle-outline" size={40} iconColor="#E53935" />
        <Text style={styles.errorText}>{error}</Text>
        <Button mode="contained" onPress={() => { setLoading(true); setError(''); }}>
          Tentar Novamente
        </Button>
      </View>
    );
  }

  // Verifique se suppliers é um array antes de usar slice
  const displayedSuppliers = Array.isArray(suppliers) ? suppliers.slice(0, 2) : [];


  const openMenu = () => setMenuVisible(true);
  const closeMenu = () => setMenuVisible(false);

  const renderProduct = (item: Product, index: number) => (
    <TouchableOpacity onPress={() => navigateToProductDetail(item)}>
      <Card style={styles.productCard} key={item._id}>
        <Card.Cover source={{ uri: item.productImage }} style={styles.productImage} />
        <Card.Content>
          <Text variant="titleLarge">{item.productName}</Text>
          <Text variant="bodyMedium">{item.productDescription}</Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  const navigateToSupplierList = () => {
    navigation.navigate('SupplierList');
  };

  const navigateToProductList = () => {
    navigation.navigate('ProductList');
  };

  const navigateToProductDetail = (product: Product) => {
    console.log("🟢 Produto clicado:", product);
    navigation.navigate('ProductDetail', {
      productId: product._id ?? '',
    });
  };


  const navigateToProductRegistration = () => {
    navigation.navigate('ProductRegistration');
  };

  const navigateToSupplierDetail = (supplier: any) => {
    navigation.navigate('SupplierDetail', {
      supplierId: supplier._id,
      supplierName: supplier.name,
      supplierCNPJ: supplier.cnpj,
      supplierPhone: supplier.phone,
      supplierEmail: supplier.email,
      supplierImage: supplier.image,
    });
  };

  const navigateToSupplierRegister = () => {
    navigation.navigate('SupplierRegistration');
  };

  const navigateToRealTimeMonitor = () => {
    navigation.navigate('RealTimeMonitor');
  };

  const navigateToCreditManagement = () => {
    navigation.navigate('CreditManagement');
  };

  const navigateToOrderDetails = () => {
    navigation.navigate('OrderDetails');
  };

  const navigateToOrderList = () => {
    navigation.navigate('OrderList');
  };

  const navigateToProductListForTrace = () => {
    navigation.navigate('ProductListForTrace');
  };

  const navigateToCertificationProductiveChain = () => {
    navigation.navigate('CertificationProductiveChain');
  };

  const navigateToPrecisionAgriculture = () => {
    navigation.navigate('PrecisionAgriculture');
  };

  const navigateToOptions = () => {
    navigation.navigate('Options');
  };

  const navigateToFarmRegistration = () => {
    navigation.navigate('FarmRegistration');
  };

  const navigateToPlantGuardAI = () => {
    navigation.navigate('PlantGuardAI');
  };

  return (
    <>
      <Appbar.Header elevated>
        <Menu
          visible={menuVisible}
          onDismiss={closeMenu}
          anchor={<Appbar.Action icon="menu" color="black" onPress={openMenu} />}
        >
          <Menu.Item onPress={navigateToSupplierList} title="Consultar Fornecedores" />
          <Menu.Item onPress={navigateToSupplierRegister} title="Cadastrar Fornecedor" />
          <Menu.Item onPress={navigateToProductList} title="Consultar Produtos" />
          <Menu.Item onPress={navigateToProductRegistration} title="Cadastrar Produto" />
          <Menu.Item onPress={navigateToRealTimeMonitor} title="Monitoramento em Tempo Real" />
          <Menu.Item onPress={navigateToCreditManagement} title="Gestão de Crédito Automatizada" />
          <Menu.Item onPress={navigateToOrderDetails} title="Detalhes do Pedido" />
          <Menu.Item onPress={navigateToOrderList} title="Lista de Pedidos" />
          <Menu.Item onPress={navigateToProductListForTrace} title="Rastreamento de Produtos" />
          <Menu.Item onPress={navigateToCertificationProductiveChain} title="Certificação de Cadeia Produtiva" />
          <Menu.Item onPress={navigateToPrecisionAgriculture} title="Agricultura de Precisão com IA" />
          <Menu.Item onPress={navigateToOptions} title="Opções" />
          <Menu.Item onPress={navigateToFarmRegistration} title="Dados da Fazenda" />
          <Menu.Item onPress={navigateToPlantGuardAI} title="PlantGuard AI - Scanner agrícola inteligente" />
        </Menu>
        <Appbar.Content title="Menu Principal" />
      </Appbar.Header>
      <View style={styles.weatherContainer}>
        <WeatherWidget />
      </View>

      <ScrollView contentContainerStyle={styles.container}>


        <Text style={styles.sectionTitle}>Fornecedores em Destaque</Text>
        <View style={styles.supplierGrid}>
          {displayedSuppliers.map((supplier) => (
            <TouchableOpacity
              key={supplier.id}
              onPress={() => navigateToSupplierDetail(supplier)}
            >
              <Card style={styles.supplierCard}>
                <Card.Cover source={{ uri: supplier.supplierImage }} style={styles.supplierImage} />
                <Card.Content>
                  <Title>{supplier.supplierName}</Title>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <Button mode="text" onPress={navigateToSupplierList} style={styles.viewMoreButton}>
          <Text>Ver mais</Text>
        </Button>

        <Text style={styles.sectionTitle}>Produtos em Destaque</Text>
        <Carousel
          data={products}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigateToProductDetail(item)}>
              <Card style={styles.productCard} key={item._id}>
                <Card.Cover source={{ uri: item.productImage }} style={styles.productImage} />
                <Card.Content>
                  <Text variant="titleLarge">{item.productName}</Text>
                  <Text variant="bodyMedium">{item.productDescription}</Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          )}
          width={screenWidth}
          height={200}
          loop
        />
      </ScrollView>
    </>
  );
};


export default HomeScreen;