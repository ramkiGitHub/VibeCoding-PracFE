/**
 * Products Component
 * Manages the products list view with search, filter, and pagination
 */

class Products {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.totalItems = 0;
        this.currentFilter = {
            search: '',
            category: '',
            status: '',
            sortBy: 'created_at',
            sortOrder: 'desc'
        };
        this.selectedProducts = new Set();
    }

    /**
     * Render the products page
     */
    async render() {
        console.log('🎨 Products.render() called');
        const mainContent = document.getElementById('main-content');
        
        // Show loading state
        mainContent.innerHTML = this.getLoadingTemplate();

        try {
            console.log('⏳ Fetching products and categories...');
            // Fetch data
            const [productsData, categories] = await Promise.all([
                this.fetchProducts(),
                productService.getCategories()
            ]);

            console.log('📝 Rendering template with data:', {
                productsCount: productsData.items?.length,
                categoriesCount: categories.length
            });

            // Render products page
            mainContent.innerHTML = this.getTemplate(productsData, categories);

            // Initialize components
            this.initializeComponents();
            this.attachEventListeners();
            
            console.log('✅ Products page rendered successfully');

        } catch (error) {
            console.error('❌ Error rendering products:', error);
            mainContent.innerHTML = this.getErrorTemplate(error.message);
        }
    }

    /**
     * Fetch products from API
     */
    async fetchProducts() {
        try {
            const params = {
                skip: (this.currentPage - 1) * this.itemsPerPage,
                limit: this.itemsPerPage,
                include_inactive: this.currentFilter.status !== '' && this.currentFilter.status !== 'active'
            };

            console.log('📦 fetchProducts called');
            console.log('   - Current filter:', this.currentFilter);
            console.log('   - API params:', params);

            let productsData;
            if (this.currentFilter.search) {
                console.log('🔎 Using SEARCH mode');
                console.log('   - Search term:', this.currentFilter.search);
                productsData = await productService.searchProducts(this.currentFilter.search, params);
                console.log('📊 Search results received:', productsData);
            } else {
                console.log('📋 Using LIST mode (no search)');
                productsData = await productService.getProducts(params);
                console.log('📊 List results received:', productsData);
            }

            this.totalItems = productsData.total || 0;
            console.log('✅ Total items set to:', this.totalItems);
            return productsData;
        } catch (error) {
            console.error('❌ Error fetching products:', error);
            throw error;
        }
    }

    /**
     * Get main template
     */
    getTemplate(productsData, categories) {
        const products = productsData.items || [];
        
        console.log('🎭 getTemplate() called with:');
        console.log('   - currentFilter:', JSON.stringify(this.currentFilter));
        console.log('   - totalItems:', this.totalItems);
        console.log('   - products.length:', products.length);
        
        return `
            <!-- Page Header -->
            <div style="padding: 0 1.5rem;">
                <div class="page-header d-print-none mb-4">
                    <div class="row align-items-center">
                        <div class="col">
                            <h2 class="page-title mb-2">
                                <i class="ti ti-box-seam me-2 text-primary"></i>
                                Products
                            </h2>
                            <p class="text-muted mb-0">
                                Manage your product catalog
                            </p>
                        </div>
                        <div class="col-auto">
                            <button class="btn btn-primary" id="add-product-btn">
                                <i class="ti ti-plus me-2"></i>
                                Add Product
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Filters and Search -->
            <div style="padding: 0 1.5rem;">
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row g-3">
                            <!-- Search -->
                            <div class="col-md-4">
                                <div class="input-group">
                                    <input type="text" class="form-control" id="search-input" 
                                           placeholder="Search by SKU or name..." 
                                           value="${this.currentFilter.search || ''}">
                                    <button class="btn btn-icon" type="button" id="search-btn">
                                        <i class="ti ti-search"></i>
                                    </button>
                                </div>
                            </div>

                            <!-- Category Filter -->
                            <div class="col-md-3">
                                <select class="form-select" id="category-filter">
                                    <option value="">All Categories</option>
                                    ${categories.map(cat => `
                                        <option value="${cat}" ${this.currentFilter.category === cat ? 'selected' : ''}>
                                            ${cat}
                                        </option>
                                    `).join('')}
                                </select>
                            </div>

                            <!-- Status Filter -->
                            <div class="col-md-3">
                                <select class="form-select" id="status-filter">
                                    <option value="" ${this.currentFilter.status === '' ? 'selected' : ''}>All Status</option>
                                    <option value="active" ${this.currentFilter.status === 'active' ? 'selected' : ''}>Active Only</option>
                                    <option value="inactive" ${this.currentFilter.status === 'inactive' ? 'selected' : ''}>Inactive Only</option>
                                    <option value="archived" ${this.currentFilter.status === 'archived' ? 'selected' : ''}>Archived Only</option>
                                </select>
                            </div>

                            <!-- Clear Filters -->
                            <div class="col-md-2">
                                <button class="btn btn-outline-secondary w-100" id="clear-filters-btn">
                                    <i class="ti ti-x me-2"></i>
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Products Table -->
            <div style="padding: 0 1.5rem;">
                <div class="card">
                    <div class="card-header">
                        <div class="d-flex justify-content-between align-items-center">
                            <h3 class="card-title mb-0">
                                ${this.totalItems} Product${this.totalItems !== 1 ? 's' : ''}
                            </h3>
                            <div class="btn-group" role="group">
                                <button type="button" class="btn btn-sm btn-outline-primary" id="bulk-activate-btn" disabled>
                                    <i class="ti ti-check me-1"></i>
                                    Activate
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-warning" id="bulk-deactivate-btn" disabled>
                                    <i class="ti ti-ban me-1"></i>
                                    Deactivate
                                </button>
                                <button type="button" class="btn btn-sm btn-outline-danger" id="bulk-archive-btn" disabled>
                                    <i class="ti ti-archive me-1"></i>
                                    Archive
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-vcenter card-table table-striped">
                            <thead>
                                <tr>
                                    <th class="w-1">
                                        <input type="checkbox" class="form-check-input" id="select-all-checkbox">
                                    </th>
                                    <th>SKU</th>
                                    <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Manufacturer</th>
                                    <th>Status</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${products.length > 0 ? products.map(product => this.getProductRowHTML(product)).join('') : `
                                    <tr>
                                        <td colspan="8" class="text-center py-5">
                                            <div class="empty">
                                                <div class="empty-icon">
                                                    <i class="ti ti-package text-muted" style="font-size: 3rem;"></i>
                                                </div>
                                                <p class="empty-title">No products found</p>
                                                <p class="empty-subtitle text-muted">
                                                    ${this.currentFilter.search ? 'Try adjusting your search or filters' : 'Get started by adding your first product'}
                                                </p>
                                                ${!this.currentFilter.search ? `
                                                    <div class="empty-action">
                                                        <button class="btn btn-primary" id="add-product-empty-btn">
                                                            <i class="ti ti-plus me-2"></i>
                                                            Add First Product
                                                        </button>
                                                    </div>
                                                ` : ''}
                                            </div>
                                        </td>
                                    </tr>
                                `}
                            </tbody>
                        </table>
                    </div>
                    ${this.totalItems > this.itemsPerPage ? `
                        <div class="card-footer d-flex align-items-center">
                            ${this.getPaginationHTML()}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    /**
     * Get product row HTML
     */
    getProductRowHTML(product) {
        return `
            <tr data-product-id="${product.id}">
                <td>
                    <input type="checkbox" class="form-check-input product-checkbox" value="${product.id}">
                </td>
                <td>
                    <span class="badge bg-azure-lt">${product.sku}</span>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <i class="ti ti-box me-2 text-primary" style="font-size: 1.5rem;"></i>
                        <div>
                            <div class="fw-bold text-primary" style="font-size: 0.95rem;">${product.name}</div>
                            ${product.description ? `<div class="text-muted small">${product.description.substring(0, 50)}${product.description.length > 50 ? '...' : ''}</div>` : ''}
                        </div>
                    </div>
                </td>
                <td>${product.category || '-'}</td>
                <td class="fw-bold">${productService.formatPrice(product.price)}</td>
                <td>${product.manufacturer || '-'}</td>
                <td>
                    <span class="badge ${productService.getStatusBadgeClass(product.status)}">
                        ${productService.getStatusText(product.status)}
                    </span>
                </td>
                <td class="text-end">
                    <div class="btn-group" role="group">
                        <button type="button" class="btn btn-sm btn-icon btn-ghost-primary view-product-btn" 
                                data-product-id="${product.id}" title="View Details">
                            <i class="ti ti-eye"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-icon btn-ghost-secondary edit-product-btn" 
                                data-product-id="${product.id}" title="Edit">
                            <i class="ti ti-edit"></i>
                        </button>
                        ${product.status === 'ACTIVE' ? `
                            <button type="button" class="btn btn-sm btn-icon btn-ghost-warning deactivate-product-btn" 
                                    data-product-id="${product.id}" title="Deactivate">
                                <i class="ti ti-ban"></i>
                            </button>
                        ` : product.status === 'INACTIVE' ? `
                            <button type="button" class="btn btn-sm btn-icon btn-ghost-success activate-product-btn" 
                                    data-product-id="${product.id}" title="Activate">
                                <i class="ti ti-check"></i>
                            </button>
                        ` : ''}
                        ${product.status !== 'ARCHIVED' ? `
                            <button type="button" class="btn btn-sm btn-icon btn-ghost-danger archive-product-btn" 
                                    data-product-id="${product.id}" title="Archive">
                                <i class="ti ti-archive"></i>
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }

    /**
     * Get pagination HTML
     */
    getPaginationHTML() {
        const totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        const startItem = (this.currentPage - 1) * this.itemsPerPage + 1;
        const endItem = Math.min(this.currentPage * this.itemsPerPage, this.totalItems);

        return `
            <p class="m-0 text-muted">
                Showing ${startItem} to ${endItem} of ${this.totalItems} entries
            </p>
            <ul class="pagination m-0 ms-auto">
                <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" data-page="${this.currentPage - 1}">
                        <i class="ti ti-chevron-left"></i> Prev
                    </a>
                </li>
                ${this.getPaginationPagesHTML(totalPages)}
                <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" data-page="${this.currentPage + 1}">
                        Next <i class="ti ti-chevron-right"></i>
                    </a>
                </li>
            </ul>
        `;
    }

    /**
     * Get pagination pages HTML
     */
    getPaginationPagesHTML(totalPages) {
        let pages = '';
        const maxVisiblePages = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages += `
                <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }

        return pages;
    }

    /**
     * Initialize components
     */
    initializeComponents() {
        // Nothing to initialize yet
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        console.log('🎬 attachEventListeners() called');
        
        // Add product button
        const addProductBtn = document.getElementById('add-product-btn');
        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => this.handleAddProduct());
            console.log('   ✅ Add product button listener attached');
        }

        const addProductEmptyBtn = document.getElementById('add-product-empty-btn');
        if (addProductEmptyBtn) {
            addProductEmptyBtn.addEventListener('click', () => this.handleAddProduct());
        }

        // Search
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        console.log('   🔍 Search elements:', { 
            searchInput: searchInput ? 'found' : 'NOT FOUND', 
            searchBtn: searchBtn ? 'found' : 'NOT FOUND' 
        });
        
        if (searchInput && searchBtn) {
            searchBtn.addEventListener('click', () => {
                console.log('💥 SEARCH BUTTON CLICKED!');
                this.handleSearch();
            });
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    console.log('⏎ ENTER KEY PRESSED in search!');
                    this.handleSearch();
                }
            });
            console.log('   ✅ Search button and Enter key listeners attached');
        } else {
            console.error('   ❌ Failed to attach search listeners! Elements not found');
        }

        // Filters
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', () => this.handleFilterChange());
        }

        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.handleFilterChange());
        }

        // Clear filters
        const clearFiltersBtn = document.getElementById('clear-filters-btn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => this.handleClearFilters());
        }

        // Select all checkbox
        const selectAllCheckbox = document.getElementById('select-all-checkbox');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => this.handleSelectAll(e.target.checked));
        }

        // Product checkboxes
        document.querySelectorAll('.product-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.handleProductSelect());
        });

        // Bulk actions
        const bulkActivateBtn = document.getElementById('bulk-activate-btn');
        if (bulkActivateBtn) {
            bulkActivateBtn.addEventListener('click', () => this.handleBulkAction('activate'));
        }

        const bulkDeactivateBtn = document.getElementById('bulk-deactivate-btn');
        if (bulkDeactivateBtn) {
            bulkDeactivateBtn.addEventListener('click', () => this.handleBulkAction('deactivate'));
        }

        const bulkArchiveBtn = document.getElementById('bulk-archive-btn');
        if (bulkArchiveBtn) {
            bulkArchiveBtn.addEventListener('click', () => this.handleBulkAction('archive'));
        }

        // Product actions
        document.querySelectorAll('.view-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.handleViewProduct(productId);
            });
        });

        document.querySelectorAll('.edit-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.handleEditProduct(productId);
            });
        });

        document.querySelectorAll('.activate-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.handleActivateProduct(productId);
            });
        });

        document.querySelectorAll('.deactivate-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.handleDeactivateProduct(productId);
            });
        });

        document.querySelectorAll('.archive-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = e.currentTarget.dataset.productId;
                this.handleArchiveProduct(productId);
            });
        });

        // Pagination
        document.querySelectorAll('.pagination .page-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(e.currentTarget.dataset.page);
                if (page && page !== this.currentPage) {
                    this.currentPage = page;
                    this.render();
                }
            });
        });
    }

    /**
     * Handle add product
     */
    handleAddProduct() {
        navigateTo('products', 'new');
    }

    /**
     * Handle search
     */
    async handleSearch() {
        const searchInput = document.getElementById('search-input');
        const searchTerm = searchInput.value.trim();
        
        console.log('═══════════════════════════════════════');
        console.log('🔍 SEARCH INITIATED');
        console.log('Search term:', searchTerm);
        console.log('Search input element:', searchInput);
        console.log('Current filter before:', this.currentFilter);
        
        this.currentFilter.search = searchTerm;
        this.currentPage = 1;
        
        console.log('Current filter after:', this.currentFilter);
        console.log('Calling render()...');
        console.log('═══════════════════════════════════════');
        
        await this.render();
    }

    /**
     * Handle filter change
     */
    async handleFilterChange() {
        const categoryFilter = document.getElementById('category-filter');
        const statusFilter = document.getElementById('status-filter');

        this.currentFilter.category = categoryFilter.value;
        this.currentFilter.status = statusFilter.value;
        this.currentPage = 1;
        await this.render();
    }

    /**
     * Handle clear filters
     */
    async handleClearFilters() {
        this.currentFilter = {
            search: '',
            category: '',
            status: 'active',
            sortBy: 'created_at',
            sortOrder: 'desc'
        };
        this.currentPage = 1;
        await this.render();
    }

    /**
     * Handle select all
     */
    handleSelectAll(checked) {
        document.querySelectorAll('.product-checkbox').forEach(checkbox => {
            checkbox.checked = checked;
            if (checked) {
                this.selectedProducts.add(checkbox.value);
            } else {
                this.selectedProducts.delete(checkbox.value);
            }
        });
        this.updateBulkActionButtons();
    }

    /**
     * Handle product select
     */
    handleProductSelect() {
        this.selectedProducts.clear();
        document.querySelectorAll('.product-checkbox:checked').forEach(checkbox => {
            this.selectedProducts.add(checkbox.value);
        });
        this.updateBulkActionButtons();
    }

    /**
     * Update bulk action buttons
     */
    updateBulkActionButtons() {
        const hasSelection = this.selectedProducts.size > 0;
        document.getElementById('bulk-activate-btn').disabled = !hasSelection;
        document.getElementById('bulk-deactivate-btn').disabled = !hasSelection;
        document.getElementById('bulk-archive-btn').disabled = !hasSelection;
    }

    /**
     * Handle bulk action
     */
    async handleBulkAction(action) {
        if (this.selectedProducts.size === 0) return;

        const actionText = action === 'activate' ? 'activate' : action === 'deactivate' ? 'deactivate' : 'archive';
        if (!confirm(`Are you sure you want to ${actionText} ${this.selectedProducts.size} product(s)?`)) {
            return;
        }

        toast.info(`Bulk ${actionText} coming soon!`);
        // TODO: Implement bulk actions
    }

    /**
     * Handle view product
     */
    handleViewProduct(productId) {
        navigateTo('products', productId);
    }

    /**
     * Handle edit product
     */
    handleEditProduct(productId) {
        navigateTo('products', `edit/${productId}`);
    }

    /**
     * Handle activate product
     */
    async handleActivateProduct(productId) {
        if (!confirm('Are you sure you want to activate this product?')) {
            return;
        }

        try {
            await productService.activateProduct(productId);
            toast.success('Product activated successfully!');
            await this.render();
        } catch (error) {
            toast.error('Failed to activate product: ' + error.message);
        }
    }

    /**
     * Handle deactivate product
     */
    async handleDeactivateProduct(productId) {
        if (!confirm('Are you sure you want to deactivate this product?')) {
            return;
        }

        try {
            await productService.deactivateProduct(productId);
            toast.success('Product deactivated successfully!');
            await this.render();
        } catch (error) {
            toast.error('Failed to deactivate product: ' + error.message);
        }
    }

    /**
     * Handle archive product
     */
    async handleArchiveProduct(productId) {
        if (!confirm('Are you sure you want to archive this product? This action cannot be undone.')) {
            return;
        }

        try {
            await productService.archiveProduct(productId);
            toast.success('Product archived successfully!');
            await this.render();
        } catch (error) {
            toast.error('Failed to archive product: ' + error.message);
        }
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
                        <h3 class="text-muted">Loading Products...</h3>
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
                    <p class="empty-title">Failed to Load Products</p>
                    <p class="empty-subtitle text-muted">${message}</p>
                    <div class="empty-action">
                        <button class="btn btn-primary" onclick="window.location.reload()">
                            <i class="ti ti-refresh me-2"></i>
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Cleanup
     */
    destroy() {
        this.selectedProducts.clear();
    }
}

// Create global products instance
const products = new Products();
