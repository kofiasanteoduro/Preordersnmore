

export type ProductCategory =
  | 'Electronics'
  | 'Home Appliances'
  | 'Fitness Equipment'
  | 'Home Improvement'
  | 'Fashion'
  | 'Building Materials'
  | 'Gadgets'
  | 'Cosmetics'
  | 'Jewellery'
  | 'Apparel';

export type ProductTier = 'High End' | 'Premium' | 'Economy';

export type ProductAvailability = 'Pre-order' | 'Available' | 'Out of Stock';

export type Currency = 'GHS' | 'USD' | 'GBP';

export type Product = {
  id: string;
  name: string;
  model: string;
  description: string;
  longDescription: string;
  price: number;
  priceBulk: number;
  currency: Currency;
  bulkQuantityThreshold: number;
  images: string[];
  brand: string;
  category: ProductCategory;
  subCategory: string;
  tier: ProductTier;
  availability: ProductAvailability;
};

export type Order = {
  id: string;
  userId: string;
  customerName: string;
  email: string;
  address: string;
  items: CartItem[];
  total: number;
  status: 'Pending Payment' | 'Processing' | 'Awaiting Shipping Payment' | 'Shipped' | 'Delivered';
  orderDate: string;
  shippingCost?: number;
  shippingPaymentStatus?: 'Pending' | 'Paid';
  shippingPaymentId?: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Message = {
  role: 'user' | 'model';
  content: string;
};

export type ChatSession = {
  id: string;
  startTime: string;
  messages: Message[];
};

export type TransactionType = 'Credit' | 'Debit';
export type TransactionStatus = 'Completed' | 'Pending' | 'Failed';

export type Transaction = {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string; 
  type: TransactionType;
  amount: number;
  currency: Currency;
  description: string;
  status: TransactionStatus;
  transactionDate: string; // ISO 8601
  paymentMethod?: string;
  referenceId?: string;
};
