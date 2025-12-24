/**
 * Product Form Component
 * Add or edit products
 */

class ProductForm {
    constructor(productId = null) {
        this.productId = productId;
        this.isEditMode = !!productId;
        this.product = null;
        this.categories = [];
        this.manufacturers = [];
        this.specificationFields = [];
    }

    /**
     * Render product form
     */
    async render() {
        const mainContent = document.getElementById('main-content');
        
        // Show loading state
        mainContent.innerHTML = this.getLoadingTemplate();

        try {
            // Load categories and manufacturers
            [this.categories, this.manufacturers] = await Promise.all([
                productService.getCategories(),
                productService.getManufacturers()
            ]);

            // Load product data if editing
            if (this.isEditMode) {
                this.product = await productService.getProductById(this.productId);
                // Parse specifications
                if (this.product.specifications) {
                    this.specificationFields = Object.entries(this.product.specifications).map(([key, value]) => ({
                        key,
                        value: typeof value === 'object' ? JSON.stringify(value) : value
                    }));
                }
            }

            // Render form
            mainContent.innerHTML = this.getTemplate();
            this.attachEventListeners();

        } catch (error) {
            console.error('Error rendering product form:', error);
            mainContent.innerHTML = this.getErrorTemplate(error.message);
        }
    }

    /**
     * Get main template
     */
    getTemplate() {
        const product = this.product || {};
        
        return `
            <!-- Page Header -->
            <div style="padding: 0 1.5rem;">
                <div class="page-header d-print-none mb-4">
                    <div class="row align-items-center">
                        <div class="col">
                            <div class="d-flex align-items-center">
                                <button class="btn btn-ghost-secondary me-3" id="back-btn">
                                    <i class="ti ti-arrow-left"></i>
                                </button>
                                <h2 class="page-title mb-0">
                                    ${this.isEditMode ? 'Edit Product' : 'Add New Product'}
                                </h2>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Product Form -->
            <div style="padding: 0 1.5rem;">
                <form id="product-form" class="needs-validation" novalidate>
                    <div class="row g-3">
                        <!-- Main Form -->
                        <div class="col-lg-8">
                            <!-- Basic Information -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Basic Information</h3>
                                </div>
                                <div class="card-body">
                                    <div class="row g-3">
                                        <div class="col-md-6">
                                            <label class="form-label required">SKU</label>
                                            <input 
                                                type="text" 
                                                class="form-control" 
                                                id="sku" 
                                                name="sku" 
                                                value="${product.sku || ''}"
                                                ${this.isEditMode ? 'readonly' : ''}
                                                required
                                                placeholder="e.g., PROD-001"
                                            >
                                            <small class="form-hint">Unique product identifier</small>
                                            <div class="invalid-feedback">SKU is required</div>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label required">Product Name</label>
                                            <input 
                                                type="text" 
                                                class="form-control" 
                                                id="name" 
                                                name="name" 
                                                value="${product.name || ''}"
                                                required
                                                placeholder="e.g., Professional Laptop"
                                            >
                                            <div class="invalid-feedback">Product name is required</div>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label required">Category</label>
                                            <select class="form-select" id="category" name="category" required>
                                                <option value="">Select a category</option>
                                                ${this.categories.map(cat => `
                                                    <option value="${cat}" ${product.category === cat ? 'selected' : ''}>
                                                        ${cat}
                                                    </option>
                                                `).join('')}
                                            </select>
                                            <div class="invalid-feedback">Category is required</div>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">Manufacturer</label>
                                            <select class="form-select" id="manufacturer" name="manufacturer">
                                                <option value="">Select a manufacturer</option>
                                                ${this.manufacturers.map(mfr => `
                                                    <option value="${mfr}" ${product.manufacturer === mfr ? 'selected' : ''}>
                                                        ${mfr}
                                                    </option>
                                                `).join('')}
                                            </select>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label required">Price (₹)</label>
                                            <div class="input-group">
                                                <span class="input-group-text">₹</span>
                                                <input 
                                                    type="number" 
                                                    class="form-control" 
                                                    id="price" 
                                                    name="price" 
                                                    value="${product.price || ''}"
                                                    min="0"
                                                    step="0.01"
                                                    required
                                                    placeholder="0.00"
                                                >
                                            </div>
                                            <div class="invalid-feedback">Valid price is required</div>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">Status</label>
                                            <select class="form-select" id="status" name="status">
                                                <option value="ACTIVE" ${!this.isEditMode || product.status === 'ACTIVE' ? 'selected' : ''}>Active</option>
                                                <option value="INACTIVE" ${product.status === 'INACTIVE' ? 'selected' : ''}>Inactive</option>
                                                ${this.isEditMode && product.status === 'ARCHIVED' ? '<option value="ARCHIVED" selected>Archived</option>' : ''}
                                            </select>
                                        </div>
                                        <div class="col-12">
                                            <label class="form-label">Description</label>
                                            <textarea 
                                                class="form-control" 
                                                id="description" 
                                                name="description" 
                                                rows="3"
                                                placeholder="Enter product description..."
                                            >${product.description || ''}</textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Technical Specifications -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <h3 class="card-title mb-0">Technical Specifications</h3>
                                        <button type="button" class="btn btn-sm btn-primary" id="add-spec-btn">
                                            <i class="ti ti-plus me-1"></i>
                                            Add Field
                                        </button>
                                    </div>
                                </div>
                                <div class="card-body">
                                    <div id="specifications-container">
                                        ${this.getSpecificationFieldsHTML()}
                                    </div>
                                    ${this.specificationFields.length === 0 ? `
                                        <div class="text-muted text-center py-3" id="no-specs-message">
                                            <i class="ti ti-info-circle me-2"></i>
                                            No specifications added. Click "Add Field" to add technical details.
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <!-- Sidebar -->
                        <div class="col-lg-4">
                            <!-- Actions -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Actions</h3>
                                </div>
                                <div class="card-body">
                                    <div class="d-grid gap-2">
                                        <button type="submit" class="btn btn-primary">
                                            <i class="ti ti-device-floppy me-2"></i>
                                            ${this.isEditMode ? 'Update Product' : 'Create Product'}
                                        </button>
                                        <button type="button" class="btn btn-secondary" id="cancel-btn">
                                            <i class="ti ti-x me-2"></i>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Help -->
                            <div class="card">
                                <div class="card-header">
                                    <h3 class="card-title">
                                        <i class="ti ti-help-circle me-2"></i>
                                        Help
                                    </h3>
                                </div>
                                <div class="card-body">
                                    <div class="small text-muted">
                                        <p class="mb-2"><strong>SKU:</strong> Unique identifier for the product. Cannot be changed after creation.</p>
                                        <p class="mb-2"><strong>Category:</strong> Helps organize products.</p>
                                        <p class="mb-2"><strong>Specifications:</strong> Add technical details like dimensions, weight, warranty, etc.</p>
                                        <p class="mb-0"><strong>Status:</strong> Only active products can be added to inventory.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        `;
    }

    /**
     * Get specification fields HTML
     */
    getSpecificationFieldsHTML() {
        if (this.specificationFields.length === 0) return '';

        return this.specificationFields.map((spec, index) => `
            <div class="row g-2 mb-2 spec-field" data-index="${index}">
                <div class="col-5">
                    <input 
                        type="text" 
                        class="form-control spec-key" 
                        placeholder="Key (e.g., Weight)"
                        value="${spec.key}"
                    >
                </div>
                <div class="col-6">
                    <input 
                        type="text" 
                        class="form-control spec-value" 
                        placeholder="Value (e.g., 2.5 kg)"
                        value="${spec.value}"
                    >
                </div>
                <div class="col-1">
                    <button type="button" class="btn btn-icon btn-danger remove-spec-btn" data-index="${index}">
                        <i class="ti ti-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Form submission
        const form = document.getElementById('product-form');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // Back button
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => this.handleCancel());
        }

        // Cancel button
        const cancelBtn = document.getElementById('cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.handleCancel());
        }

        // Add specification button
        const addSpecBtn = document.getElementById('add-spec-btn');
        if (addSpecBtn) {
            addSpecBtn.addEventListener('click', () => this.handleAddSpecification());
        }

        // Remove specification buttons (delegated)
        const specsContainer = document.getElementById('specifications-container');
        if (specsContainer) {
            specsContainer.addEventListener('click', (e) => {
                const removeBtn = e.target.closest('.remove-spec-btn');
                if (removeBtn) {
                    const index = parseInt(removeBtn.dataset.index);
                    this.handleRemoveSpecification(index);
                }
            });
        }
    }

    /**
     * Handle add specification
     */
    handleAddSpecification() {
        this.specificationFields.push({ key: '', value: '' });
        this.updateSpecificationsUI();
    }

    /**
     * Handle remove specification
     */
    handleRemoveSpecification(index) {
        this.specificationFields.splice(index, 1);
        this.updateSpecificationsUI();
    }

    /**
     * Update specifications UI
     */
    updateSpecificationsUI() {
        const container = document.getElementById('specifications-container');
        const noSpecsMessage = document.getElementById('no-specs-message');
        
        if (container) {
            container.innerHTML = this.getSpecificationFieldsHTML();
        }
        
        if (noSpecsMessage) {
            noSpecsMessage.style.display = this.specificationFields.length === 0 ? 'block' : 'none';
        }
    }

    /**
     * Get specifications from form
     */
    getSpecificationsFromForm() {
        const specifications = {};
        const specFields = document.querySelectorAll('.spec-field');
        
        specFields.forEach(field => {
            const key = field.querySelector('.spec-key')?.value.trim();
            const value = field.querySelector('.spec-value')?.value.trim();
            
            if (key && value) {
                // Try to parse as JSON for nested objects
                try {
                    specifications[key] = JSON.parse(value);
                } catch {
                    specifications[key] = value;
                }
            }
        });

        return Object.keys(specifications).length > 0 ? specifications : null;
    }

    /**
     * Handle form submission
     */
    async handleSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        
        // Validate form
        if (!form.checkValidity()) {
            e.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        // Collect form data
        const formData = new FormData(form);
        const productData = {
            sku: formData.get('sku'),
            name: formData.get('name'),
            description: formData.get('description') || null,
            category: formData.get('category'),
            manufacturer: formData.get('manufacturer') || null,
            price: parseFloat(formData.get('price')),
            status: formData.get('status'),
            specifications: this.getSpecificationsFromForm()
        };

        try {
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';

            if (this.isEditMode) {
                // Update existing product
                await productService.updateProduct(this.productId, productData);
                toast.success('Product updated successfully!');
                navigateTo('products', this.productId);
            } else {
                // Create new product
                const newProduct = await productService.createProduct(productData);
                toast.success('Product created successfully!');
                navigateTo('products', newProduct.id);
            }

        } catch (error) {
            console.error('Error saving product:', error);
            toast.error('Failed to save product: ' + error.message);
            
            // Restore button
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }

    /**
     * Handle cancel
     */
    handleCancel() {
        if (this.isEditMode) {
            navigateTo('products', this.productId);
        } else {
            navigateTo('products');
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
                        <h3 class="text-muted">Loading Form...</h3>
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
                    <p class="empty-title">Failed to Load Form</p>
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
