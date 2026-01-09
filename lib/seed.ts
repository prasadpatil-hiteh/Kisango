// IMPORTANT: This script is intended to be run from the command line.
// It populates the Firestore database with initial data from `src/lib/data.ts`.
// Usage: npx tsx src/lib/seed.ts

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, writeBatch, doc } from 'firebase/firestore';
import { products, jobs, lands } from './data';
import { firebaseConfig } from '../firebase/config';
import { placeholderImages } from './placeholder-images';

// Directly initialize Firebase with the provided config.
// This is the robust way to ensure the script connects to the database.
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

async function seedDatabase() {
  try {
    console.log('Starting to seed the database...');

    // Create a batch write operation
    const batch = writeBatch(db);

    // Seed Products
    const productsRef = collection(db, 'products');
    let productCount = 0;
    for (const product of products) {
      if (!product.id) continue;
      const productDoc = doc(productsRef, product.id);
      
      const placeholder = placeholderImages.find(p => p.id === product.imageId);

      batch.set(productDoc, {
        ...product,
        imageUrl: placeholder?.imageUrl || ''
      });
      productCount++;
    }
    console.log(`Prepared ${productCount} products for seeding.`);

    // Seed Jobs
    const jobsRef = collection(db, 'jobs');
    let jobCount = 0;
    for (const job of jobs) {
      if (!job.id) continue;
      const jobDoc = doc(jobsRef, job.id);
      batch.set(jobDoc, job);
      jobCount++;
    }
    console.log(`Prepared ${jobCount} jobs for seeding.`);

    // Seed Land Leases
    const landLeasesRef = collection(db, 'landLeases');
    let landCount = 0;
    for (const land of lands) {
      if (!land.id) continue;
      const landDoc = doc(landLeasesRef, land.id);
      
      const placeholder = placeholderImages.find(p => p.id === land.imageId);

      batch.set(landDoc, {
        ...land,
        imageUrl: placeholder?.imageUrl || ''
      });
      landCount++;
    }
    console.log(`Prepared ${landCount} land leases for seeding.`);
    
    // Commit the batch
    await batch.commit();
    console.log('Database seeding completed successfully!');

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1); // Exit with error code if seeding fails
  }
}

seedDatabase().then(() => {
    console.log('Seeding finished.');
}).catch((e) => {
    console.error(e);
});
