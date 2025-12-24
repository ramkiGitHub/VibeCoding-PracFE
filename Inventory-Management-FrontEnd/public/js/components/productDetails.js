/**
 * Product Details Component
 * Display detailed product information with inventory levels
 */

class ProductDetails {
    constructor(productId) {
        this.productId = productId;
        this.product = null;
        this.inventoryLevels = [];
    }

    /**
     * Render product details
     */
    async render() {
        const mainContent = document.getElementById('main-content');
        
        // Show loading state
        mainContent.innerHTML = this.getLoadingTemplate();

        try {
            // Fetch product data and inventory levels
            this.product = await productService.getProductById(this.productId);
            
            // Fetch inventory levels for this product
            try {
                const inventoryData = await apiClient.get('/inventory/', { 
                    skip: 0, 
                    limit: 100 
                });
                this.inventoryLevels = inventoryData.items?.filter(
                    item => item.product_id === parseInt(this.productId)
                ) || [];
            } catch (error) {
                console.error('Error fetching inventory levels:', error);
                this.inventoryLevels = [];
            }

            // Render details
            mainContent.innerHTML = this.getTemplate();
            this.attachEventListeners();

        } catch (error) {
            console.error('Error rendering product details:', error);
            mainContent.innerHTML = this.getErrorTemplate(error.message);
        }
    }

    /**
     * Get main template
     */
    getTemplate() {
        const product = this.product;
        const totalStock = this.inventoryLevels.reduce((sum, inv) => sum + inv.quantity, 0);

        return `
            <!-- Page Header -->
            <div style="padding: 0 1.5rem;">
                <div class="page-header d-print-none mb-4">
                    <div class="row align-items-center">
                        <div class="col">
                            <div class="d-flex align-items-center">
                                <button class="btn btn-ghost-secondary me-3" id="back-to-products-btn">
                                    <i class="ti ti-arrow-left"></i>
                                </button>
                                <div>
                                    <h2 class="page-title mb-1">${product.name}</h2>
                                    <div class="text-muted">
                                        <span class="badge bg-azure-lt me-2">${product.sku}</span>
                                        <span class="badge ${productService.getStatusBadgeClass(product.status)}">
                                            ${productService.getStatusText(product.status)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-auto">
                            <div class="btn-group">
                                <button class="btn btn-primary" id="edit-product-btn">
                                    <i class="ti ti-edit me-2"></i>
                                    Edit
                                </button>
                                ${product.status === 'ACTIVE' ? `
                                    <button class="btn btn-warning" id="deactivate-product-btn">
                                        <i class="ti ti-ban me-2"></i>
                                        Deactivate
                                    </button>
                                ` : product.status === 'INACTIVE' ? `
                                    <button class="btn btn-success" id="activate-product-btn">
                                        <i class="ti ti-check me-2"></i>
                                        Activate
                                    </button>
                                ` : ''}
                                ${product.status !== 'ARCHIVED' ? `
                                    <button class="btn btn-danger" id="archive-product-btn">
                                        <i class="ti ti-archive me-2"></i>
                                        Archive
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Product Details -->
            <div style="padding: 0 1.5rem;">
                <div class="row g-3">
                    <!-- Product Information -->
                    <div class="col-lg-8">
                        <div class="card mb-3">
                            <div class="card-header">
                                <h3 class="card-title">Product Information</h3>
                            </div>
                            <div class="card-body">
                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">SKU</label>
                                        <div class="fw-bold">${product.sku}</div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">Product Name</label>
                                        <div class="fw-bold">${product.name}</div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">Category</label>
                                        <div class="fw-bold">${product.category || '-'}</div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">Manufacturer</label>
                                        <div class="fw-bold">${product.manufacturer || '-'}</div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">Price</label>
                                        <div class="fw-bold fs-3 text-primary">${productService.formatPrice(product.price)}</div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label text-muted">Status</label>
                                        <div>
                                            <span class="badge ${productService.getStatusBadgeClass(product.status)} fs-5">
                                                ${productService.getStatusText(product.status)}
                                            </span>
                                        </div>
                                    </div>
                                    ${product.description ? `
                                        <div class="col-12">
                                            <label class="form-label text-muted">Description</label>
                                            <div>${product.description}</div>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        ${product.specifications ? `
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Technical Specifications</h3>
                                </div>
                                <div class="card-body">
                                    <pre class="bg-light p-3 rounded"><code>${JSON.stringify(product.specifications, null, 2)}</code></pre>
                                </div>
                            </div>
                        ` : ''}

                        <!-- Inventory Levels -->
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">
                                    <i class="ti ti-warehouse me-2"></i>
                                    Inventory Levels by Warehouse
                                </h3>
                            </div>
                            <div class="card-body">
                                ${this.inventoryLevels.length > 0 ? `
                                    <div class="table-responsive">
                                        <table class="table table-vcenter">
                                            <thead>
                                                <tr>
                                                    <th>Warehouse ID</th>
                                                    <th>Quantity</th>
                                                    <th>Location</th>
                                                    <th>Last Updated</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                ${this.inventoryLevels.map(inv => `
                                                    <tr>
                                                        <td><span class="badge bg-blue-lt">#${inv.warehouse_id}</span></td>
                                                        <td>
                                                            <span class="badge ${inv.quantity < 20 ? 'bg-danger' : 'bg-success'} fs-5">
                                                                ${inv.quantity} units
                                                            </span>
                                                        </td>
                                                        <td>${inv.location || '-'}</td>
                                                        <td class="text-muted">${this.formatDate(inv.updated_at)}</td>
                                                    </tr>
                                                `).join('')}
                                            </tbody>
                                            <tfoot>
                                                <tr class="fw-bold">
                                                    <td>Total Stock</td>
                                                    <td colspan="3">
                                                        <span class="badge bg-primary fs-4">${totalStock} units</span>
                                                    </td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                ` : `
                                    <div class="empty py-5">
                                        <div class="empty-icon">
                                            <i class="ti ti-package-off text-muted" style="font-size: 3rem;"></i>
                                        </div>
                                        <p class="empty-title">No inventory found</p>
                                        <p class="empty-subtitle text-muted">
                                            This product has no stock in any warehouse
                                        </p>
                                    </div>
                                `}
                            </div>
                        </div>
                    </div>

                    <!-- Sidebar Info -->
                    <div class="col-lg-4">
                        <!-- Quick Stats -->
                        <div class="card mb-3">
                            <div class="card-header">
                                <h3 class="card-title">Quick Stats</h3>
                            </div>
                            <div class="card-body">
                                <div class="row g-2">
                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <span class="text-muted">Total Stock</span>
                                            <span class="badge bg-primary fs-4">${totalStock}</span>
                                        </div>
                                    </div>
                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <span class="text-muted">Warehouses</span>
                                            <span class="badge bg-info fs-4">${this.inventoryLevels.length}</span>
                                        </div>
                                    </div>
                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center mb-2">
                                            <span class="text-muted">Unit Price</span>
                                            <span class="fw-bold text-success">${productService.formatPrice(product.price)}</span>
                                        </div>
                                    </div>
                                    <div class="col-12">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <span class="text-muted">Total Value</span>
                                            <span class="fw-bold text-primary">${productService.formatPrice(product.price * totalStock)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Metadata -->
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Metadata</h3>
                            </div>
                            <div class="card-body">
                                <div class="row g-2">
                                    <div class="col-12">
                                        <label class="form-label text-muted small">Product ID</label>
                                        <div class="small">${product.id}</div>
                                    </div>
                                    <div class="col-12">
                                        <label class="form-label text-muted small">Created</label>
                                        <div class="small">${this.formatDate(product.created_at)}</div>
                                    </div>
                                    <div class="col-12">
                                        <label class="form-label text-muted small">Last Updated</label>
                                        <div class="small">${this.formatDate(product.updated_at)}</div>
                                    </div>
                                    ${product.archived_at ? `
                                        <div class="col-12">
                                            <label class="form-label text-muted small">Archived</label>
                                            <div class="small text-danger">${this.formatDate(product.archived_at)}</div>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Back button
        const backBtn = document.getElementById('back-to-products-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                navigateTo('products');
            });
        }

        // Edit button
        const editBtn = document.getElementById('edit-product-btn');
        if (editBtn) {
            editBtn.addEventListener('click', () => this.handleEdit());
        }

        // Activate button
        const activateBtn = document.getElementById('activate-product-btn');
        if (activateBtn) {
            activateBtn.addEventListener('click', () => this.handleActivate());
        }

        // Deactivate button
        const deactivateBtn = document.getElementById('deactivate-product-btn');
        if (deactivateBtn) {
            deactivateBtn.addEventListener('click', () => this.handleDeactivate());
        }

        // Archive button
        const archiveBtn = document.getElementById('archive-product-btn');
        if (archiveBtn) {
            archiveBtn.addEventListener('click', () => this.handleArchive());
        }
    }

    /**
     * Handle edit
     */
    handleEdit() {
        // Show product form in edit mode
        const productForm = new ProductForm(this.productId);
        productForm.render();
    }

    /**
     * Handle activate
     */
    async handleActivate() {
        if (!confirm('Are you sure you want to activate this product?')) {
            return;
        }

        try {
            await productService.activateProduct(this.productId);
            toast.success('Product activated successfully!');
            await this.render();
        } catch (error) {
            toast.error('Failed to activate product: ' + error.message);
        }
    }

    /**
     * Handle deactivate
     */
    async handleDeactivate() {
        if (!confirm('Are you sure you want to deactivate this product?')) {
            return;
        }

        try {
            await productService.deactivateProduct(this.productId);
            toast.success('Product deactivated successfully!');
            await this.render();
        } catch (error) {
            toast.error('Failed to deactivate product: ' + error.message);
        }
    }

    /**
     * Handle archive
     */
    async handleArchive() {
        if (!confirm('Are you sure you want to archive this product? This action cannot be undone.')) {
            return;
        }

        try {
            await productService.archiveProduct(this.productId);
            toast.success('Product archived successfully!');
            navigateTo('products');
        } catch (error) {
            toast.error('Failed to archive product: ' + error.message);
        }
    }

    /**
     * Format date
     */
    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Get loading template
     */
    getLoadingTemplate() {
        return `
            <div style="padding: 0 1.5rem;">
                <div class="d-flex justify-content-center align-items-center" style="min-height: 60vh;">
                    <div class="text-center">
                        <div class="spinner-border text-primary mb-3" style="width: 3rem; height: 3rem;"></div>
                        <h3 class="text-muted">Loading Product Details...</h3>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Get error template
     */
    getErrorTemplate(message) {
        return `
            <div style="padding: 0 1.5rem;">
                <div class="empty" style="padding: 4rem 1rem;">
                    <div class="empty-icon">
                        <i class="ti ti-alert-triangle text-danger" style="font-size: 4rem;"></i>
                    </div>
                    <p class="empty-title">Failed to Load Product</p>
                    <p class="empty-subtitle text-muted">${message}</p>
                    <div class="empty-action">
                        <button class="btn btn-secondary" onclick="navigateTo('products')">
                            <i class="ti ti-arrow-left me-2"></i>
                            Back to Products
                        </button>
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
