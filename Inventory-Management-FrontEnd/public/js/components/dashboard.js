/**
 * Dashboard Component
 * Professional dashboard with real data, charts, and widgets
 */

class Dashboard {
    constructor() {
        this.charts = {};
        this.refreshInterval = null;
    }

    /**
     * Render the complete dashboard
     */
    async render() {
        const mainContent = document.getElementById('main-content');

        // Show loading state
        mainContent.innerHTML = this.getLoadingTemplate();

        // Small delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 300));

        try {
            // Fetch dashboard data (will use demo data if backend unavailable)
            const data = await dashboardService.getDashboardData();

            // Ensure data is valid
            if (!data || !data.stats) {
                throw new Error('Invalid data received');
            }

            // Render dashboard
            mainContent.innerHTML = this.getTemplate(data);

            // Initialize components
            await this.initializeComponents(data);

            // Setup auto-refresh (every 2 minutes)
            this.startAutoRefresh();

            // Show demo mode notification ONCE per session if backend is not available
            const hasShownNotification = sessionStorage.getItem('demoModeNotified');
            if (data.isDemoMode && !hasShownNotification) {
                console.warn('Demo mode is active - backend unavailable');
                sessionStorage.setItem('demoModeNotified', 'true');
                setTimeout(() => {
                    toast.warning('Backend API not available. Showing sample data from demo mode.');
                }, 500);
            } else if (!data.isDemoMode) {
                console.log('✓ Backend is connected - showing real data');
                sessionStorage.removeItem('demoModeNotified');
            }

        } catch (error) {
            console.error('Dashboard render error:', error);
            
            // Force demo mode on any error
            try {
                console.log('Attempting to load with demo data...');
                const demoData = dashboardService.getDemoData();
                mainContent.innerHTML = this.getTemplate(demoData);
                await this.initializeComponents(demoData);
                // Show toast only once per session
                const hasShownNotification = sessionStorage.getItem('demoModeNotified');
                if (!hasShownNotification) {
                    sessionStorage.setItem('demoModeNotified', 'true');
                    setTimeout(() => {
                        toast.warning('Backend API not available. Showing sample data from demo mode.');
                    }, 500);
                }
            } catch (fallbackError) {
                console.error('Fallback error:', fallbackError);
                const errorMessage = 'Unable to load dashboard. Please refresh the page.';
                mainContent.innerHTML = this.getErrorTemplate(errorMessage);
            }
        }
    }

    /**
     * Initialize dashboard components
     */
    async initializeComponents(data) {
        try {
            // Setup event listeners
            this.setupEventListeners();
        } catch (error) {
            console.error('Error initializing components:', error);
            // Don't throw - let dashboard show with whatever worked
        }
    }

    /**
     * Get dashboard template
     */
    getTemplate(data) {
        return `
            <!-- Dashboard Header -->
            <div class="page-header d-print-none mb-4" style="padding: 0 1.5rem;">
                <div class="row align-items-center">
                    <div class="col">
                        <h2 class="page-title mb-2">Dashboard</h2>
                        <p class="text-muted mb-0">Welcome to StockFlow - Your Inventory Management Platform</p>
                    </div>
                    <div class="col-auto">
                        <button class="btn btn-primary" id="refresh-dashboard">
                            <i class="ti ti-refresh me-2"></i>
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            <!-- KPI Cards - Horizontal Layout -->
            <div style="padding: 0 1.5rem;">
                <div class="row row-cards">
                    ${this.getKPICardsHTML(data.stats)}
                </div>
            </div>
        `;
    }

    /**
     * Format currency value to Crore/Lakh (Indian number system)
     */
    formatCurrency(value) {
        if (value >= 10000000) {
            return `₹${(value / 10000000).toFixed(2)} Cr`;
        } else if (value >= 100000) {
            return `₹${(value / 100000).toFixed(2)} L`;
        } else if (value >= 1000) {
            return `₹${(value / 1000).toFixed(2)}K`;
        }
        return `₹${value.toFixed(2)}`;
    }

    /**
     * Get KPI Cards HTML
     */
    getKPICardsHTML(stats) {
        const kpis = [
            {
                label: 'TOTAL PRODUCTS',
                value: stats.totalProducts,
                displayValue: stats.totalProducts.toLocaleString(),
                subtitle: 'Active products in system',
                color: 'primary'
            },
            {
                label: 'WAREHOUSES',
                value: stats.totalWarehouses,
                displayValue: stats.totalWarehouses,
                subtitle: 'Storage locations',
                color: 'info'
            },
            {
                label: 'INVENTORY VALUE',
                value: stats.totalValue,
                displayValue: this.formatCurrency(stats.totalValue),
                subtitle: 'Total stock value',
                color: 'success'
            },
            {
                label: 'LOW STOCK ITEMS',
                value: stats.lowStockCount,
                displayValue: stats.lowStockCount,
                subtitle: 'Need attention',
                color: stats.lowStockCount > 0 ? 'danger' : 'success'
            }
        ];

        return kpis.map(kpi => `
            <div class="col-12 col-md-6 col-xl-3">
                <div class="card kpi-card-clean">
                    <div class="card-body">
                        <div class="kpi-label-clean text-muted mb-2">${kpi.label}</div>
                        <div class="kpi-value-clean text-${kpi.color} mb-1" data-value="${kpi.value}">${kpi.displayValue}</div>
                        <div class="kpi-subtitle-clean text-muted small">${kpi.subtitle}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    /**
     * Get Inventory Trends Chart HTML
     */
    getInventoryTrendsChartHTML() {
        return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <i class="ti ti-chart-line me-2"></i>
                        Inventory Trends (Last 7 Days)
                    </h3>
                </div>
                <div class="card-body">
                    <canvas id="inventory-trends-chart" height="80"></canvas>
                </div>
            </div>
        `;
    }

    /**
     * Get Warehouse Distribution Chart HTML
     */
    getWarehouseDistributionChartHTML() {
        return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <i class="ti ti-building-warehouse me-2"></i>
                        Warehouse Distribution
                    </h3>
                </div>
                <div class="card-body">
                    <canvas id="warehouse-distribution-chart"></canvas>
                </div>
            </div>
        `;
    }

    /**
     * Get Low Stock Widget HTML
     */
    getLowStockWidgetHTML(items) {
        if (!items || items.length === 0) {
            return `
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="ti ti-alert-triangle me-2"></i>
                            Low Stock Alerts
                        </h3>
                    </div>
                    <div class="card-body text-center py-5">
                        <div class="empty">
                            <div class="empty-icon">
                                <i class="ti ti-check-circle text-success" style="font-size: 3rem;"></i>
                            </div>
                            <p class="empty-title">All stock levels are healthy</p>
                            <p class="empty-subtitle text-muted">
                                No items are currently running low on stock.
                            </p>
                        </div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <i class="ti ti-alert-triangle me-2"></i>
                        Low Stock Alerts
                        <span class="badge bg-warning ms-2">${items.length}</span>
                    </h3>
                    <div class="card-actions">
                        <a href="#inventory" class="btn btn-sm btn-primary" data-route="inventory">
                            View All
                        </a>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="list-group list-group-flush">
                        ${items.slice(0, 5).map(item => `
                            <div class="list-group-item">
                                <div class="row align-items-center">
                                    <div class="col-auto">
                                        <span class="avatar avatar-sm" style="background-color: ${this.getStockLevelColor(item.quantity)};">
                                            ${item.quantity}
                                        </span>
                                    </div>
                                    <div class="col">
                                        <div class="fw-bold">Product ID: ${item.product_id}</div>
                                        <div class="text-muted small">
                                            Warehouse ID: ${item.warehouse_id}
                                        </div>
                                    </div>
                                    <div class="col-auto">
                                        <span class="badge bg-${this.getStockBadgeColor(item.quantity)}">
                                            ${item.quantity} units
                                        </span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Get Recent Activity Widget HTML
     */
    getRecentActivityWidgetHTML(transactions) {
        if (!transactions || transactions.length === 0) {
            return `
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">
                            <i class="ti ti-activity me-2"></i>
                            Recent Activity
                        </h3>
                    </div>
                    <div class="card-body text-center py-5">
                        <div class="empty">
                            <div class="empty-icon">
                                <i class="ti ti-database text-muted" style="font-size: 3rem;"></i>
                            </div>
                            <p class="empty-title">No recent transactions</p>
                        </div>
                    </div>
                </div>
            `;
        }

        return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <i class="ti ti-activity me-2"></i>
                        Recent Activity
                    </h3>
                    <div class="card-actions">
                        <a href="#transactions" class="btn btn-sm btn-primary" data-route="transactions">
                            View All
                        </a>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="list-group list-group-flush">
                        ${transactions.slice(0, 5).map(txn => `
                            <div class="list-group-item">
                                <div class="row align-items-center">
                                    <div class="col-auto">
                                        <span class="avatar avatar-sm bg-${this.getTransactionColor(txn.transaction_type)}">
                                            <i class="ti ${this.getTransactionIcon(txn.transaction_type)}"></i>
                                        </span>
                                    </div>
                                    <div class="col">
                                        <div class="fw-bold text-capitalize">
                                            ${txn.transaction_type}
                                        </div>
                                        <div class="text-muted small">
                                            Product ID: ${txn.product_id} • Qty: ${txn.quantity}
                                        </div>
                                    </div>
                                    <div class="col-auto">
                                        <div class="text-muted small">
                                            ${this.formatDate(txn.created_at)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Get Quick Actions HTML
     */
    getQuickActionsHTML() {
        const actions = [
            { icon: 'ti-plus', label: 'Add Product', route: 'products', color: 'primary' },
            { icon: 'ti-download', label: 'New Stock In', route: 'transactions', color: 'success' },
            { icon: 'ti-upload', label: 'Stock Out', route: 'transactions', color: 'danger' },
            { icon: 'ti-exchange', label: 'Transfer Stock', route: 'transactions', color: 'info' },
            { icon: 'ti-file-analytics', label: 'Generate Report', route: 'reports', color: 'warning' },
            { icon: 'ti-building-warehouse', label: 'Manage Warehouses', route: 'warehouses', color: 'purple' }
        ];

        return `
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">
                        <i class="ti ti-bolt me-2"></i>
                        Quick Actions
                    </h3>
                </div>
                <div class="card-body">
                    <div class="row g-3">
                        ${actions.map(action => `
                            <div class="col-6 col-md-4 col-lg-2">
                                <a href="#${action.route}" 
                                   class="btn btn-outline-${action.color} w-100 quick-action-btn" 
                                   data-route="${action.route}">
                                    <i class="ti ${action.icon} mb-2" style="font-size: 2rem;"></i>
                                    <div class="small">${action.label}</div>
                                </a>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Initialize charts
     */
    async initializeCharts(data) {
        try {
            // Load Chart.js if not already loaded
            if (typeof Chart === 'undefined') {
                await this.loadChartJS();
            }

            // Inventory Trends Chart
            await this.createInventoryTrendsChart();

            // Warehouse Distribution Chart
            if (data.warehouseStats && data.warehouseStats.length > 0) {
                await this.createWarehouseDistributionChart(data.warehouseStats);
            }
        } catch (error) {
            console.error('Error initializing charts:', error);
            // Don't throw - charts are optional
        }
    }

    /**
     * Load Chart.js library
     */
    async loadChartJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Create Inventory Trends Chart
     */
    async createInventoryTrendsChart() {
        const trends = await dashboardService.getInventoryTrends();
        const ctx = document.getElementById('inventory-trends-chart');

        if (this.charts.inventoryTrends) {
            this.charts.inventoryTrends.destroy();
        }

        this.charts.inventoryTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: trends.map(t => t.label),
                datasets: [
                    {
                        label: 'Inbound',
                        data: trends.map(t => t.inbound),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Outbound',
                        data: trends.map(t => t.outbound),
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }

    /**
     * Create Warehouse Distribution Chart
     */
    async createWarehouseDistributionChart(warehouseStats) {
        const ctx = document.getElementById('warehouse-distribution-chart');

        if (this.charts.warehouseDistribution) {
            this.charts.warehouseDistribution.destroy();
        }

        const colors = ['#1e3a8a', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

        this.charts.warehouseDistribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: warehouseStats.map(w => w.name || `Warehouse ${w.id}`),
                datasets: [{
                    data: warehouseStats.map(w => w.totalItems),
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                return `${label}: ${value} items`;
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Animate KPI cards
     */
    animateKPICards() {
        const kpiValues = document.querySelectorAll('.kpi-value-clean');
        
        kpiValues.forEach(el => {
            const target = parseInt(el.dataset.value);
            const duration = 1000;
            const steps = 30;
            const increment = target / steps;
            let current = 0;
            let step = 0;

            const timer = setInterval(() => {
                current += increment;
                step++;
                
                if (step >= steps) {
                    el.textContent = target.toLocaleString();
                    clearInterval(timer);
                } else {
                    el.textContent = Math.floor(current).toLocaleString();
                }
            }, duration / steps);
        });
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Refresh button
        const refreshBtn = document.getElementById('refresh-dashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async () => {
                refreshBtn.disabled = true;
                refreshBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Refreshing...';
                
                try {
                    await this.render();
                    toast.success('Dashboard refreshed successfully');
                } catch (error) {
                    toast.error('Failed to refresh dashboard');
                }
            });
        }
    }

    /**
     * Start auto-refresh
     */
    startAutoRefresh() {
        // Clear existing interval
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }

        // Refresh every 2 minutes
        this.refreshInterval = setInterval(async () => {
            try {
                await dashboardService.refresh();
                await this.render();
                console.log('Dashboard auto-refreshed');
            } catch (error) {
                console.error('Auto-refresh failed:', error);
            }
        }, 120000);
    }

    /**
     * Stop auto-refresh
     */
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    /**
     * Destroy dashboard (cleanup)
     */
    destroy() {
        this.stopAutoRefresh();
        
        // Destroy charts
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        
        this.charts = {};
    }

    /**
     * Helper methods
     */
    getStockLevelColor(quantity) {
        if (quantity < 10) return '#ef4444';
        if (quantity < 20) return '#f59e0b';
        return '#10b981';
    }

    getStockBadgeColor(quantity) {
        if (quantity < 10) return 'danger';
        if (quantity < 20) return 'warning';
        return 'success';
    }

    getTransactionColor(type) {
        const colors = {
            'inbound': 'success',
            'outbound': 'danger',
            'transfer': 'info',
            'adjustment': 'warning'
        };
        return colors[type] || 'secondary';
    }

    getTransactionIcon(type) {
        const icons = {
            'inbound': 'ti-download',
            'outbound': 'ti-upload',
            'transfer': 'ti-exchange',
            'adjustment': 'ti-adjustments'
        };
        return icons[type] || 'ti-receipt';
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        
        return date.toLocaleDateString();
    }

    formatTime(date) {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getLoadingTemplate() {
        return `
            <div class="container-fluid">
                <div class="d-flex justify-content-center align-items-center" style="min-height: 60vh;">
                    <div class="text-center">
                        <div class="spinner-border text-primary mb-3" style="width: 3rem; height: 3rem;"></div>
                        <h3 class="text-muted">Loading Dashboard...</h3>
                        <p class="text-muted">Fetching latest data from the server</p>
                    </div>
                </div>
            </div>
        `;
    }

    getErrorTemplate(message) {
        return `
            <div class="container-fluid">
                <div class="empty" style="padding: 4rem 1rem;">
                    <div class="empty-icon">
                        <i class="ti ti-alert-triangle text-danger" style="font-size: 4rem;"></i>
                    </div>
                    <p class="empty-title" style="font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem;">
                        Failed to Load Dashboard
                    </p>
                    <p class="empty-subtitle text-muted" style="max-width: 500px; margin: 0 auto 1.5rem;">
                        ${message || 'Unable to connect to the backend server'}
                    </p>
                    <div class="alert alert-info" style="max-width: 600px; margin: 0 auto 2rem; text-align: left;">
                        <h4 class="alert-title">Troubleshooting Steps:</h4>
                        <ol class="mb-0" style="padding-left: 1.5rem;">
                            <li>Ensure the FastAPI backend is running on <code>http://localhost:8000</code></li>
                            <li>Check your browser console for detailed error messages</li>
                            <li>Verify network connectivity</li>
                            <li>Try refreshing the page</li>
                        </ol>
                    </div>
                    <div class="empty-action">
                        <button class="btn btn-primary btn-lg" onclick="dashboard.render()">
                            <i class="ti ti-refresh me-2"></i>
                            Retry Now
                        </button>
                        <a href="${CONFIG.API.BASE_URL}/docs" target="_blank" class="btn btn-outline-secondary btn-lg ms-2">
                            <i class="ti ti-external-link me-2"></i>
                            Check API Docs
                        </a>
                    </div>
                </div>
            </div>
        `;
    }
}

// Create singleton instance
const dashboard = new Dashboard();
