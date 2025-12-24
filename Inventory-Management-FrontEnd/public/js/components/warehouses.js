/**
 * Warehouses Component
 * Displays list of warehouses with city filters
 */

class WarehousesComponent {
    constructor() {
        this.warehouses = [];
        this.cities = [];
        this.currentCity = ''; // Empty means all cities
        this.currentPage = 1;
        this.itemsPerPage = 24; // 24 cards for nice grid (2-3-4 columns)
        this.totalItems = 0;
        this.sortBy = 'code';
        this.sortOrder = 'asc';
    }

    async init() {
        console.log('Warehouses component initialized');
        await this.render();
    }

    async render() {
        try {
            // Fetch data in parallel
            const [warehousesData, citiesData] = await Promise.all([
                this.fetchWarehouses(),
                this.fetchCities()
            ]);

            const html = this.getTemplate(warehousesData, citiesData);
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.innerHTML = html;
                this.attachEventListeners();
            }
        } catch (error) {
            console.error('Error rendering warehouses:', error);
            this.showError(error.message);
        }
    }

    async fetchCities() {
        try {
            this.cities = await warehouseService.getCities();
            return this.cities;
        } catch (error) {
            console.error('Error fetching cities:', error);
            return [];
        }
    }

    async fetchWarehouses() {
        try {
            const params = {
                skip: (this.currentPage - 1) * this.itemsPerPage,
                limit: this.itemsPerPage,
                include_inactive: true
            };

            let warehousesData;
            if (this.currentCity) {
                warehousesData = await warehouseService.getWarehousesByCity(this.currentCity, params);
            } else {
                warehousesData = await warehouseService.getWarehouses(params);
            }

            // Handle both array and object responses
            if (Array.isArray(warehousesData)) {
                this.warehouses = warehousesData;
                this.totalItems = warehousesData.length;
            } else {
                this.warehouses = warehousesData.items || warehousesData;
                this.totalItems = warehousesData.total || (Array.isArray(this.warehouses) ? this.warehouses.length : 0);
            }

            return warehousesData;
        } catch (error) {
            console.error('Error fetching warehouses:', error);
            throw error;
        }
    }

    getTemplate(warehousesData, cities) {
        const warehouses = Array.isArray(warehousesData) ? warehousesData : (warehousesData.items || []);
        
        // Calculate summary stats
        const totalWarehouses = this.totalItems;
        const activeWarehouses = warehouses.filter(w => w.status === 'ACTIVE').length;
        const totalCapacity = warehouses.reduce((sum, w) => sum + (w.capacity || 0), 0);

        return `
            <div class="container-xl">
                <!-- Page Header -->
                <div class="page-header d-print-none">
                    <div class="row align-items-center">
                        <div class="col">
                            <h2 class="page-title">
                                <i class="ti ti-building-warehouse me-2"></i>
                                Warehouses Management
                            </h2>
                            <div class="text-muted mt-1">Manage warehouse locations across India</div>
                        </div>
                        <div class="col-auto ms-auto d-print-none">
                            <div class="btn-list">
                                <button class="btn btn-icon" id="refresh-btn" title="Refresh">
                                    <i class="ti ti-refresh"></i>
                                </button>
                                <button class="btn btn-primary" id="add-warehouse-btn">
                                    <i class="ti ti-plus me-2"></i>
                                    Add Warehouse
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Summary Statistics -->
                <div class="row row-cards mb-3">
                    <div class="col-sm-6 col-lg-4">
                        <div class="card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="subheader">Total Warehouses</div>
                                </div>
                                <div class="h1 mb-0">${totalWarehouses}</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-sm-6 col-lg-4">
                        <div class="card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="subheader">Active Locations</div>
                                </div>
                                <div class="h1 mb-0 text-success">${activeWarehouses}</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-sm-6 col-lg-4">
                        <div class="card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="subheader">Total Capacity</div>
                                </div>
                                <div class="h1 mb-0">${this.formatCapacity(totalCapacity)}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- City Filter -->
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex align-items-center">
                            <div class="me-3">
                                <strong><i class="ti ti-filter me-1"></i>Filter by City:</strong>
                            </div>
                            <div class="btn-list">
                                <button class="btn ${!this.currentCity ? 'btn-primary' : 'btn-outline-primary'} city-filter-btn" data-city="">
                                    All Cities
                                </button>
                                ${cities.map(city => `
                                    <button class="btn ${this.currentCity === city ? 'btn-primary' : 'btn-outline-primary'} city-filter-btn" data-city="${city}">
                                        ${city}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Warehouses Grid -->
                <div class="row row-cards">
                    ${warehouses.length === 0 ? this.getEmptyState() : warehouses.map(warehouse => this.getWarehouseCard(warehouse)).join('')}
                </div>

                <!-- Pagination -->
                ${this.getPaginationTemplate()}
            </div>
        `;
    }

    getWarehouseCard(warehouse) {
        const statusBadge = this.getStatusBadge(warehouse.status);
        const utilizationPercent = this.calculateUtilization(warehouse);
        const utilizationColor = utilizationPercent > 90 ? 'danger' : utilizationPercent > 70 ? 'warning' : 'success';

        return `
            <div class="col-sm-6 col-lg-4">
                <div class="card">
                    <div class="card-body">
                        <div class="row align-items-center mb-3">
                            <div class="col">
                                <h3 class="card-title mb-1">
                                    <a href="#" class="text-reset warehouse-link" data-id="${warehouse.id}">
                                        ${warehouse.code}
                                    </a>
                                </h3>
                                <div class="text-muted small">${warehouse.name}</div>
                            </div>
                            <div class="col-auto">
                                ${statusBadge}
                            </div>
                        </div>

                        <div class="mb-3">
                            <div class="d-flex align-items-center text-muted mb-2">
                                <i class="ti ti-map-pin me-1"></i>
                                <span>${warehouse.city || 'N/A'}</span>
                            </div>
                            ${warehouse.address ? `
                                <div class="text-muted small text-truncate" title="${warehouse.address}">
                                    ${warehouse.address}
                                </div>
                            ` : ''}
                        </div>

                        ${warehouse.capacity ? `
                            <div class="mb-3">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="text-muted small">Capacity</span>
                                    <span class="text-muted small">${this.formatCapacity(warehouse.capacity)}</span>
                                </div>
                                <div class="progress progress-sm">
                                    <div class="progress-bar bg-${utilizationColor}" style="width: ${utilizationPercent}%" 
                                         role="progressbar" aria-valuenow="${utilizationPercent}" aria-valuemin="0" aria-valuemax="100">
                                    </div>
                                </div>
                                <div class="text-muted small mt-1">${utilizationPercent}% utilized</div>
                            </div>
                        ` : ''}

                        ${warehouse.contact_person ? `
                            <div class="mb-2">
                                <i class="ti ti-user me-1 text-muted"></i>
                                <span class="text-muted small">${warehouse.contact_person}</span>
                            </div>
                        ` : ''}

                        <div class="btn-list mt-3">
                            <button class="btn btn-sm btn-primary view-warehouse-btn" data-id="${warehouse.id}">
                                <i class="ti ti-eye me-1"></i>
                                View
                            </button>
                            <button class="btn btn-sm btn-outline-primary edit-warehouse-btn" data-id="${warehouse.id}">
                                <i class="ti ti-edit me-1"></i>
                                Edit
                            </button>
                            <div class="dropdown">
                                <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                                    <i class="ti ti-dots-vertical"></i>
                                </button>
                                <div class="dropdown-menu">
                                    ${warehouse.status === 'ACTIVE' ? `
                                        <a class="dropdown-item deactivate-warehouse-btn" href="#" data-id="${warehouse.id}">
                                            <i class="ti ti-circle-x me-2"></i>Deactivate
                                        </a>
                                    ` : ''}
                                    ${warehouse.status !== 'ACTIVE' ? `
                                        <a class="dropdown-item activate-warehouse-btn" href="#" data-id="${warehouse.id}">
                                            <i class="ti ti-circle-check me-2"></i>Activate
                                        </a>
                                    ` : ''}
                                    <a class="dropdown-item archive-warehouse-btn" href="#" data-id="${warehouse.id}">
                                        <i class="ti ti-archive me-2"></i>Archive
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getStatusBadge(status) {
        const statusConfig = {
            'ACTIVE': { class: 'bg-success', text: 'Active' },
            'INACTIVE': { class: 'bg-warning', text: 'Inactive' },
            'ARCHIVED': { class: 'bg-secondary', text: 'Archived' }
        };
        const config = statusConfig[status] || { class: 'bg-secondary', text: status };
        return `<span class="badge ${config.class}">${config.text}</span>`;
    }

    calculateUtilization(warehouse) {
        // This is a placeholder - actual utilization would come from inventory data
        // For now, return a random-ish value based on warehouse ID for demo
        if (!warehouse.capacity) return 0;
        return Math.min(Math.floor((warehouse.id * 17) % 95), 100);
    }

    formatCapacity(capacity) {
        if (!capacity) return 'N/A';
        return `${capacity.toLocaleString('en-IN')} sq.ft`;
    }

    getEmptyState() {
        return `
            <div class="col-12">
                <div class="card">
                    <div class="card-body text-center py-5">
                        <div class="empty">
                            <div class="empty-icon">
                                <i class="ti ti-building-warehouse" style="font-size: 3rem;"></i>
                            </div>
                            <p class="empty-title">No warehouses found</p>
                            <p class="empty-subtitle text-muted">
                                ${this.currentCity ? `No warehouses in ${this.currentCity}. Try another city.` : 'Get started by adding your first warehouse location.'}
                            </p>
                            <div class="empty-action">
                                <button class="btn btn-primary" id="add-warehouse-empty-btn">
                                    <i class="ti ti-plus me-2"></i>
                                    Add Warehouse
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getPaginationTemplate() {
        const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        if (totalPages <= 1) return '';

        return `
            <div class="card mt-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="text-muted">
                            Showing ${((this.currentPage - 1) * this.itemsPerPage) + 1} to ${Math.min(this.currentPage * this.itemsPerPage, this.totalItems)} of ${this.totalItems} warehouses
                        </div>
                        <ul class="pagination m-0">
                            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                                <a class="page-link pagination-btn" href="#" data-page="1">
                                    <i class="ti ti-chevrons-left"></i>
                                </a>
                            </li>
                            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                                <a class="page-link pagination-btn" href="#" data-page="${this.currentPage - 1}">
                                    <i class="ti ti-chevron-left"></i>
                                </a>
                            </li>
                            ${this.getPageNumbers(totalPages)}
                            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                                <a class="page-link pagination-btn" href="#" data-page="${this.currentPage + 1}">
                                    <i class="ti ti-chevron-right"></i>
                                </a>
                            </li>
                            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                                <a class="page-link pagination-btn" href="#" data-page="${totalPages}">
                                    <i class="ti ti-chevrons-right"></i>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }

    getPageNumbers(totalPages) {
        const pages = [];
        const maxVisible = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(`
                <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                    <a class="page-link pagination-btn" href="#" data-page="${i}">${i}</a>
                </li>
            `);
        }
        return pages.join('');
    }

    attachEventListeners() {
        // City filter buttons
        document.querySelectorAll('.city-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.currentCity = e.currentTarget.dataset.city;
                this.currentPage = 1;
                this.render();
            });
        });

        // Add warehouse buttons
        const addButtons = document.querySelectorAll('#add-warehouse-btn, #add-warehouse-empty-btn');
        addButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                window.navigateTo('warehouses', 'new');
            });
        });

        // Refresh button
        document.getElementById('refresh-btn')?.addEventListener('click', () => {
            this.render();
        });

        // View warehouse
        document.querySelectorAll('.view-warehouse-btn, .warehouse-link').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = e.currentTarget.dataset.id;
                window.navigateTo('warehouses', id);
            });
        });

        // Edit warehouse
        document.querySelectorAll('.edit-warehouse-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = e.currentTarget.dataset.id;
                window.navigateTo('warehouses', `edit/${id}`);
            });
        });

        // Activate warehouse
        document.querySelectorAll('.activate-warehouse-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const id = e.currentTarget.dataset.id;
                await this.activateWarehouse(id);
            });
        });

        // Deactivate warehouse
        document.querySelectorAll('.deactivate-warehouse-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const id = e.currentTarget.dataset.id;
                await this.deactivateWarehouse(id);
            });
        });

        // Archive warehouse
        document.querySelectorAll('.archive-warehouse-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                const id = e.currentTarget.dataset.id;
                await this.archiveWarehouse(id);
            });
        });

        // Pagination
        document.querySelectorAll('.pagination-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(e.currentTarget.dataset.page);
                if (page && page > 0) {
                    this.currentPage = page;
                    this.render();
                }
            });
        });
    }

    async activateWarehouse(id) {
        try {
            await warehouseService.activateWarehouse(id);
            this.showToast('Warehouse activated successfully', 'success');
            this.render();
        } catch (error) {
            this.showToast(error.message || 'Failed to activate warehouse', 'danger');
        }
    }

    async deactivateWarehouse(id) {
        if (!confirm('Are you sure you want to deactivate this warehouse?')) {
            return;
        }
        try {
            await warehouseService.deactivateWarehouse(id);
            this.showToast('Warehouse deactivated successfully', 'success');
            this.render();
        } catch (error) {
            this.showToast(error.message || 'Failed to deactivate warehouse', 'danger');
        }
    }

    async archiveWarehouse(id) {
        if (!confirm('Are you sure you want to archive this warehouse? This is a soft delete and can be reversed.')) {
            return;
        }
        try {
            await warehouseService.archiveWarehouse(id);
            this.showToast('Warehouse archived successfully', 'success');
            this.render();
        } catch (error) {
            this.showToast(error.message || 'Failed to archive warehouse', 'danger');
        }
    }

    showToast(message, type = 'info') {
        // Simple toast implementation
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} alert-dismissible position-fixed top-0 end-0 m-3`;
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    showError(message) {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = `
                <div class="container-xl">
                    <div class="card">
                        <div class="card-body text-center py-5">
                            <div class="text-danger mb-3">
                                <i class="ti ti-alert-circle" style="font-size: 3rem;"></i>
                            </div>
                            <h3>Error Loading Warehouses</h3>
                            <p class="text-muted">${message}</p>
                            <button class="btn btn-primary" onclick="location.reload()">
                                <i class="ti ti-refresh me-2"></i>
                                Retry
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

// Initialize when loaded
let warehousesComponent = null;

function initWarehouses() {
    warehousesComponent = new WarehousesComponent();
    warehousesComponent.init();
}
