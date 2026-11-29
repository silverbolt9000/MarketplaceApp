/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Appbar, Card, Text, ActivityIndicator, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import Carousel from 'react-native-reanimated-carousel';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import WeatherWidget from '../components/HgWeather/HgWeatherWidget';
import { getSuppliers, getAllProducts } from '../services/middleware/mongodb-api-connections';
import { styles as oldStyles } from '../styles/home';
import { useHeader } from '../context/HeaderContext';
import MainHeader from 'components/MainHeader';
import { resolveImageUrl } from '../utils/imageUrl';

const { width: screenWidth } = Dimensions.get('window');


type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { setHeader } = useHeader();

  useEffect(() => {
    setHeader({
      title: 'Início',
      showBackButton: false,
      showAlerts: true,
      showProfile: true,
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        const [suppliersRes, productsRes] = await Promise.allSettled([
          getSuppliers({ sellerType: 'supplier' }),
          getAllProducts({ listingType: 'produce', limit: 8 }),
        ]);

        if (!mounted) return;

        if (suppliersRes.status === 'fulfilled') {
          setSuppliers(
            Array.isArray(suppliersRes.value)
              ? suppliersRes.value.slice(0, 2)
              : []
          );
        } else {
          console.log('❌ Suppliers error:', suppliersRes.reason);
        }

        if (productsRes.status === 'fulfilled') {
          setProducts(
            Array.isArray(productsRes.value)
              ? productsRes.value
              : []
          );
        } else {
          console.log('❌ Products error:', productsRes.reason);
        }

      } catch (err) {
        console.log('❌ Erro geral Home:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, []);


  if (loading) {
    return (
      <View style={oldStyles.loadingContainer}>
        <ActivityIndicator size="large" animating color="#4CAF50" />
        <Text style={oldStyles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <>
      {/* WEATHER */}
      <View style={{ padding: 10 }}>
        <WeatherWidget />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>

        {/* QUICK ACTIONS */}
        <Text style={{ fontSize: 20, marginLeft: 15, marginVertical: 10, fontWeight: '600' }}>
          Acesso Rápido
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
          {quickActions.map(action => (
            <TouchableOpacity
              key={action.label}
              onPress={() => (navigation as any).navigate(action.route, action.params)}
              style={{
                width: '28%',
                margin: '2%',
                backgroundColor: '#fff',
                elevation: 3,
                borderRadius: 14,
                paddingVertical: 18,
                alignItems: 'center',
              }}
            >
              <IconButton icon={action.icon} size={30} iconColor="#0a7" />
              <Text style={{ fontSize: 12, fontWeight: '600', textAlign: 'center' }}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* PRODUÇÃO À VENDA */}
        <Text style={sectionTitle}>Produção à venda</Text>
        {products.length === 0 ? (
          <TouchableOpacity onPress={() => navigation.navigate('MyListings')} style={{ marginHorizontal: 15, marginBottom: 8 }}>
            <Text style={{ color: '#666' }}>Nenhuma produção anunciada ainda. Toque aqui para anunciar a sua.</Text>
          </TouchableOpacity>
        ) : (
          <Carousel
            data={products}
            width={screenWidth}
            height={230}
            loop={products.length > 1}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
              >
                <Card style={{ marginHorizontal: 10 }}>
                  {!!item.productImage && <Card.Cover source={{ uri: resolveImageUrl(item.productImage) }} style={{ height: 120 }} />}
                  <Card.Content>
                    <Text style={{ fontSize: 18, fontWeight: '700' }}>{item.productName}</Text>
                    <Text>
                      R$ {Number(item.productPrice).toFixed(2)} / {item.unit ?? 'unidade'} · {item.productQuantity} disponíveis
                    </Text>
                    <Text style={{ color: '#666' }} numberOfLines={1}>
                      {[item.supplierId?.supplierName, [item.farmId?.address?.city, item.farmId?.address?.state].filter(Boolean).join('/')].filter(Boolean).join(' · ')}
                    </Text>
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            )}
          />
        )}
        <TouchableOpacity
          onPress={() => navigation.navigate('ProductList', { listingType: 'produce' })}
          style={{ alignSelf: 'center', marginVertical: 8 }}
        >
          <Text style={{ color: '#0a7' }}>Ver todo o mercado da produção</Text>
        </TouchableOpacity>

        {/* SUPPLIERS */}
        <Text style={sectionTitle}>Fornecedores de insumos</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          {suppliers.map((supplier: any) => (
            <TouchableOpacity
              key={supplier._id}
              onPress={() => navigation.navigate('SupplierDetail', {
                supplierId: supplier._id,
                supplierName: supplier.supplierName,
                supplierCNPJ: supplier.supplierCNPJ,
                supplierPhone: supplier.supplierPhone,
                supplierEmail: supplier.supplierEmail,
                supplierImage: supplier.supplierImage,
              })}
            >
              <Card style={cardStyle}>
                <Card.Cover source={{ uri: resolveImageUrl(supplier.supplierImage) }} style={{ height: 90 }} />
                <Card.Content>
                  <Text>{supplier.supplierName}</Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('SupplierList')}
          style={{ alignSelf: 'center', marginVertical: 8 }}
        >
          <Text style={{ color: '#0a7' }}>Ver mais fornecedores</Text>
        </TouchableOpacity>

      </ScrollView>
    </>
  );
}

const sectionTitle = {
  fontSize: 20,
  fontWeight: '600' as const,
  marginLeft: 15,
  marginVertical: 10,
};


const cardStyle = {
  width: screenWidth * 0.4,
  marginHorizontal: 10,
  marginBottom: 15,
  elevation: 3,
  borderRadius: 14,
  backgroundColor: '#fff',
  shadowColor: '#000',
  shadowOffset: {
    width: 0,
    height: 2,
  },
  shadowOpacity: 0.25,
  shadowRadius: 3.84,
};

const quickActions: { icon: string; label: string; route: string; params?: object }[] = [
  { icon: 'storefront', label: 'Mercado da produção', route: 'ProductList', params: { listingType: 'produce' } },
  { icon: 'sprout', label: 'Vender produção', route: 'MyListings' },
  { icon: 'package-variant', label: 'Insumos', route: 'ProductList', params: { listingType: 'input' } },
  { icon: 'account-group', label: 'Fornecedores', route: 'SupplierList' },
  { icon: 'receipt', label: 'Pedidos', route: 'OrderList' },
  { icon: 'barn', label: 'Fazendas', route: 'FarmRegistration' },
  { icon: 'radar', label: 'Monitoramento', route: 'DevicesTelemetryScreen' },
  { icon: 'robot', label: 'PlantGuard AI', route: 'PlantGuardAI' },
  { icon: 'qrcode', label: 'Rastreabilidade', route: 'LotList' },
  { icon: 'leaf', label: 'Agri Precision', route: 'PrecisionAgriculture' },
  { icon: 'cog', label: 'Opções', route: 'Options' },
];
