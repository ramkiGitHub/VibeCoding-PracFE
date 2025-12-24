/**
 * Warehouse Service
 * Handles all warehouse-related API calls
 */

const warehouseService = {
    /**
     * Get all warehouses with pagination
     */
    async getWarehouses(params = {}) {
        try {
            return await api.get('/warehouses', params);
        } catch (error) {
            console.error('Error fetching warehouses:', error);
            throw error;
        }
    },

    /**
     * Get warehouse by ID
     */
    async getWarehouseById(id) {
        try {
            return await api.get(`/warehouses/${id}`);
        } catch (error) {
            console.error(`Error fetching warehouse ${id}:`, error);
            throw error;
        }
    },

    /**
     * Get warehouse by code
     */
    async getWarehouseByCode(code) {
        try {
            return await api.get(`/warehouses/code/${code}`);
        } catch (error) {
            console.error(`Error fetching warehouse by code ${code}:`, error);
            throw error;
        }
    },

    /**
     * Get all available cities
     */
    async getCities() {
        try {
            return await api.get('/warehouses/cities');
        } catch (error) {
            console.error('Error fetching cities:', error);
            throw error;
        }
    },

    /**
     * Get warehouses by city
     */
    async getWarehousesByCity(city, params = {}) {
        try {
            return await api.get(`/warehouses/city/${encodeURIComponent(city)}`, params);
        } catch (error) {
            console.error(`Error fetching warehouses for city ${city}:`, error);
            throw error;
        }
    },

    /**
     * Create new warehouse
     */
    async createWarehouse(warehouseData) {
        try {
            return await api.post('/warehouses', warehouseData);
        } catch (error) {
            console.error('Error creating warehouse:', error);
            throw error;
        }
    },

    /**
     * Update warehouse (full update)
     */
    async updateWarehouse(id, warehouseData) {
        try {
            return await api.put(`/warehouses/${id}`, warehouseData);
        } catch (error) {
            console.error(`Error updating warehouse ${id}:`, error);
            throw error;
        }
    },

    /**
     * Activate warehouse
     */
    async activateWarehouse(id) {
        try {
            return await api.patch(`/warehouses/${id}/activate`);
        } catch (error) {
            console.error(`Error activating warehouse ${id}:`, error);
            throw error;
        }
    },

    /**
     * Deactivate warehouse
     */
    async deactivateWarehouse(id) {
        try {
            return await api.patch(`/warehouses/${id}/deactivate`);
        } catch (error) {
            console.error(`Error deactivating warehouse ${id}:`, error);
            throw error;
        }
    },

    /**
     * Archive warehouse
     */
    async archiveWarehouse(id) {
        try {
            return await api.patch(`/warehouses/${id}/archive`);
        } catch (error) {
            console.error(`Error archiving warehouse ${id}:`, error);
            throw error;
        }
    }
};
