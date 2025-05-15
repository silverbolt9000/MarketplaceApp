export type RootStackParamList = {
  Home: undefined;
  ProductDetail:
  {
    productId: string;
    productName: string;
    productDescription: string;
    productPrice: number;
    productImage: string;
    productQuantity: number;
  };
  ProductList: undefined;
  ProductRegistration: undefined;
  Cart: undefined;
  Checkout: undefined;
  SupplierDetail: {
    supplierId: string;
    supplierName: string;
    supplierCNPJ: string;
    supplierPhone: string;
    supplierEmail: string;
    supplierImage: string;
  };
  SupplierRegistration: undefined;
  SupplierList: undefined;
  RealTimeMonitor: undefined;
  CreditManagement: undefined;
  OrderDetails: undefined;
  OrderList: undefined;
  ProductListForTrace: undefined;
  TrackingProductiveChain: { productId: string };
  CertificationProductiveChain: undefined;
  PrecisionAgriculture: undefined;
  WeatherDetails: undefined;
  Options: undefined;
};

