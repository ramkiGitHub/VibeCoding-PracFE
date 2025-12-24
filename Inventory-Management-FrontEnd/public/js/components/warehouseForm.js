/**
 * Warehouse Form Component
 * Handles creating and editing warehouses
 */

class WarehouseFormComponent {
    constructor(mode, warehouseId = null) {
        this.mode = mode; // 'create' or 'edit'
        this.warehouseId = warehouseId;
        this.warehouse = null;
        this.cities = [];
        this.specifications = [];
        this.formData = {};
    }

    async init() {
        console.log(`Warehouse form initialized in ${this.mode} mode`, this.warehouseId);
        
        // Fetch cities
        this.cities = await this.fetchCities();
        
        // If edit mode, fetch warehouse data
        if (this.mode === 'edit' && this.warehouseId) {
            this.warehouse = await warehouseService.getWarehouseById(this.warehouseId);
            this.specifications = this.parseSpecifications(this.warehouse.specifications);
        }
        
        await this.render();
    }

    async fetchCities() {
        try {
            return await warehouseService.getCities();
        } catch (error) {
            console.error('Error fetching cities:', error);
            return ['Bangalore', 'Mumbai', 'New Delhi', 'Hyderabad', 'Kolkata', 'Chennai'];
        }
    }

    parseSpecifications(specs) {
        if (!specs) return [];
        try {
            const parsed = JSON.parse(specs);
            return Object.entries(parsed).map(([key, value]) => ({ key, value }));
        } catch (e) {
            return [];
        }
    }

    async render() {
        const html = this.getTemplate();
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = html;
            this.attachEventListeners();
            this.initializeForm();
        }
    }

    getTemplate() {
        const isEdit = this.mode === 'edit';
        const warehouse = this.warehouse || {};

        return `
            <div class="container-xl">
                <!-- Breadcrumb -->
                <div class="page-pretitle">
                    <nav aria-label="breadcrumb">
                        <ol class="breadcrumb">
                            <li class="breadcrumb-item"><a href="#" onclick="navigateTo('warehouses'); return false;">Warehouses</a></li>
                            <li class="breadcrumb-item active">${isEdit ? 'Edit Warehouse' : 'New Warehouse'}</li>
                        </ol>
                    </nav>
                </div>

                <!-- Page Header -->
                <div class="page-header d-print-none">
                    <div class="row align-items-center">
                        <div class="col">
                            <h2 class="page-title">
                                <i class="ti ti-building-warehouse me-2"></i>
                                ${isEdit ? 'Edit Warehouse' : 'Add New Warehouse'}
                            </h2>
                            <div class="text-muted mt-1">
                                ${isEdit ? `Editing: ${warehouse.code}` : 'Create a new warehouse location'}
                            </div>
                        </div>
                        <div class="col-auto ms-auto">
                            <button class="btn btn-outline-secondary" onclick="navigateTo('warehouses'); return false;">
                                <i class="ti ti-arrow-left me-2"></i>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Form -->
                <form id="warehouse-form">
                    <div class="row row-cards">
                        <!-- Main Form -->
                        <div class="col-lg-8">
                            <!-- Basic Information -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Basic Information</h3>
                                </div>
                                <div class="card-body">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label required">Warehouse Code</label>
                                                <input type="text" 
                                                       class="form-control" 
                                                       id="code" 
                                                       name="code"
                                                       placeholder="WH-BLR-01"
                                                       value="${warehouse.code || ''}"
                                                       ${isEdit ? 'readonly' : ''}
                                                       required>
                                                <div class="form-hint">Format: WH-{CITY}-{NUMBER}</div>
                                                <div class="invalid-feedback"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label required">City</label>
                                                <select class="form-select" id="city" name="city" required>
                                                    <option value="">Select City</option>
                                                    ${this.cities.map(city => `
                                                        <option value="${city}" ${warehouse.city === city ? 'selected' : ''}>
                                                            ${city}
                                                        </option>
                                                    `).join('')}
                                                </select>
                                                <div class="invalid-feedback"></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label required">Warehouse Name</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="name" 
                                               name="name"
                                               placeholder="Bangalore Main Warehouse"
                                               value="${warehouse.name || ''}"
                                               required>
                                        <div class="invalid-feedback"></div>
                                    </div>

                                    <div class="mb-3">
                                        <label class="form-label">Address</label>
                                        <textarea class="form-control" 
                                                  id="address" 
                                                  name="address"
                                                  rows="3"
                                                  placeholder="Full address including street, area, pincode">${warehouse.address || ''}</textarea>
                                        <div class="invalid-feedback"></div>
                                    </div>

                                    <div class="mb-0">
                                        <label class="form-label">Capacity (sq.ft)</label>
                                        <input type="number" 
                                               class="form-control" 
                                               id="capacity" 
                                               name="capacity"
                                               placeholder="75000"
                                               value="${warehouse.capacity || ''}"
                                               min="0"
                                               step="1">
                                        <div class="form-hint">Total warehouse capacity in square feet</div>
                                        <div class="invalid-feedback"></div>
                                    </div>
                                </div>
                            </div>

                            <!-- Contact Information -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Contact Information</h3>
                                </div>
                                <div class="card-body">
                                    <div class="mb-3">
                                        <label class="form-label">Contact Person</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="contact_person" 
                                               name="contact_person"
                                               placeholder="Manager or supervisor name"
                                               value="${warehouse.contact_person || ''}">
                                        <div class="invalid-feedback"></div>
                                    </div>

                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="mb-3">
                                                <label class="form-label">Contact Phone</label>
                                                <input type="tel" 
                                                       class="form-control" 
                                                       id="contact_phone" 
                                                       name="contact_phone"
                                                       placeholder="+91-9876543210"
                                                       value="${warehouse.contact_phone || ''}">
                                                <div class="invalid-feedback"></div>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="mb-0">
                                                <label class="form-label">Contact Email</label>
                                                <input type="email" 
                                                       class="form-control" 
                                                       id="contact_email" 
                                                       name="contact_email"
                                                       placeholder="manager@warehouse.com"
                                                       value="${warehouse.contact_email || ''}">
                                                <div class="invalid-feedback"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Additional Information -->
                            <div class="card">
                                <div class="card-header">
                                    <h3 class="card-title">Additional Information</h3>
                                </div>
                                <div class="card-body">
                                    <div class="mb-3">
                                        <label class="form-label">Specifications</label>
                                        <div class="form-hint mb-2">Add custom key-value pairs for additional warehouse details</div>
                                        <div id="specifications-container">
                                            ${this.specifications.map((spec, index) => this.getSpecificationRow(spec.key, spec.value, index)).join('')}
                                        </div>
                                        <button type="button" class="btn btn-outline-primary btn-sm mt-2" id="add-specification-btn">
                                            <i class="ti ti-plus me-2"></i>
                                            Add Specification
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Sidebar -->
                        <div class="col-lg-4">
                            <!-- Actions Card -->
                            <div class="card mb-3">
                                <div class="card-header">
                                    <h3 class="card-title">Actions</h3>
                                </div>
                                <div class="card-body">
                                    <div class="d-grid gap-2">
                                        <button type="submit" class="btn btn-primary" id="save-btn">
                                            <i class="ti ti-device-floppy me-2"></i>
                                            ${isEdit ? 'Update Warehouse' : 'Create Warehouse'}
                                        </button>
                                        <button type="button" class="btn btn-outline-secondary" onclick="navigateTo('warehouses'); return false;">
                                            <i class="ti ti-x me-2"></i>
                                            Cancel
                                        </button>
                                        ${!isEdit ? `
                                            <button type="button" class="btn btn-outline-primary" id="reset-btn">
                                                <i class="ti ti-refresh me-2"></i>
                                                Reset Form
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>

                            <!-- Help Card -->
                            <div class="card">
                                <div class="card-header">
                                    <h3 class="card-title">Tips</h3>
                                </div>
                                <div class="card-body">
                                    <div class="text-muted small">
                                        <div class="mb-2">
                                            <strong>Warehouse Code:</strong> Use a consistent format like WH-{CITY}-{NUMBER}
                                        </div>
                                        <div class="mb-2">
                                            <strong>Capacity:</strong> Enter total warehouse space in square feet
                                        </div>
                                        <div class="mb-0">
                                            <strong>Contact:</strong> Add manager details for easy communication
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        `;
    }

    getSpecificationRow(key = '', value = '', index = 0) {
        return `
            <div class="row mb-2 specification-row" data-index="${index}">
                <div class="col-5">
                    <input type="text" 
                           class="form-control form-control-sm spec-key" 
                           placeholder="Key"
                           value="${key}">
                </div>
                <div class="col-5">
                    <input type="text" 
                           class="form-control form-control-sm spec-value" 
                           placeholder="Value"
                           value="${value}">
                </div>
                <div class="col-2">
                    <button type="button" class="btn btn-sm btn-outline-danger remove-spec-btn">
                        <i class="ti ti-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    initializeForm() {
        // Pre-populate form in edit mode
        if (this.mode === 'edit' && this.warehouse) {
            this.populateForm(this.warehouse);
        }
    }

    populateForm(warehouse) {
        // Fields are already populated via template values
        // This method is for any additional initialization if needed
    }

    attachEventListeners() {
        const form = document.getElementById('warehouse-form');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // Add specification button
        document.getElementById('add-specification-btn')?.addEventListener('click', () => {
            this.addSpecification();
        });

        // Remove specification buttons (delegated)
        document.getElementById('specifications-container')?.addEventListener('click', (e) => {
            if (e.target.closest('.remove-spec-btn')) {
                e.target.closest('.specification-row').remove();
            }
        });

        // Reset button
        document.getElementById('reset-btn')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset the form?')) {
                document.getElementById('warehouse-form').reset();
                document.getElementById('specifications-container').innerHTML = '';
            }
        });

        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                if (input.classList.contains('is-invalid')) {
                    this.validateField(input);
                }
            });
        });
    }

    addSpecification() {
        const container = document.getElementById('specifications-container');
        const index = container.querySelectorAll('.specification-row').length;
        const newRow = this.getSpecificationRow('', '', index);
        container.insertAdjacentHTML('beforeend', newRow);
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Required fields
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }

        // Code validation
        if (field.name === 'code' && value) {
            if (value.length < 1 || value.length > 50) {
                isValid = false;
                errorMessage = 'Code must be 1-50 characters';
            } else if (!/^[A-Za-z0-9-_]+$/.test(value)) {
                isValid = false;
                errorMessage = 'Code can only contain letters, numbers, hyphens, and underscores';
            }
        }

        // Name validation
        if (field.name === 'name' && value) {
            if (value.length < 1 || value.length > 200) {
                isValid = false;
                errorMessage = 'Name must be 1-200 characters';
            }
        }

        // Email validation
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
        }

        // Phone validation
        if (field.name === 'contact_phone' && value) {
            if (value.length > 20) {
                isValid = false;
                errorMessage = 'Phone number too long';
            }
        }

        // Capacity validation
        if (field.name === 'capacity' && value) {
            const capacity = parseFloat(value);
            if (isNaN(capacity) || capacity < 0) {
                isValid = false;
                errorMessage = 'Capacity must be a positive number';
            }
        }

        // Update UI
        if (isValid) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
            const feedback = field.parentElement.querySelector('.invalid-feedback');
            if (feedback) {
                feedback.textContent = errorMessage;
            }
        }

        return isValid;
    }

    validateForm() {
        const form = document.getElementById('warehouse-form');
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    }

    collectFormData() {
        const formData = {
            code: document.getElementById('code').value.trim(),
            name: document.getElementById('name').value.trim(),
            city: document.getElementById('city').value,
            address: document.getElementById('address').value.trim() || null,
            capacity: parseFloat(document.getElementById('capacity').value) || null,
            contact_person: document.getElementById('contact_person').value.trim() || null,
            contact_phone: document.getElementById('contact_phone').value.trim() || null,
            contact_email: document.getElementById('contact_email').value.trim() || null,
        };

        // Collect specifications
        const specRows = document.querySelectorAll('.specification-row');
        const specifications = {};
        specRows.forEach(row => {
            const key = row.querySelector('.spec-key').value.trim();
            const value = row.querySelector('.spec-value').value.trim();
            if (key && value) {
                specifications[key] = value;
            }
        });

        if (Object.keys(specifications).length > 0) {
            formData.specifications = JSON.stringify(specifications);
        } else {
            formData.specifications = null;
        }

        return formData;
    }

    async handleSubmit(e) {
        e.preventDefault();

        // Validate form
        if (!this.validateForm()) {
            this.showToast('Please fix the errors in the form', 'danger');
            return;
        }

        // Collect form data
        const formData = this.collectFormData();

        // Show loading state
        const saveBtn = document.getElementById('save-btn');
        const originalText = saveBtn.innerHTML;
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';

        try {
            let result;
            if (this.mode === 'edit') {
                result = await warehouseService.updateWarehouse(this.warehouseId, formData);
                this.showToast('Warehouse updated successfully', 'success');
            } else {
                result = await warehouseService.createWarehouse(formData);
                this.showToast('Warehouse created successfully', 'success');
            }

            // Redirect to warehouse details
            setTimeout(() => {
                window.navigateTo('warehouses', result.id);
            }, 1000);

        } catch (error) {
            console.error('Error saving warehouse:', error);
            this.showToast(error.message || 'Failed to save warehouse', 'danger');
            
            // Restore button
            saveBtn.disabled = false;
            saveBtn.innerHTML = originalText;

            // Show field-specific errors if available
            if (error.errors && Array.isArray(error.errors)) {
                error.errors.forEach(err => {
                    const field = document.getElementById(err.field);
                    if (field) {
                        field.classList.add('is-invalid');
                        const feedback = field.parentElement.querySelector('.invalid-feedback');
                        if (feedback) {
                            feedback.textContent = err.message;
                        }
                    }
                });
            }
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
}

function initWarehouseForm(mode, warehouseId = null) {
    const component = new WarehouseFormComponent(mode, warehouseId);
    component.init();
}
