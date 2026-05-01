export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  category: string;
  description?: string;
  imageUrl?: string;
  updatedAt: any;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  createdAt: any;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface UserProfile {
  id: string;
  email: string;
  role: 'admin' | 'customer';
  shoppingList: string[];
  cart: CartItem[];
  fcmToken?: string;
  photoURL?: string;
  address?: string;
  createdAt?: any;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'promotion';
  targetUserId: string;
  createdAt: any;
  read: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: any;
}

export interface PriceAlert {
  id: string;
  productId: string;
  userId: string;
  threshold: number;
  active: boolean;
}

export type ViewType = 'dashboard' | 'inventory' | 'orders' | 'reports' | 'my-orders' | 'wishlist' | 'browse' | 'currency-converter' | 'profile' | 'cart';
