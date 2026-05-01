import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp,
  getDocs,
  where,
  arrayUnion,
  arrayRemove,
  limit
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from 'firebase/storage';
import { db, auth, storage } from './firebase';
import { Product, Order, UserProfile, Notification, Review, PriceAlert, CartItem } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Price Alerts
export const subscribeToUserPriceAlerts = (uid: string, callback: (alerts: PriceAlert[]) => void) => {
  const q = query(collection(db, 'priceAlerts'), where('userId', '==', uid));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PriceAlert)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `priceAlerts/${uid}`);
  });
};

export const setPriceAlert = async (alert: Omit<PriceAlert, 'id'>) => {
  const q = query(
    collection(db, 'priceAlerts'), 
    where('userId', '==', alert.userId), 
    where('productId', '==', alert.productId)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    await updateDoc(doc(db, 'priceAlerts', snap.docs[0].id), { 
      threshold: alert.threshold,
      active: true 
    });
  } else {
    await addDoc(collection(db, 'priceAlerts'), { ...alert, active: true });
  }
};

export const removePriceAlert = async (uid: string, productId: string) => {
  const q = query(
    collection(db, 'priceAlerts'), 
    where('userId', '==', uid), 
    where('productId', '==', productId)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    await deleteDoc(doc(db, 'priceAlerts', snap.docs[0].id));
  }
};

// Reviews
export const addReview = async (review: Omit<Review, 'id' | 'createdAt'>) => {
  try {
    await addDoc(collection(db, 'reviews'), {
      ...review,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'reviews');
  }
};

export const subscribeToReviews = (productId: string, callback: (reviews: Review[]) => void) => {
  const q = query(
    collection(db, 'reviews'), 
    where('productId', '==', productId), 
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `reviews/${productId}`);
  });
};

// User Profile
export const subscribeToProfile = (uid: string, callback: (profile: UserProfile | null) => void) => {
  return onSnapshot(doc(db, 'users', uid), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() } as UserProfile);
    else callback(null);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  });
};

export const toggleFavorite = async (uid: string, productId: string, isFav: boolean) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    shoppingList: isFav ? arrayUnion(productId) : arrayRemove(productId)
  });
};

export const updateProfile = async (uid: string, updates: Partial<UserProfile>) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
};

export const clearCart = async (uid: string) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { cart: [] });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cart`);
  }
};

export const updateCart = async (uid: string, productId: string, quantity: number) => {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDocs(query(collection(db, 'users'), where('__name__', '==', uid)));
    if (snap.empty) return;
    
    const userData = snap.docs[0].data() as UserProfile;
    const currentCart = userData.cart || [];
    const itemIndex = currentCart.findIndex(item => item.productId === productId);
    
    let newCart = [...currentCart];
    if (itemIndex > -1) {
      if (quantity <= 0) {
        newCart.splice(itemIndex, 1);
      } else {
        newCart[itemIndex].quantity = quantity;
      }
    } else if (quantity > 0) {
      newCart.push({ productId, quantity });
    }
    
    await updateDoc(userRef, { cart: newCart });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/cart`);
  }
};

// Products
export const subscribeToProducts = (callback: (products: Product[]) => void) => {
  const q = query(collection(db, 'products'), orderBy('name'));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    callback(products);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'products');
  });
};

export const addProduct = async (product: Omit<Product, 'id' | 'updatedAt'>) => {
  try {
    await addDoc(collection(db, 'products'), {
      ...product,
      updatedAt: serverTimestamp()
    });
    // Notify all customers about new product? (In a real app)
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
};

export const updateProduct = async (id: string, updates: Partial<Product>) => {
  try {
    const productRef = doc(db, 'products', id);
    const snapBefore = await getDocs(query(collection(db, 'products'), where('__name__', '==', id)));
    const oldPrice = snapBefore.docs[0]?.data().price;
    const productName = snapBefore.docs[0]?.data().name;

    await updateDoc(productRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });

    // If price decreased, check alerts
    if (updates.price !== undefined && oldPrice !== undefined && updates.price < oldPrice) {
      const q = query(
        collection(db, 'priceAlerts'), 
        where('productId', '==', id),
        where('active', '==', true)
      );
      const alertsSnap = await getDocs(q);
      
      for (const alertDoc of alertsSnap.docs) {
        const alert = alertDoc.data() as PriceAlert;
        if (updates.price <= alert.threshold) {
          await addNotification({
            title: 'Price Drop Alert!',
            message: `${productName} is now ₹${updates.price}! (Below your ₹${alert.threshold} target)`,
            type: 'promotion',
            targetUserId: alert.userId,
            read: false
          });
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
};

export const deleteProduct = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
};

// Orders
export const placeOrder = async (order: Omit<Order, 'id' | 'createdAt'>) => {
  try {
    const orderRef = await addDoc(collection(db, 'orders'), {
      ...order,
      userId: auth.currentUser?.uid || 'guest',
      createdAt: serverTimestamp()
    });

    // Notify admin
    await addNotification({
      title: 'New Order Received',
      message: `New order # ${orderRef.id.slice(-5)} from ${order.customerName}`,
      type: 'order',
      targetUserId: 'admin', // Special ID or handle server-side
      read: false
    });

    // Update stock
    for (const item of order.items) {
      const productRef = doc(db, 'products', item.productId);
      const snap = await getDocs(query(collection(db, 'products'), where('__name__', '==', item.productId)));
      if (!snap.empty) {
        const currentStock = snap.docs[0].data().stock;
        await updateDoc(productRef, { 
          stock: currentStock - item.quantity,
          updatedAt: serverTimestamp()
        });
      }
    }

    // Clear cart if authenticated user
    const uid = auth.currentUser?.uid;
    if (uid) {
      await clearCart(uid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'orders');
  }
};

export const subscribeToOrders = (callback: (orders: Order[]) => void) => {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'orders');
  });
};

export const updateOrderStatus = async (orderId: string, status: Order['status']) => {
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
    // Also send a notification to the customer
    const orderSnap = await getDocs(query(collection(db, 'orders'), where('__name__', '==', orderId)));
    if (!orderSnap.empty) {
      const orderData = orderSnap.docs[0].data();
      await addNotification({
        title: 'Order Status Updated',
        message: `Your order # ${orderId.slice(-5)} is now ${status}`,
        type: 'order',
        targetUserId: orderData.userId,
        read: false
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
};

export const subscribeToMyOrders = (uid: string, callback: (orders: Order[]) => void) => {
  const q = query(collection(db, 'orders'), where('userId', '==', uid), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `orders/my/${uid}`);
  });
};

// Notifications
export const addNotification = async (notif: Omit<Notification, 'id' | 'createdAt'>) => {
  await addDoc(collection(db, 'notifications'), {
    ...notif,
    createdAt: serverTimestamp()
  });
};

export const subscribeToNotifications = (uid: string, callback: (notifs: Notification[]) => void) => {
  const q = query(
    collection(db, 'notifications'), 
    where('targetUserId', 'in', [uid, 'all']), 
    orderBy('createdAt', 'desc'), 
    limit(20)
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `notifications/${uid}`);
  });
};

export const markNotificationAsRead = async (id: string) => {
  await updateDoc(doc(db, 'notifications', id), { read: true });
};

// Storage
export const uploadImage = async (file: File, path: string): Promise<string> => {
  try {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

