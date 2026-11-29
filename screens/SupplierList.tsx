import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { Card, Title, Button, Text, Avatar, FAB } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getSuppliers } from '../services/middleware/mongodb-api-connections';

// Tipo para fornecedor
interface Supplier {
  _id?: string;
  supplierName: string;
  supplierCNPJ: string;
  supplierPhone: string;
  supplierEmail: string;
  supplierImage: string;
}

// Tipo de navegação
type SupplierListNavigationProp = StackNavigationProp<RootStackParamList, 'SupplierDetail' | 'SupplierRegistration'>;

const SupplierList: React.FC = () => {
  const navigation = useNavigation<SupplierListNavigationProp>();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Função para buscar fornecedores da API
  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const data = await getSuppliers();
        setSuppliers(data);
      } catch (error) {
        console.error('Erro ao carregar fornecedores:', error);
        setError('Erro ao carregar fornecedores');
      } finally {
        setLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  // Função para navegar para os detalhes do fornecedor
  const navigateToSupplierDetail = (supplier: Supplier) => {
    navigation.navigate('SupplierDetail', {
      supplierId: supplier._id || '',
      supplierName: supplier.supplierName,
      supplierCNPJ: supplier.supplierCNPJ,
      supplierPhone: supplier.supplierPhone,
      supplierEmail: supplier.supplierEmail,
      supplierImage: supplier.supplierImage,
    });
  };

  // Função para navegar para a tela de cadastro de fornecedores
  const navigateToSupplierRegistration = () => {
    navigation.navigate('SupplierRegistration');
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#6200ea" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.sectionTitle}>Lista de Fornecedores</Text>
          {suppliers.map((supplier) => (
            <Card key={supplier._id} style={styles.card}>
              <View style={styles.cardContent}>
                <Avatar.Image size={64} source={{ uri: supplier.supplierImage }} />
                <View style={styles.supplierInfo}>
                  <Title>{supplier.supplierName}</Title>
                  <Text>CNPJ: {supplier.supplierCNPJ}</Text>
                  <Text>Telefone: {supplier.supplierPhone}</Text>
                  <Text>Email: {supplier.supplierEmail}</Text>
                </View>
              </View>
              <Card.Actions>
                <Button onPress={() => navigateToSupplierDetail(supplier)}>Ver Detalhes</Button>
              </Card.Actions>
            </Card>
          ))}
        </ScrollView>
      )}

      {/* Botão flutuante para adicionar novo fornecedor */}
      <FAB
        style={styles.fab}
        small
        icon="plus"
        label="Adicionar Fornecedor"
        onPress={navigateToSupplierRegistration}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  scrollContainer: {
    paddingBottom: 80,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  supplierInfo: {
    marginLeft: 16,
    flex: 1,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default SupplierList;
