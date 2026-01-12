import { describe, it, expect } from 'vitest';
import { getInStockProducts, getProductsByCategory, getProductsByVendor, searchProducts, getCategories, getProductById, MOCK_PRODUCTS } from '../lib/mock-data/products';

describe('Stock Filtering Functions', () => {
  describe('getInStockProducts', () => {
    it('should return only products that are in stock', () => {
      const inStockProducts = getInStockProducts();
      
      // All returned products should have inStock = true
      inStockProducts.forEach(product => {
        expect(product.inStock).toBe(true);
      });
      
      // Should have fewer products than total (some are out of stock)
      expect(inStockProducts.length).toBeLessThan(MOCK_PRODUCTS.length);
    });

    it('should not include out of stock products', () => {
      const inStockProducts = getInStockProducts();
      const outOfStockIds = MOCK_PRODUCTS
        .filter(p => !p.inStock)
        .map(p => p.id);
      
      inStockProducts.forEach(product => {
        expect(outOfStockIds).not.toContain(product.id);
      });
    });
  });

  describe('getProductsByCategory', () => {
    it('should return only in-stock products for a given category', () => {
      const vegetables = getProductsByCategory('Vegetables');
      
      vegetables.forEach(product => {
        expect(product.category).toBe('Vegetables');
        expect(product.inStock).toBe(true);
      });
    });

    it('should return empty array for non-existent category', () => {
      const products = getProductsByCategory('NonExistentCategory');
      expect(products).toHaveLength(0);
    });
  });

  describe('getProductsByVendor', () => {
    it('should return only in-stock products for a given vendor', () => {
      const products = getProductsByVendor('vendor_001');
      
      products.forEach(product => {
        expect(product.vendorId).toBe('vendor_001');
        expect(product.inStock).toBe(true);
      });
    });

    it('should return empty array for non-existent vendor', () => {
      const products = getProductsByVendor('non_existent_vendor');
      expect(products).toHaveLength(0);
    });
  });

  describe('searchProducts', () => {
    it('should search by product name (case insensitive)', () => {
      const results = searchProducts('tomatoes');
      
      expect(results.length).toBeGreaterThan(0);
      results.forEach(product => {
        expect(product.inStock).toBe(true);
        expect(
          product.name.toLowerCase().includes('tomatoes') ||
          product.description.toLowerCase().includes('tomatoes')
        ).toBe(true);
      });
    });

    it('should search by product description', () => {
      const results = searchProducts('fresh');
      
      expect(results.length).toBeGreaterThan(0);
      results.forEach(product => {
        expect(product.inStock).toBe(true);
      });
    });

    it('should return empty array for no matches', () => {
      const results = searchProducts('xyznonexistent');
      expect(results).toHaveLength(0);
    });

    it('should not return out of stock products', () => {
      // Search for a term that might match out of stock items
      const results = searchProducts('milk');
      
      results.forEach(product => {
        expect(product.inStock).toBe(true);
      });
    });
  });

  describe('getCategories', () => {
    it('should return unique categories sorted alphabetically', () => {
      const categories = getCategories();
      
      expect(categories.length).toBeGreaterThan(0);
      
      // Check sorted
      const sortedCategories = [...categories].sort();
      expect(categories).toEqual(sortedCategories);
      
      // Check unique
      const uniqueCategories = [...new Set(categories)];
      expect(categories).toEqual(uniqueCategories);
    });
  });

  describe('getProductById', () => {
    it('should return product by ID (including out of stock)', () => {
      const product = getProductById('prod_001');
      
      expect(product).toBeDefined();
      expect(product?.id).toBe('prod_001');
    });

    it('should return out of stock products too', () => {
      // Find an out of stock product
      const outOfStockProduct = MOCK_PRODUCTS.find(p => !p.inStock);
      
      if (outOfStockProduct) {
        const product = getProductById(outOfStockProduct.id);
        expect(product).toBeDefined();
        expect(product?.inStock).toBe(false);
      }
    });

    it('should return undefined for non-existent ID', () => {
      const product = getProductById('non_existent_id');
      expect(product).toBeUndefined();
    });
  });
});

describe('Mock Data Integrity', () => {
  it('should have products with all required fields', () => {
    MOCK_PRODUCTS.forEach(product => {
      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.description).toBeDefined();
      expect(product.price).toBeGreaterThan(0);
      expect(product.category).toBeDefined();
      expect(product.vendorId).toBeDefined();
      expect(product.vendorName).toBeDefined();
      expect(typeof product.inStock).toBe('boolean');
      expect(typeof product.stockQuantity).toBe('number');
    });
  });

  it('should have consistent stock status and quantity', () => {
    MOCK_PRODUCTS.forEach(product => {
      if (product.inStock) {
        expect(product.stockQuantity).toBeGreaterThan(0);
      } else {
        expect(product.stockQuantity).toBe(0);
      }
    });
  });

  it('should have mix of in-stock and out-of-stock products', () => {
    const inStockCount = MOCK_PRODUCTS.filter(p => p.inStock).length;
    const outOfStockCount = MOCK_PRODUCTS.filter(p => !p.inStock).length;
    
    expect(inStockCount).toBeGreaterThan(0);
    expect(outOfStockCount).toBeGreaterThan(0);
  });
});
