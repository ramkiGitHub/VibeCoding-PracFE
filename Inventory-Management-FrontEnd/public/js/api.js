/**
 * StockFlow - API Client
 * Handles all API communications with the backend
 */

class APIClient {
    constructor(baseURL) {
        this.baseURL = baseURL || CONFIG.API.BASE_URL;
        this.timeout = CONFIG.API.TIMEOUT;
    }

    /**
     * Make an HTTP request
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
            signal: controller.signal,
        };

        const config = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);
            clearTimeout(timeoutId);

            // Handle non-JSON responses
            const contentType = response.headers.get('content-type');
            let data;
            
            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                throw {
                    status: response.status,
                    statusText: response.statusText,
                    data: data,
                };
            }

            return data;
        } catch (error) {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw {
                    status: 408,
                    statusText: 'Request Timeout',
                    message: 'Request took too long to complete',
                };
            }

            throw error;
        }
    }

    /**
     * GET request
     */
    async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        return this.request(url, { method: 'GET' });
    }

    /**
     * POST request
     */
    async post(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    /**
     * PUT request
     */
    async put(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    /**
     * PATCH request
     */
    async patch(endpoint, data = {}) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    /**
     * DELETE request
     */
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // ============================================
    // Products API
    // ============================================

    async getProducts(params = {}) {
        return this.get('/products/', params);
    }

    async getProduct(productId) {
        return this.get(`/products/${productId}`);
    }

    async createProduct(data) {
        return this.post('/products/', data);
    }

    async updateProduct(productId, data) {
        return this.put(`/products/${productId}`, data);
    }

    async deleteProduct(productId) {
        return this.delete(`/products/${productId}`);
    }

    async getProductBySKU(sku) {
        return this.get(`/products/sku/${sku}`);
    }

    async getProductsByCategory(category, params = {}) {
        return this.get(`/products/category/${category}`, params);
    }

    async getProductsByStatus(status, params = {}) {
        return this.get(`/products/status/${status}`, params);
    }

    async activateProduct(productId) {
        return this.patch(`/products/${productId}/activate`);
    }

    async deactivateProduct(productId) {
        return this.patch(`/products/${productId}/deactivate`);
    }

    async archiveProduct(productId) {
        return this.patch(`/products/${productId}/archive`);
    }

    // ============================================
    // Warehouses API
    // ============================================

    async getWarehouses(params = {}) {
        return this.get('/warehouses/', params);
    }

    async getWarehouse(warehouseId) {
        return this.get(`/warehouses/${warehouseId}`);
    }

    async createWarehouse(data) {
        return this.post('/warehouses/', data);
    }

    async updateWarehouse(warehouseId, data) {
        return this.put(`/warehouses/${warehouseId}`, data);
    }

    async deleteWarehouse(warehouseId) {
        return this.delete(`/warehouses/${warehouseId}`);
    }

    async getWarehousesByCity(city, params = {}) {
        return this.get(`/warehouses/city/${city}`, params);
    }

    async getWarehousesByStatus(status, params = {}) {
        return this.get(`/warehouses/status/${status}`, params);
    }

    async getWarehouseUtilization(warehouseId) {
        return this.get(`/warehouses/${warehouseId}/utilization`);
    }

    // ============================================
    // Inventory API
    // ============================================

    async getInventory(params = {}) {
        return this.get('/inventory/', params);
    }

    async getInventoryByWarehouse(warehouseId, params = {}) {
        return this.get(`/inventory/warehouse/${warehouseId}`, params);
    }

    async getInventoryByProduct(productId, params = {}) {
        return this.get(`/inventory/product/${productId}`, params);
    }

    async getLowStockItems(params = {}) {
        return this.get('/inventory/low-stock', params);
    }

    async adjustStock(data) {
        return this.post('/inventory/adjust', data);
    }

    async transferStock(data) {
        return this.post('/inventory/transfer', data);
    }

    async getStockLevel(warehouseId, productId) {
        return this.get(`/inventory/warehouse/${warehouseId}/product/${productId}`);
    }

    // ============================================
    // Transactions API
    // ============================================

    async getTransactions(params = {}) {
        return this.get('/transactions/', params);
    }

    async getTransaction(transactionId) {
        return this.get(`/transactions/${transactionId}`);
    }

    async getTransactionsByType(type, params = {}) {
        return this.get(`/transactions/type/${type}`, params);
    }

    async getTransactionsByWarehouse(warehouseId, params = {}) {
        return this.get(`/transactions/warehouse/${warehouseId}`, params);
    }

    async getTransactionsByProduct(productId, params = {}) {
        return this.get(`/transactions/product/${productId}`, params);
    }

    async getTransactionsByDateRange(startDate, endDate, params = {}) {
        return this.get('/transactions/date-range', {
            start_date: startDate,
            end_date: endDate,
            ...params,
        });
    }

    async getTransactionsByReference(reference) {
        return this.get(`/transactions/reference/${reference}`);
    }

    async getTransactionSummary(params = {}) {
        return this.get('/transactions/summary', params);
    }

    // ============================================
    // Reports API
    // ============================================

    async getStockLevelReport(params = {}) {
        return this.get('/reports/stock-levels', params);
    }

    async getInventoryMovementReport(startDate, endDate, params = {}) {
        return this.get('/reports/inventory-movement', {
            start_date: startDate,
            end_date: endDate,
            ...params,
        });
    }

    async getWarehouseUtilizationReport(params = {}) {
        return this.get('/reports/warehouse-utilization', params);
    }

    async getProductPerformanceReport(startDate, endDate, params = {}) {
        return this.get('/reports/product-performance', {
            start_date: startDate,
            end_date: endDate,
            ...params,
        });
    }

    async exportReport(reportType, format, params = {}) {
        const endpoint = `/reports/${reportType}/export/${format}`;
        return this.get(endpoint, params);
    }

    // ============================================
    // Dashboard/Analytics
    // ============================================

    async getDashboardStats() {
        return this.get('/dashboard/stats');
    }
}

// Create global API client instance
const api = new APIClient(CONFIG.API.BASE_URL);const apiClient = api; // Alias for compatibility