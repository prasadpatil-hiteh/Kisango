import type { Product, Job, Land, CartItem } from './types';
import { placeholderImages } from './placeholder-images';

const rawProducts: Omit<Product, 'imageUrl'>[] = [
  { id: '1', name: 'Fresh Tomatoes', category: 'Vegetables', price: 40, unit: 'kg', seller: 'Ram\'s Farm', imageId: 'product-1', rating: 4.5, reviews: 120, quantity: 100, sellerId: 'seller-rams-farm', email: 'seller@example.com' },
  { id: '2', name: 'Organic Potatoes', category: 'Vegetables', price: 30, unit: 'kg', seller: 'Sita\'s Fields', imageId: 'product-2', rating: 4.7, reviews: 98, quantity: 150, sellerId: 'seller-sitas-fields', email: 'seller@example.com' },
  { id: '3', name: 'Red Onions', category: 'Vegetables', price: 50, unit: 'kg', seller: 'Laxman Gardens', imageId: 'product-3', rating: 4.2, reviews: 78, quantity: 200, sellerId: 'seller-laxman-gardens', email: 'seller@example.com' },
  { id: '4', name: 'Sweet Carrots', category: 'Vegetables', price: 60, unit: 'kg', seller: 'Ram\'s Farm', imageId: 'product-4', rating: 4.8, reviews: 150, quantity: 120, sellerId: 'seller-rams-farm', email: 'seller@example.com' },
  { id: '5', name: 'Basmati Rice', category: 'Grains', price: 120, unit: 'kg', seller: 'Punjab Grains Co.', imageId: 'product-6', rating: 4.9, reviews: 320, quantity: 500, sellerId: 'seller-punjab-grains-co.', email: 'seller@example.com' },
  { id: '6', name: 'Whole Wheat', category: 'Grains', price: 45, unit: 'kg', seller: 'Haryana Mills', imageId: 'product-5', rating: 4.6, reviews: 210, quantity: 400, sellerId: 'seller-haryana-mills', email: 'seller@example.com' },
  { id: '7', name: 'Sweet Corn', category: 'Vegetables', price: 25, unit: 'piece', seller: 'Sita\'s Fields', imageId: 'product-7', rating: 4.4, reviews: 65, quantity: 300, sellerId: 'seller-sitas-fields', email: 'seller@example.com' },
  { id: '8', name: 'Fresh Cow Milk', category: 'Dairy', price: 55, unit: 'litre', seller: 'Gokul Dairy', imageId: 'product-8', rating: 4.9, reviews: 450, quantity: 80, sellerId: 'seller-gokul-dairy', email: 'seller@example.com' },
  { id: '9', name: 'Shimla Apples', category: 'Fruits', price: 150, unit: 'kg', seller: 'Himalayan Orchards', imageId: 'product-9', rating: 4.8, reviews: 280, quantity: 90, sellerId: 'seller-himalayan-orchards', email: 'seller@example.com' },
  { id: '10', name: 'Robusta Bananas', category: 'Fruits', price: 40, unit: 'dozen', seller: 'Kerala Farms', imageId: 'product-10', rating: 4.5, reviews: 180, quantity: 250, sellerId: 'seller-kerala-farms', email: 'seller@example.com' },
];

const enrichedProducts: Product[] = rawProducts.map(product => {
    const placeholder = placeholderImages.find(p => p.id === product.imageId);
    return {
        ...product,
        imageUrl: placeholder?.imageUrl || ''
    };
});

export const products: Product[] = enrichedProducts;

export const jobs: Job[] = [
  { id: '1', title: 'Farm Hand', type: 'Full-time', location: 'Nashik, Maharashtra', salary: '₹12,000/month', description: 'General farm duties including planting, harvesting, and irrigation.', employerId: 'employer-1', email: 'employer@example.com', employerPhone: '919876543210', workersNeeded: 5 },
  { id: '2', title: 'Tractor Operator', type: 'Full-time', location: 'Ludhiana, Punjab', salary: '₹18,000/month', description: 'Operate and maintain tractors and other farm machinery.', employerId: 'employer-2', email: 'employer@example.com', employerPhone: '919876543211', workersNeeded: 1 },
  { id: '3', title: 'Crop Supervisor', type: 'Full-time', location: 'Guntur, Andhra Pradesh', salary: '₹25,000/month', description: 'Oversee crop health, pest control, and workforce management.', employerId: 'employer-3', email: 'employer@example.com', employerPhone: '919876543212', workersNeeded: 2 },
  { id: '4', title: 'Harvesting Labor', type: 'Contract', location: 'Mysore, Karnataka', salary: '₹400/day', description: 'Seasonal work for harvesting sugarcane crop.', employerId: 'employer-4', email: 'employer@example.com', employerPhone: '919876543213', workersNeeded: 20 },
  { id: '5', title: 'Dairy Farm Worker', type: 'Part-time', location: 'Anand, Gujarat', salary: '₹8,000/month', description: 'Assist with milking, feeding, and cleaning at a dairy farm.', employerId: 'employer-5', email: 'employer@example.com', employerPhone: '919876543214', workersNeeded: 3 },
  { id: '6', title: 'Greenhouse Manager', type: 'Full-time', location: 'Pune, Maharashtra', salary: '₹30,000/month', description: 'Manage all operations of a commercial greenhouse.', employerId: 'employer-6', email: 'employer@example.com', employerPhone: '919876543215', workersNeeded: 1 },
];

const rawLands: Omit<Land, 'imageUrl'>[] = [
  { id: '1', title: '5 Acre Fertile Land', location: 'Baramati, Maharashtra', area: '5 Acres', price: '₹50,000/year', imageId: 'land-1', landownerId: 'landowner-1', email: 'landowner@example.com', description: 'Well-irrigated land suitable for sugarcane and horticulture. Comes with a farmhouse and electricity connection.' },
  { id: '2', title: '10 Acre Black Soil Land', location: 'Hospet, Karnataka', area: '10 Acres', price: '₹80,000/year', imageId: 'land-2', landownerId: 'landowner-2', email: 'landowner@example.com', description: 'Rich black soil ideal for cotton and pulses cultivation. Borewell on site with ample water supply.' },
  { id: '3', title: '2 Acre Land with Well', location: 'Pollachi, Tamil Nadu', area: '2 Acres', price: '₹30,000/year', imageId: 'land-3', landownerId: 'landowner-3', email: 'landowner@example.com', description: 'Perfect for coconut groves and vegetable farming. Includes an open well with a motor pump.' },
  { id: '4', title: 'Canal Irrigated Land', location: 'Amritsar, Punjab', area: '8 Acres', price: '₹1,20,000/year', imageId: 'land-1', landownerId: 'landowner-4', email: 'landowner@example.com', description: 'Highly fertile land with direct access to canal water, suitable for wheat and rice cultivation.' },
];

const enrichedLands: Land[] = rawLands.map(land => {
    const placeholder = placeholderImages.find(p => p.id === land.imageId);
    return {
        ...land,
        imageUrl: placeholder?.imageUrl || ''
    };
});

export const lands: Land[] = enrichedLands;

export const cartItems: CartItem[] = [
    { id: 'cart-1', productId: products[0].id, quantity: 2, product: products[0] },
    { id: 'cart-2', productId: products[4].id, quantity: 5, product: products[4] },
    { id: 'cart-3', productId: products[7].id, quantity: 3, product: products[7] },
]
