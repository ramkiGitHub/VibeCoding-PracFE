/**
 * Warehouse Details Component
 * Displays detailed warehouse information with inventory overview
 */

class WarehouseDetailsComponent {
    constructor(warehouseId) {
        this.warehouseId = warehouseId;
        this.warehouse = null;
    }

    async init() {
        console.log('Warehouse details component initialized for ID:', this.warehouseId);
        await this.render();
    }

    async render() {
        try {
            this.warehouse = await warehouseService.getWarehouseById(this.warehouseId);
            const html = this.getTemplate(this.warehouse);
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.innerHTML = html;
                this.attachEventListeners();
            }
        } catch (error) {
            console.error('Error rendering warehouse details:', error);
            this.showError(error.message);
        }
    }

    getTemplate(warehouse) {
        const statusBadge = this.getStatusBadge(warehouse.status);

        return `
            <div class="container-xl">
                <!-- Breadcrumb -->
                <div class="page-pretitle">
                    <nav aria-label="breadcrumb">
                        <ol class="breadcrumb">
                            <li class="breadcrumb-item"><a href="#" onclick="navigateTo('warehouses'); return false;">Warehouses</a></li>
                            <li class="breadcrumb-item active">${warehouse.code}</li>
                        </ol>
                    </nav>
                </div>

                <!-- Page Header -->
                <div class="page-header d-print-none">
                    <div class="row align-items-center">
                        <div class="col">
                            <h2 class="page-title">
                                <i class="ti ti-building-warehouse icon me-2"></i>
                                ${warehouse.name}
                            </h2>
                            <div class="text-muted mt-1">
                                <span class="badge badge-outline text-muted me-2">${warehouse.code}</span>
                                ${statusBadge}
                            </div>
                        </div>
                        <div class="col-auto ms-auto d-print-none">
                            <div class="btn-list">
                                <button class="btn btn-outline-secondary" onclick="navigateTo('warehouses'); return false;">
                                    <i class="ti ti-arrow-left icon"></i>
                                    Back
                                </button>
                                <button class="btn btn-primary" id="edit-warehouse-btn">
                                    <i class="ti ti-edit icon"></i>
                                    Edit
                                </button>
                                ${warehouse.status === 'ACTIVE' ? `
                                    <button class="btn btn-warning" id="deactivate-warehouse-btn">
                                        <i class="ti ti-circle-x icon"></i>
                                        Deactivate
                                    </button>
                                ` : ''}
                                ${warehouse.status !== 'ACTIVE' ? `
                                    <button class="btn btn-success" id="activate-warehouse-btn">
                                        <i class="ti ti-circle-check icon"></i>
                                        Activate
                                    </button>
                                ` : ''}
                                <button class="btn btn-danger" id="archive-warehouse-btn">
                                    <i class="ti ti-archive icon"></i>
                                    Archive
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Warehouse Details -->
                <div class="row row-cards">
                    <!-- Basic Information -->
                    <div class="col-lg-8">
                        <div class="card mb-3">
                            <div class="card-header">
                                <h3 class="card-title">Warehouse Information</h3>
                            </div>
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label text-muted">Warehouse Code</label>
                                            <div class="fw-bold">${warehouse.code}</div>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-muted">Warehouse Name</label>
                                            <div class="fw-bold">${warehouse.name}</div>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label text-muted">City</label>
                                            <div>
                                                <i class="ti ti-map-pin icon me-1 text-muted"></i>
                                                ${warehouse.city || 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        ${warehouse.capacity ? `
                                            <div class="mb-3">
                                                <label class="form-label text-muted">Capacity</label>
                                                <div class="fw-bold">${warehouse.capacity.toLocaleString('en-IN')} sq.ft</div>
                                            </div>
                                        ` : ''}
                                        <div class="mb-3">
                                            <label class="form-label text-muted">Status</label>
                                            <div>${statusBadge}</div>
                                        </div>
                                    </div>
                                </div>

                                ${warehouse.address ? `
                                    <div class="mb-3">
                                        <label class="form-label text-muted">Address</label>
                                        <div class="text-muted">
                                            <i class="ti ti-location icon me-1"></i>
                                            ${warehouse.address}
                                        </div>
                                    </div>
                                ` : ''}

                                ${warehouse.contact_person || warehouse.contact_phone || warehouse.contact_email ? `
                                    <div class="mb-3">
                                        <label class="form-label text-muted">Contact Information</label>
                                        <div>
                                            ${warehouse.contact_person ? `
                                                <div class="mb-1">
                                                    <i class="ti ti-user icon me-1 text-muted"></i>
                                                    ${warehouse.contact_person}
                                                </div>
                                            ` : ''}
                                            ${warehouse.contact_phone ? `
                                                <div class="mb-1">
                                                    <i class="ti ti-phone icon me-1 text-muted"></i>
                                                    <a href="tel:${warehouse.contact_phone}">${warehouse.contact_phone}</a>
                                                </div>
                                            ` : ''}
                                            ${warehouse.contact_email ? `
                                                <div class="mb-1">
                                                    <i class="ti ti-mail icon me-1 text-muted"></i>
                                                    <a href="mailto:${warehouse.contact_email}">${warehouse.contact_email}</a>
                                                </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                ` : ''}

                                ${warehouse.specifications ? `
                                    <div class="mb-0">
                                        <label class="form-label text-muted">Additional Information</label>
                                        <div class="text-muted">
                                            ${this.formatSpecifications(warehouse.specifications)}
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <!-- Inventory Overview -->
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Inventory Overview</h3>
                            </div>
                            <div class="card-body">
                                <div class="text-center text-muted py-4">
                                    <i class="ti ti-package icon mb-2" style="font-size: 2rem;"></i>
                                    <div>Inventory data will be available in Phase 5</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Sidebar -->
                    <div class="col-lg-4">
                        <!-- Quick Stats -->
                        <div class="card mb-3">
                            <div class="card-header">
                                <h3 class="card-title">Quick Stats</h3>
                            </div>
                            <div class="card-body">
                                <div class="mb-3">
                                    <div class="text-muted small">Total Products</div>
                                    <div class="h3 mb-0">-</div>
                                </div>
                                <div class="mb-3">
                                    <div class="text-muted small">Total Quantity</div>
                                    <div class="h3 mb-0">-</div>
                                </div>
                                <div class="mb-0">
                                    <div class="text-muted small">Inventory Value</div>
                                    <div class="h3 mb-0">-</div>
                                </div>
                                <div class="mt-3 text-muted small">
                                    <i class="ti ti-info-circle icon me-1"></i>
                                    Available in Phase 5
                                </div>
                            </div>
                        </div>

                        <!-- Metadata -->
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Metadata</h3>
                            </div>
                            <div class="list-group list-group-flush">
                                <div class="list-group-item">
                                    <div class="row">
                                        <div class="col text-muted">Created</div>
                                        <div class="col-auto">${this.formatDate(warehouse.created_at)}</div>
                                    </div>
                                </div>
                                <div class="list-group-item">
                                    <div class="row">
                                        <div class="col text-muted">Last Updated</div>
                                        <div class="col-auto">${this.formatDate(warehouse.updated_at)}</div>
                                    </div>
                                </div>
                                ${warehouse.archived_at ? `
                                    <div class="list-group-item">
                                        <div class="row">
                                            <div class="col text-muted">Archived</div>
                                            <div class="col-auto">${this.formatDate(warehouse.archived_at)}</div>
                                        </div>
                                    </div>
                                ` : ''}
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

    formatSpecifications(specs) {
        try {
            const parsed = JSON.parse(specs);
            return Object.entries(parsed).map(([key, value]) => 
                `<div><strong>${key}:</strong> ${value}</div>`
            ).join('');
        } catch (e) {
            return specs;
        }
    }

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    attachEventListeners() {
        // Edit button
        document.getElementById('edit-warehouse-btn')?.addEventListener('click', () => {
            window.navigateTo('warehouses', `edit/${this.warehouseId}`);
        });

        // Activate button
        document.getElementById('activate-warehouse-btn')?.addEventListener('click', async () => {
            await this.activateWarehouse();
        });

        // Deactivate button
        document.getElementById('deactivate-warehouse-btn')?.addEventListener('click', async () => {
            await this.deactivateWarehouse();
        });

        // Archive button
        document.getElementById('archive-warehouse-btn')?.addEventListener('click', async () => {
            await this.archiveWarehouse();
        });
    }

    async activateWarehouse() {
        try {
            await warehouseService.activateWarehouse(this.warehouseId);
            this.showToast('Warehouse activated successfully', 'success');
            this.render();
        } catch (error) {
            this.showToast(error.message || 'Failed to activate warehouse', 'danger');
        }
    }

    async deactivateWarehouse() {
        if (!confirm('Are you sure you want to deactivate this warehouse?')) {
            return;
        }
        try {
            await warehouseService.deactivateWarehouse(this.warehouseId);
            this.showToast('Warehouse deactivated successfully', 'success');
            this.render();
        } catch (error) {
            this.showToast(error.message || 'Failed to deactivate warehouse', 'danger');
        }
    }

    async archiveWarehouse() {
        if (!confirm('Are you sure you want to archive this warehouse? This is a soft delete and can be reversed.')) {
            return;
        }
        try {
            await warehouseService.archiveWarehouse(this.warehouseId);
            this.showToast('Warehouse archived successfully', 'success');
            setTimeout(() => window.navigateTo('warehouses'), 1500);
        } catch (error) {
            this.showToast(error.message || 'Failed to archive warehouse', 'danger');
        }
    }

    showToast(message, type = 'info') {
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
                                <i class="ti ti-alert-circle icon" style="font-size: 3rem;"></i>
                            </div>
                            <h3>Error Loading Warehouse</h3>
                            <p class="text-muted">${message}</p>
                            <button class="btn btn-primary" onclick="navigateTo('warehouses'); return false;">
                                <i class="ti ti-arrow-left icon"></i>
                                Back to Warehouses
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

function initWarehouseDetails(warehouseId) {
    const component = new WarehouseDetailsComponent(warehouseId);
    component.init();
}
