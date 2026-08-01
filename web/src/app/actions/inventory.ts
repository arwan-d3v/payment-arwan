'use server'

import { adminDb } from '@/lib/firebase-admin';
import { Product } from '@/types/firestore';

export async function addProductAction(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
  try {
    const timestamp = new Date();
    const docRef = adminDb.collection('products').doc();
    
    await docRef.set({
      warehouseStock: 0,
      soldCount: 0,
      ...productData,
      createdAt: timestamp,
      updatedAt: timestamp
    });
    
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Error adding product:', error);
    return { success: false, error: error.message };
  }
}

export async function updateProductAction(id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>) {
  try {
    const docRef = adminDb.collection('products').doc(id);
    
    await docRef.update({
      ...productData,
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error: any) {
    console.error('Error updating product:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteProductAction(id: string) {
  try {
    const docRef = adminDb.collection('products').doc(id);
    await docRef.delete();
    
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return { success: false, error: error.message };
  }
}

export async function addBatchProductsAction(products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]) {
  try {
    const timestamp = new Date();
    const batch = adminDb.batch();
    
    // Firestore batch limit is 500 writes
    // If the array is larger, we would chunk it, but for MVP we assume < 500.
    
    products.forEach((productData) => {
      const docRef = adminDb.collection('products').doc();
      batch.set(docRef, {
        warehouseStock: 0,
        soldCount: 0,
        ...productData,
        createdAt: timestamp,
        updatedAt: timestamp
      });
    });

    await batch.commit();
    return { success: true, count: products.length };
  } catch (error: any) {
    console.error('Error adding batch products:', error);
    return { success: false, error: error.message };
  }
}

