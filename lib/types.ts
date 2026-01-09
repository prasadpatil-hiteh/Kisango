export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  seller: string;
  imageId: string;
  rating: number;
  reviews: number;
  description?: string;
  sellerId: string; 
  imageUrl?: string;
  email: string;
  quantity: number;
};

export type Job = {
  id: string;
  title: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  location: string;
  salary: string;
  description: string;
  employerId: string;
  email: string; // Denormalized employer email
  employerPhone?: string; // Denormalized employer phone
  crop?: string;
  duration?: string;
  workersNeeded: number;
  imageUrl?: string;
};

export type Land = {
  id: string;
  title: string;
  location: string;
  area: string;
  price: string;
  imageId: string;
  description?: string;
  landownerId: string;
  email: string; // Denormalized landowner email
  imageUrl?: string;
};

export type CartItem = {
  id: string; // cart item id from firestore
  productId: string;
  quantity: number;
  product: Product;
};

// This represents the structure of an item within an Order document in Firestore
export type OrderItem = {
  productId: string;
  quantity: number;
  product: Product;
}

export type Order = {
    id: string;
    orderDate: string;
    customerId: string;
    shippingAddress: string;
    status: 'Pending' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Rejected';
    total: number;
    items: OrderItem[];
    paymentMethod: 'wallet' | 'cod';
}

export type JobApplication = {
    id: string;
    jobId: string;
    applicantId: string;
    applicationDate: string;
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
    resumeUrl?: string;
}

export type Wallet = {
    id: string;
    userId: string;
    balance: number;
}

export type Transaction = {
    id: string;
    date: string;
    description: string;
    amount: number;
    type: 'credit' | 'debit';
}

export type UserProfile = {
    id: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
    address?: string;
    isAdmin?: boolean;
}

export type KYC = {
  id: string;
  userId: string;
  documentType: string;
  documentNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  submissionDate: string;
  documentFileName?: string;
  photoFileName?: string;
}

export type Blog = {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string;
    date: string;
    imageId: string;
}
