/**
 * Product Service
 * Handles all product-related API calls and data processing
 */

class ProductService {
    constructor() {
        this.cache = {
            categories: null,
            manufacturers: null,
            timestamp: null,
            ttl: 300000 // Cache for 5 minutes
        };
    }

    /**
     * Get all products with pagination and filters
     */
    async getProducts(params = {}) {
        try {
            const defaultParams = {
                skip: 0,
                limit: 20,
                include_inactive: false
            };
            
            const queryParams = { ...defaultParams, ...params };
            return await apiClient.get('/products/', queryParams);
        } catch (error) {
            console.error('Error fetching products:', error);
            throw error;
        }
    }

    /**
     * Search products
     */
    async searchProducts(searchTerm, params = {}) {
        try {
            console.log('🔎 ProductService.searchProducts called with:', {
                searchTerm,
                params
            });
            
            const searchParams = {
                q: searchTerm,
                ...params
            };
            
            console.log('📡 Calling API with params:', searchParams);
            const result = await apiClient.get('/products/search', searchParams);
            
            console.log('📦 Raw API response type:', Array.isArray(result) ? 'Array' : 'Object');
            console.log('📦 Raw API response:', result);
            
            // Handle different response formats
            // Search endpoint returns array directly, not {total, items}
            let normalizedResult;
            if (Array.isArray(result)) {
                console.log('✨ Converting array response to standard format');
                normalizedResult = {
                    total: result.length,
                    items: result
                };
            } else {
                normalizedResult = result;
            }
            
            console.log('✅ Search API response:', {
                total: normalizedResult.total,
                itemsCount: normalizedResult.items?.length,
                items: normalizedResult.items
            });
            
            return normalizedResult;
        } catch (error) {
            console.error('❌ Error searching products:', error);
            throw error;
        }
    }

    /**
     * Get product by ID
     */
    async getProductById(id) {
        try {
            return await apiClient.get(`/products/${id}`);
        } catch (error) {
            console.error(`Error fetching product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Get product by SKU
     */
    async getProductBySku(sku) {
        try {
            return await apiClient.get(`/products/sku/${sku}`);
        } catch (error) {
            console.error(`Error fetching product with SKU ${sku}:`, error);
            throw error;
        }
    }

    /**
     * Create new product
     */
    async createProduct(productData) {
        try {
            return await apiClient.post('/products/', productData);
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    }

    /**
     * Update product (full update)
     */
    async updateProduct(id, productData) {
        try {
            return await apiClient.put(`/products/${id}`, productData);
        } catch (error) {
            console.error(`Error updating product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Partial update product
     */
    async patchProduct(id, updates) {
        try {
            return await apiClient.patch(`/products/${id}`, updates);
        } catch (error) {
            console.error(`Error patching product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Archive product
     */
    async archiveProduct(id) {
        try {
            return await apiClient.patch(`/products/${id}/archive`);
        } catch (error) {
            console.error(`Error archiving product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Activate product
     */
    async activateProduct(id) {
        try {
            return await apiClient.patch(`/products/${id}/activate`);
        } catch (error) {
            console.error(`Error activating product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Deactivate product
     */
    async deactivateProduct(id) {
        try {
            return await apiClient.patch(`/products/${id}/deactivate`);
        } catch (error) {
            console.error(`Error deactivating product ${id}:`, error);
            throw error;
        }
    }

    /**
     * Get all categories
     */
    async getCategories() {
        try {
            // Check cache first
            if (this.isCacheValid() && this.cache.categories) {
                return this.cache.categories;
            }

            const categories = await apiClient.get('/products/categories');
            
            // Update cache
            this.cache.categories = categories;
            this.cache.timestamp = Date.now();
            
            return categories;
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    }

    /**
     * Get all manufacturers
     */
    async getManufacturers() {
        try {
            // Check cache first
            if (this.isCacheValid() && this.cache.manufacturers) {
                return this.cache.manufacturers;
            }

            const manufacturers = await apiClient.get('/products/manufacturers');
            
            // Update cache
            this.cache.manufacturers = manufacturers;
            this.cache.timestamp = Date.now();
            
            return manufacturers;
        } catch (error) {
            console.error('Error fetching manufacturers:', error);
            throw error;
        }
    }

    /**
     * Check if cache is valid
     */
    isCacheValid() {
        if (!this.cache.timestamp) return false;
        return (Date.now() - this.cache.timestamp) < this.cache.ttl;
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.cache = {
            categories: null,
            manufacturers: null,
            timestamp: null,
            ttl: 300000
        };
    }

    /**
     * Format price for display
     */
    formatPrice(price) {
        return `₹${parseFloat(price).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    }

    /**
     * Get status badge class
     */
    getStatusBadgeClass(status) {
        const statusMap = {
            'ACTIVE': 'bg-success',
            'INACTIVE': 'bg-warning',
            'ARCHIVED': 'bg-secondary'
        };
        return statusMap[status] || 'bg-secondary';
    }

    /**
     * Get status display text
     */
    getStatusText(status) {
        const statusMap = {
            'ACTIVE': 'Active',
            'INACTIVE': 'Inactive',
            'ARCHIVED': 'Archived'
        };
        return statusMap[status] || status;
    }
}

// Create global product service instance
const productService = new ProductService();
