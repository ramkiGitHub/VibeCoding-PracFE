/**
 * Dashboard Service
 * Handles all dashboard-related API calls and data processing
 */

class DashboardService {
    constructor() {
        this.cache = {
            data: null,
            timestamp: null,
            ttl: 60000 // Cache for 1 minute
        };
    }

    /**
     * Get all dashboard data in one call
     */
    async getDashboardData() {
        try {
            console.log('📊 Fetching dashboard data from backend...');
            
            // Check cache first
            if (this.isCacheValid()) {
                console.log('✓ Using cached data');
                return this.cache.data;
            }

            // Check if apiClient is available
            if (typeof apiClient === 'undefined') {
                console.warn('apiClient not loaded, using demo data');
                return this.getDemoData();
            }

            // Try to fetch all data in parallel for better performance
            const [stats, lowStock, recentTransactions, warehouseStats] = await Promise.all([
                this.getStatistics(),
                this.getLowStockItems(),
                this.getRecentTransactions(),
                this.getWarehouseStatistics()
            ]);

            // If we got here successfully, backend is available
            console.log('✅ Successfully fetched REAL data from backend:', stats);
            console.log('📈 Stats:', JSON.stringify(stats, null, 2));
            
            const dashboardData = {
                stats,
                lowStock,
                recentTransactions,
                warehouseStats,
                timestamp: new Date(),
                isDemoMode: false // Real data from backend
            };

            // Update cache
            this.cache.data = dashboardData;
            this.cache.timestamp = Date.now();

            return dashboardData;
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            console.error('Error details:', error.message);
            
            // Only use demo data if it's a connection error, not data errors
            if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('Network') || error.message.includes('ECONNREFUSED'))) {
                console.warn('⚠ Backend not available, using demo data');
                return this.getDemoData();
            }
            
            // For other errors (like empty responses), still try to show data but log the issue
            console.warn('⚠ Backend returned error, attempting to use demo data');
            return this.getDemoData();
        }
    }

    /**
     * Get demo/sample data for when backend is unavailable
     */
    getDemoData() {
        console.warn('🔴 USING DEMO DATA - Backend not available');
        return {
            stats: {
                totalProducts: 999,
                totalWarehouses: 99,
                lowStockCount: 88,
                todayTransactions: 77,
                totalValue: 999999,
                totalInventoryItems: 9999
            },
            lowStock: [
                { id: 101, product_name: 'Wireless Mouse', product_sku: 'WM-2024', quantity: 8, min_quantity: 20, warehouse_name: 'Main Warehouse' },
                { id: 102, product_name: 'USB-C Cable', product_sku: 'UC-150', quantity: 5, min_quantity: 30, warehouse_name: 'West Coast' },
                { id: 103, product_name: 'Laptop Stand', product_sku: 'LS-PRO', quantity: 12, min_quantity: 25, warehouse_name: 'Central' },
                { id: 104, product_name: 'Webcam HD', product_sku: 'WC-720', quantity: 7, min_quantity: 15, warehouse_name: 'East Coast' },
                { id: 105, product_name: 'Desk Lamp', product_sku: 'DL-LED', quantity: 15, min_quantity: 40, warehouse_name: 'South' },
                { id: 106, product_name: 'Keyboard Mechanical', product_sku: 'KB-MX', quantity: 9, min_quantity: 20, warehouse_name: 'Main Warehouse' },
                { id: 107, product_name: 'Monitor 24"', product_sku: 'MON-24', quantity: 4, min_quantity: 10, warehouse_name: 'West Coast' },
                { id: 108, product_name: 'Headset Wireless', product_sku: 'HS-BT', quantity: 11, min_quantity: 30, warehouse_name: 'Central' }
            ],
            recentTransactions: [
                { id: 501, type: 'IN', product_name: 'Office Chair', quantity: 25, warehouse_name: 'Main Warehouse', created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
                { id: 502, type: 'OUT', product_name: 'Desk Organizer', quantity: 15, warehouse_name: 'West Coast', created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
                { id: 503, type: 'IN', product_name: 'Whiteboard', quantity: 10, warehouse_name: 'Central', created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
                { id: 504, type: 'OUT', product_name: 'Printer Paper', quantity: 50, warehouse_name: 'East Coast', created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
                { id: 505, type: 'IN', product_name: 'Stapler Set', quantity: 30, warehouse_name: 'South', created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
                { id: 506, type: 'ADJUST', product_name: 'File Cabinet', quantity: 5, warehouse_name: 'Main Warehouse', created_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString() },
                { id: 507, type: 'OUT', product_name: 'Desk Mat', quantity: 20, warehouse_name: 'West Coast', created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
                { id: 508, type: 'IN', product_name: 'Cable Management', quantity: 40, warehouse_name: 'Central', created_at: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString() },
                { id: 509, type: 'OUT', product_name: 'Marker Set', quantity: 12, warehouse_name: 'East Coast', created_at: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() },
                { id: 510, type: 'IN', product_name: 'Desk Pad', quantity: 18, warehouse_name: 'South', created_at: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString() },
                { id: 511, type: 'TRANSFER', product_name: 'Monitor Arm', quantity: 8, warehouse_name: 'Main Warehouse', created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() },
                { id: 512, type: 'OUT', product_name: 'Pen Holder', quantity: 25, warehouse_name: 'West Coast', created_at: new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString() }
            ],
            warehouseStats: [
                { id: 1, name: 'Main Warehouse', location: 'New York', totalItems: 500, totalValue: 65000, itemCount: 20 },
                { id: 2, name: 'West Coast', location: 'Los Angeles', totalItems: 350, totalValue: 48500, itemCount: 15 },
                { id: 3, name: 'Central', location: 'Chicago', totalItems: 400, totalValue: 52000, itemCount: 18 },
                { id: 4, name: 'East Coast', location: 'Boston', totalItems: 300, totalValue: 38300, itemCount: 12 },
                { id: 5, name: 'South', location: 'Atlanta', totalItems: 460, totalValue: 42000, itemCount: 17 }
            ],
            timestamp: new Date(),
            isDemoMode: true
        };
    }

    /**
     * Get overall statistics
     */
    async getStatistics() {
        try {
            // Use the reports/quick-stats endpoint
            const stats = await apiClient.get('/reports/quick-stats');

            // Map backend response to frontend format
            return {
                totalProducts: stats.total_products || 0,
                totalWarehouses: stats.total_warehouses || 0,
                lowStockCount: stats.low_stock_alerts || 0,
                todayTransactions: stats.transactions_last_7_days || 0,
                totalValue: stats.total_inventory_value || 0,
                totalInventoryItems: stats.total_stock_quantity || 0
            };
        } catch (error) {
            console.error('Error fetching statistics:', error);
            throw error; // Propagate error to trigger demo mode
        }
    }

    /**
     * Get low stock items
     */
    async getLowStockItems() {
        try {
            const response = await apiClient.get('/inventory/', { skip: 0, limit: 100 });

            // Filter items with low stock (quantity < 20)
            const lowStockItems = response.items?.filter(item => item.quantity < 20) || [];

            // Sort by quantity (lowest first)
            lowStockItems.sort((a, b) => a.quantity - b.quantity);

            // Return top 10
            return lowStockItems.slice(0, 10);
        } catch (error) {
            console.error('Error fetching low stock items:', error);
            return [];
        }
    }

    /**
     * Get recent transactions
     */
    async getRecentTransactions() {
        try {
            const response = await apiClient.get('/transactions/', { skip: 0, limit: 10 });

            return response.items || [];
        } catch (error) {
            console.error('Error fetching recent transactions:', error);
            return [];
        }
    }

    /**
     * Get warehouse statistics
     */
    async getWarehouseStatistics() {
        try {
            const [warehouses, inventory] = await Promise.all([
                apiClient.get('/warehouses/', { skip: 0, limit: 100 }),
                apiClient.get('/inventory/', { skip: 0, limit: 1000 })
            ]);

            const warehouseStats = warehouses.items?.map(warehouse => {
                // Count items in this warehouse
                const itemsInWarehouse = inventory.items?.filter(
                    item => item.warehouse_id === warehouse.id
                ) || [];

                const totalItems = itemsInWarehouse.reduce(
                    (sum, item) => sum + item.quantity, 0
                );

                const totalValue = itemsInWarehouse.reduce(
                    (sum, item) => sum + (item.quantity * (item.unit_price || 0)), 0
                );

                return {
                    id: warehouse.id,
                    name: warehouse.name,
                    location: warehouse.location,
                    totalItems,
                    totalValue,
                    itemCount: itemsInWarehouse.length
                };
            }) || [];

            return warehouseStats;
        } catch (error) {
            console.error('Error fetching warehouse statistics:', error);
            return [];
        }
    }

    /**
     * Get inventory trends (last 7 days)
     */
    async getInventoryTrends() {
        try {
            const response = await apiClient.get('/transactions/', { skip: 0, limit: 1000 });

            const transactions = response.items || [];
            const last7Days = [];
            const today = new Date();

            // Generate last 7 days
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];

                const dayTransactions = transactions.filter(t => 
                    t.created_at?.startsWith(dateStr)
                );

                const inbound = dayTransactions
                    .filter(t => t.transaction_type === 'inbound')
                    .reduce((sum, t) => sum + t.quantity, 0);

                const outbound = dayTransactions
                    .filter(t => t.transaction_type === 'outbound')
                    .reduce((sum, t) => sum + t.quantity, 0);

                last7Days.push({
                    date: dateStr,
                    label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    inbound,
                    outbound,
                    net: inbound - outbound
                });
            }

            return last7Days;
        } catch (error) {
            console.error('Error fetching inventory trends:', error);
            // Return demo trend data
            return this.getDemoTrendData();
        }
    }

    /**
     * Get demo trend data
     */
    getDemoTrendData() {
        const last7Days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            last7Days.push({
                date: date.toISOString().split('T')[0],
                label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                inbound: Math.floor(Math.random() * 50) + 30,
                outbound: Math.floor(Math.random() * 40) + 20,
                net: 0
            });
        }

        return last7Days;
    }

    /**
     * Get top products by quantity
     */
    async getTopProducts(limit = 5) {
        try {
            const response = await apiClient.get('/inventory/', { skip: 0, limit: 100 });

            const items = response.items || [];
            
            // Sort by quantity
            items.sort((a, b) => b.quantity - a.quantity);

            return items.slice(0, limit);
        } catch (error) {
            console.error('Error fetching top products:', error);
            return [];
        }
    }

    /**
     * Check if cache is valid
     */
    isCacheValid() {
        if (!this.cache.data || !this.cache.timestamp) {
            return false;
        }

        const age = Date.now() - this.cache.timestamp;
        return age < this.cache.ttl;
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.cache.data = null;
        this.cache.timestamp = null;
    }

    /**
     * Refresh dashboard data (bypass cache)
     */
    async refresh() {
        this.clearCache();
        return await this.getDashboardData();
    }
}

// Create singleton instance
const dashboardService = new DashboardService();
