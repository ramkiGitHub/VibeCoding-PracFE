/**
 * StockFlow - Main Application
 * Entry point and application initialization
 */

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 StockFlow Initializing...');

    try {
        // Check authentication
        if (!auth.isAuthenticated()) {
            console.log('❌ Not authenticated, showing login');
            await showLoginPage();
        } else {
            console.log('✓ Authenticated');
            await initializeApp();
        }
    } catch (error) {
        console.error('Initialization error:', error);
        toast.error('Failed to initialize application');
    }
});

/**
 * Show login page
 */
async function showLoginPage() {
    // Redirect to login page
    window.location.href = '/login';
}

/**
 * Initialize main application
 */
async function initializeApp() {
    console.log('⚙️ Initializing app components...');

    const user = auth.getCurrentUser();
    console.log('User:', user);

    // Build layout
    buildSidebar();
    buildHeader();

    // Show app content
    document.getElementById('app-content').style.display = 'block';

    // Check for hash route or load dashboard
    const hash = window.location.hash.substring(1); // Remove #
    if (hash && hash !== '') {
        console.log('📍 Restoring route:', hash);
        // Parse route and param from hash
        const hashParts = hash.split('/');
        const route = hashParts[0];
        const param = hashParts.slice(1).join('/'); // Handle nested params like 'edit/123'
        await navigateTo(route, param || null, false); // Don't update hash on restore
    } else {
        // Load dashboard as default
        await loadDashboard();
        window.location.hash = 'dashboard';
    }

    // Setup navigation
    setupNavigation();
    
    // Setup hash change listener for browser back/forward
    window.addEventListener('hashchange', async () => {
        const hash = window.location.hash.substring(1);
        if (hash) {
            const hashParts = hash.split('/');
            const route = hashParts[0];
            const param = hashParts.slice(1).join('/');
            await navigateTo(route, param || null, false); // false = don't update hash again
        }
    });

    // Setup auto session extension
    setupSessionExtension();

    console.log('✅ App initialized successfully');
}

/**
 * Build sidebar navigation
 */
function buildSidebar() {
    const sidebar = document.getElementById('sidebar');
    const user = auth.getCurrentUser();

    sidebar.innerHTML = `
        <div class="container-fluid">
            <!-- Brand Logo -->
            <div class="navbar-brand navbar-brand-autodark">
                <div class="d-flex align-items-center">
                    <div class="logo-small">
                        <i class="ti ti-box"></i>
                    </div>
                    <span class="ms-2">
                        <strong>${CONFIG.APP.NAME}</strong>
                        <small class="d-block text-muted" style="font-size: 0.7rem;">v${CONFIG.APP.VERSION}</small>
                    </span>
                </div>
            </div>

            <!-- Navigation Menu -->
            <div class="navbar-nav">
                <!-- Main Menu -->
                <div class="nav-section">
                    <div class="nav-section-title">Main</div>
                    <div class="nav-item">
                        <a class="nav-link" href="#dashboard" data-route="dashboard">
                            <span class="nav-link-icon"><i class="ti ti-dashboard"></i></span>
                            <span class="nav-link-title">Dashboard</span>
                        </a>
                    </div>
                </div>

                <!-- Inventory Section -->
                <div class="nav-section">
                    <div class="nav-section-title">Inventory</div>
                    <div class="nav-item">
                        <a class="nav-link" href="#products" data-route="products">
                            <span class="nav-link-icon"><i class="ti ti-box-seam"></i></span>
                            <span class="nav-link-title">Products</span>
                        </a>
                    </div>
                    <div class="nav-item">
                        <a class="nav-link" href="#warehouses" data-route="warehouses">
                            <span class="nav-link-icon"><i class="ti ti-building-warehouse"></i></span>
                            <span class="nav-link-title">Warehouses</span>
                        </a>
                    </div>
                    <div class="nav-item">
                        <a class="nav-link" href="#inventory" data-route="inventory">
                            <span class="nav-link-icon"><i class="ti ti-package"></i></span>
                            <span class="nav-link-title">Stock Levels</span>
                        </a>
                    </div>
                </div>

                <!-- Operations Section -->
                <div class="nav-section">
                    <div class="nav-section-title">Operations</div>
                    <div class="nav-item">
                        <a class="nav-link" href="#transactions" data-route="transactions">
                            <span class="nav-link-icon"><i class="ti ti-receipt"></i></span>
                            <span class="nav-link-title">Transactions</span>
                        </a>
                    </div>
                    <div class="nav-item">
                        <a class="nav-link" href="#reports" data-route="reports">
                            <span class="nav-link-icon"><i class="ti ti-file-analytics"></i></span>
                            <span class="nav-link-title">Reports</span>
                        </a>
                    </div>
                </div>
            </div>

            <!-- Bottom Menu -->
            <div class="navbar-nav mt-auto mb-3">
                <div class="nav-item">
                    <a class="nav-link" href="#settings" data-route="settings">
                        <span class="nav-link-icon"><i class="ti ti-settings"></i></span>
                        <span class="nav-link-title">Settings</span>
                    </a>
                </div>
                <div class="nav-item">
                    <a class="nav-link" href="#help" data-route="help">
                        <span class="nav-link-icon"><i class="ti ti-help"></i></span>
                        <span class="nav-link-title">Help & Support</span>
                    </a>
                </div>
            </div>

            <!-- User Card -->
            <div class="user-card">
                <div class="d-flex align-items-center">
                    <span class="avatar avatar-sm">
                        ${user.fullName.charAt(0).toUpperCase()}
                    </span>
                    <div class="ms-2 flex-fill">
                        <div class="user-name">${user.fullName}</div>
                        <div class="user-role">${user.role}</div>
                    </div>
                    <a href="#" class="ms-auto" id="sidebar-logout" title="Logout">
                        <i class="ti ti-logout"></i>
                    </a>
                </div>
            </div>
        </div>
    `;

    // Sidebar logout handler
    document.getElementById('sidebar-logout').addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });
}

/**
 * Build header
 */
function buildHeader() {
    const header = document.getElementById('header');
    const user = auth.getCurrentUser();

    header.innerHTML = `
        <div class="container-xl">
            <!-- Mobile Toggle -->
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#sidebar">
                <span class="navbar-toggler-icon"></span>
            </button>

            <!-- Page Title (will be updated dynamically) -->
            <div class="navbar-nav flex-fill">
                <div class="nav-item d-none d-md-flex">
                    <h1 class="page-title mb-0" id="page-title">Dashboard</h1>
                </div>
            </div>

            <!-- Header Actions -->
            <div class="navbar-nav flex-row order-md-last">
                <!-- Comprehensive Menu Button -->
                <div class="nav-item dropdown">
                    <a href="#" class="nav-link d-flex lh-1 text-reset px-2" data-bs-toggle="dropdown">
                        <span class="avatar avatar-sm bg-primary text-white">
                            ${user.fullName.charAt(0).toUpperCase()}
                        </span>
                        <div class="d-none d-xl-block ps-2">
                            <div class="fw-bold">${user.fullName}</div>
                            <div class="mt-1 small text-muted">${user.role}</div>
                        </div>
                        <div class="ps-2">
                            <i class="ti ti-chevron-down"></i>
                        </div>
                    </a>
                    <div class="dropdown-menu dropdown-menu-end dropdown-menu-arrow" style="min-width: 400px; max-height: 80vh; overflow-y: auto;" id="main-dropdown">
                        <!-- User Info Section -->
                        <div class="dropdown-header py-3 border-bottom">
                            <div class="d-flex align-items-center">
                                <span class="avatar avatar-md bg-primary text-white me-3">
                                    ${user.fullName.charAt(0).toUpperCase()}
                                </span>
                                <div>
                                    <div class="fw-bold fs-3">${user.fullName}</div>
                                    <div class="text-muted small">${user.email || 'user@stockflow.com'}</div>
                                    <div class="text-muted small mt-1">
                                        <span class="badge bg-info">${user.role}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Profile & Settings -->
                        <div class="dropdown-header py-2 bg-light">
                            <small class="text-muted fw-bold">ACCOUNT</small>
                        </div>
                        <a href="#profile" class="dropdown-item" data-route="profile">
                            <i class="ti ti-user me-2"></i>
                            My Profile
                        </a>
                        <a href="#settings" class="dropdown-item" data-route="settings">
                            <i class="ti ti-settings me-2"></i>
                            Settings & Preferences
                        </a>
                        
                        <div class="dropdown-divider"></div>

                        <!-- Notifications Section -->
                        <div class="dropdown-header py-2 bg-light">
                            <small class="text-muted fw-bold">NOTIFICATIONS</small>
                            <span class="badge bg-danger badge-sm ms-2">3</span>
                        </div>
                        <div class="dropdown-item-text px-3 py-2" style="max-height: 250px; overflow-y: auto;">
                            <div class="list-group list-group-flush">
                                <div class="list-group-item px-0 py-2">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="avatar avatar-sm bg-danger text-white">
                                                <i class="ti ti-alert-triangle"></i>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="small fw-bold">Low Stock Alert</div>
                                            <div class="text-muted" style="font-size: 0.75rem;">Product SKU-123 is low</div>
                                            <div class="text-muted" style="font-size: 0.7rem;">2 min ago</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="list-group-item px-0 py-2">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="avatar avatar-sm bg-info text-white">
                                                <i class="ti ti-package"></i>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="small fw-bold">New Stock Received</div>
                                            <div class="text-muted" style="font-size: 0.75rem;">100 units at Mumbai</div>
                                            <div class="text-muted" style="font-size: 0.7rem;">1 hour ago</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="list-group-item px-0 py-2">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="avatar avatar-sm bg-success text-white">
                                                <i class="ti ti-check"></i>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="small fw-bold">Transfer Completed</div>
                                            <div class="text-muted" style="font-size: 0.75rem;">Delhi to Bangalore</div>
                                            <div class="text-muted" style="font-size: 0.7rem;">3 hours ago</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <a href="#notifications" class="dropdown-item text-center border-top" data-route="notifications">
                            <small>View All Notifications</small>
                        </a>

                        <div class="dropdown-divider"></div>

                        <!-- Low Stock Items Section -->
                        <div class="dropdown-header py-2 bg-light" id="low-stock-header">
                            <small class="text-muted fw-bold">LOW STOCK ALERTS</small>
                            <span class="badge bg-warning badge-sm ms-2">Loading...</span>
                        </div>
                        <div class="dropdown-item-text px-3 py-2" id="low-stock-items" style="max-height: 200px; overflow-y: auto;">
                            <div class="text-center py-2">
                                <span class="spinner-border spinner-border-sm"></span>
                                <div class="small text-muted mt-1">Loading...</div>
                            </div>
                        </div>

                        <div class="dropdown-divider"></div>

                        <!-- Recent Activity Section -->
                        <div class="dropdown-header py-2 bg-light">
                            <small class="text-muted fw-bold">RECENT ACTIVITY</small>
                        </div>
                        <div class="dropdown-item-text px-3 py-2" id="recent-activity" style="max-height: 200px; overflow-y: auto;">
                            <div class="text-center py-2">
                                <span class="spinner-border spinner-border-sm"></span>
                                <div class="small text-muted mt-1">Loading...</div>
                            </div>
                        </div>

                        <div class="dropdown-divider"></div>

                        <!-- Quick Actions Section -->
                        <div class="dropdown-header py-2 bg-light">
                            <small class="text-muted fw-bold">QUICK ACTIONS</small>
                        </div>
                        <div class="dropdown-item-text px-3 py-2" id="quick-actions-menu">
                            <div class="d-grid gap-2">
                                <button class="btn btn-sm btn-primary" id="quick-add-product">
                                    <i class="ti ti-plus me-1"></i>Add Product
                                </button>
                                <button class="btn btn-sm btn-success" id="quick-add-stock">
                                    <i class="ti ti-package me-1"></i>Add Stock
                                </button>
                                <button class="btn btn-sm btn-info" id="quick-transfer">
                                    <i class="ti ti-arrows-exchange me-1"></i>Transfer Stock
                                </button>
                                <button class="btn btn-sm btn-warning" id="quick-reports">
                                    <i class="ti ti-chart-bar me-1"></i>View Reports
                                </button>
                            </div>
                        </div>

                        <div class="dropdown-divider"></div>

                        <!-- Logout -->
                        <a href="#" class="dropdown-item text-danger" id="logout-btn">
                            <i class="ti ti-logout me-2"></i>
                            Logout
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Logout handler
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });

    // Populate dropdown with dynamic data when opened
    const mainDropdown = document.getElementById('main-dropdown');
    if (mainDropdown) {
        mainDropdown.addEventListener('show.bs.dropdown', async () => {
            await populateDropdownData();
        });
    }

    // Quick action handlers
    setupQuickActions();
}

/**
 * Populate dropdown menu with dynamic data
 */
async function populateDropdownData() {
    try {
        const data = await dashboardService.getDashboardData();

        // Populate Low Stock Items
        const lowStockContainer = document.getElementById('low-stock-items');
        const lowStockHeader = document.getElementById('low-stock-header');
        
        if (data.lowStock && data.lowStock.length > 0) {
            lowStockHeader.innerHTML = `
                <small class="text-muted fw-bold">LOW STOCK ALERTS</small>
                <span class="badge bg-danger badge-sm ms-2">${data.lowStock.length}</span>
            `;
            
            lowStockContainer.innerHTML = data.lowStock.slice(0, 5).map(item => `
                <div class="d-flex align-items-center py-2 border-bottom">
                    <div class="flex-fill">
                        <div class="small fw-bold">${item.product_name}</div>
                        <div class="text-muted" style="font-size: 0.75rem;">
                            SKU: ${item.product_sku} • Qty: ${item.quantity}/${item.min_quantity}
                        </div>
                        <div class="text-muted" style="font-size: 0.7rem;">${item.warehouse_name}</div>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-danger">${item.quantity}</span>
                    </div>
                </div>
            `).join('');

            if (data.lowStock.length > 5) {
                lowStockContainer.innerHTML += `
                    <div class="text-center py-2">
                        <small class="text-muted">+${data.lowStock.length - 5} more items</small>
                    </div>
                `;
            }
        } else {
            lowStockHeader.innerHTML = `
                <small class="text-muted fw-bold">LOW STOCK ALERTS</small>
                <span class="badge bg-success badge-sm ms-2">0</span>
            `;
            lowStockContainer.innerHTML = `
                <div class="text-center py-3 text-muted">
                    <i class="ti ti-check-circle" style="font-size: 2rem;"></i>
                    <div class="small mt-2">All products well stocked!</div>
                </div>
            `;
        }

        // Populate Recent Activity
        const recentActivityContainer = document.getElementById('recent-activity');
        
        if (data.recentTransactions && data.recentTransactions.length > 0) {
            recentActivityContainer.innerHTML = data.recentTransactions.slice(0, 5).map(transaction => {
                const typeColors = {
                    'IN': 'success',
                    'OUT': 'danger',
                    'TRANSFER': 'info',
                    'ADJUST': 'warning'
                };
                const typeIcons = {
                    'IN': 'ti-arrow-down',
                    'OUT': 'ti-arrow-up',
                    'TRANSFER': 'ti-arrows-exchange',
                    'ADJUST': 'ti-adjustments'
                };
                
                const color = typeColors[transaction.type] || 'secondary';
                const icon = typeIcons[transaction.type] || 'ti-package';
                const timeAgo = utils.formatTimeAgo(new Date(transaction.created_at));

                return `
                    <div class="d-flex align-items-center py-2 border-bottom">
                        <span class="avatar avatar-sm bg-${color} text-white me-2">
                            <i class="ti ${icon}"></i>
                        </span>
                        <div class="flex-fill">
                            <div class="small fw-bold">${transaction.product_name}</div>
                            <div class="text-muted" style="font-size: 0.75rem;">
                                ${transaction.type} • Qty: ${transaction.quantity}
                            </div>
                            <div class="text-muted" style="font-size: 0.7rem;">${transaction.warehouse_name}</div>
                        </div>
                        <div class="text-end">
                            <div class="text-muted" style="font-size: 0.7rem;">${timeAgo}</div>
                        </div>
                    </div>
                `;
            }).join('');

            if (data.recentTransactions.length > 5) {
                recentActivityContainer.innerHTML += `
                    <div class="text-center py-2">
                        <small class="text-muted">+${data.recentTransactions.length - 5} more transactions</small>
                    </div>
                `;
            }
        } else {
            recentActivityContainer.innerHTML = `
                <div class="text-center py-3 text-muted">
                    <i class="ti ti-folder-off" style="font-size: 2rem;"></i>
                    <div class="small mt-2">No recent activity</div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error populating dropdown data:', error);
    }
}

/**
 * Setup quick action button handlers
 */
function setupQuickActions() {
    // Quick Add Product
    const addProductBtn = document.getElementById('quick-add-product');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => {
            toast.info('Add Product feature - Coming soon!');
            // Will navigate to products page with add modal
        });
    }

    // Quick Add Stock
    const addStockBtn = document.getElementById('quick-add-stock');
    if (addStockBtn) {
        addStockBtn.addEventListener('click', () => {
            toast.info('Add Stock feature - Coming soon!');
            // Will navigate to inventory page with add modal
        });
    }

    // Quick Transfer
    const transferBtn = document.getElementById('quick-transfer');
    if (transferBtn) {
        transferBtn.addEventListener('click', () => {
            toast.info('Transfer Stock feature - Coming soon!');
            // Will navigate to transactions page with transfer modal
        });
    }

    // Quick Reports
    const reportsBtn = document.getElementById('quick-reports');
    if (reportsBtn) {
        reportsBtn.addEventListener('click', () => {
            toast.info('Reports feature - Coming soon!');
            // Will navigate to reports page
        });
    }
}

/**
 * Handle logout with confirmation
 */
async function handleLogout() {
    const confirmed = await utils.confirm(
        'Are you sure you want to logout?',
        'Confirm Logout'
    );

    if (confirmed) {
        auth.logout();
    }
}

/**
 * Load dashboard
 */
/**
 * Load dashboard
 */
async function loadDashboard() {
    // Set active nav
    setActiveNav('dashboard');
    
    // Render professional dashboard with real data
    await dashboard.render();
}

/**
 * Load products
 */
async function loadProducts(param) {
    // Set active nav
    setActiveNav('products');
    
    // Check if we have a parameter (productId or action/id)
    if (param) {
        if (param === 'new') {
            // Show add new product form
            const productForm = new ProductForm();
            await productForm.render();
        } else if (typeof param === 'string' && param.startsWith('edit/')) {
            // Show edit product form
            const productId = param.replace('edit/', '');
            const productForm = new ProductForm(productId);
            await productForm.render();
        } else {
            // Show product details
            const productDetails = new ProductDetails(param);
            await productDetails.render();
        }
    } else {
        // Show products list
        await products.render();
    }
}

/**
 * Load warehouses component
 */
async function loadWarehouses(param) {
    // Set active nav
    setActiveNav('warehouses');
    
    // Check if we have a parameter (warehouseId or action/id)
    if (param) {
        if (param === 'new') {
            // Show add new warehouse form
            initWarehouseForm('create');
        } else if (typeof param === 'string' && param.startsWith('edit/')) {
            // Show edit warehouse form
            const warehouseId = param.replace('edit/', '');
            initWarehouseForm('edit', warehouseId);
        } else {
            // Show warehouse details
            initWarehouseDetails(param);
        }
    } else {
        // Show warehouses list
        initWarehouses();
    }
}

/**
 * Setup navigation
 */
function setupNavigation() {
    // Handle navigation clicks
    document.querySelectorAll('[data-route]').forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const route = e.currentTarget.getAttribute('data-route');
            await navigateTo(route);
        });
    });
}

/**
 * Navigate to route
 */
async function navigateTo(route, param, updateHash = true) {
    console.log('Navigating to:', route, param ? `with param: ${param}` : '');
    
    // Update hash for route persistence (if requested)
    if (updateHash) {
        const newHash = param ? `${route}/${param}` : route;
        if (window.location.hash !== `#${newHash}`) {
            window.location.hash = newHash;
            return; // Let hashchange event handle the actual navigation
        }
    }
    
    setActiveNav(route);
    updatePageTitle(route);

    const mainContent = document.getElementById('main-content');

    switch (route) {
        case 'dashboard':
            await loadDashboard();
            break;
        case 'products':
            await loadProducts(param);
            break;
        case 'warehouses':
            await loadWarehouses(param);
            break;
        case 'inventory':
        case 'transactions':
        case 'reports':
        case 'settings':
        case 'help':
        case 'profile':
            mainContent.innerHTML = `
                <div class="container-xl">
                    <div class="page-header">
                        <h2 class="page-title">${utils.toTitleCase(route)}</h2>
                    </div>
                    <div class="alert alert-info">
                        <i class="ti ti-info-circle me-2"></i>
                        ${utils.toTitleCase(route)} module will be implemented in upcoming phases.
                    </div>
                </div>
            `;
            break;
        default:
            mainContent.innerHTML = `
                <div class="container-xl">
                    <div class="empty">
                        <div class="empty-icon">
                            <i class="ti ti-error-404"></i>
                        </div>
                        <p class="empty-title">Page not found</p>
                        <div class="empty-action">
                            <a href="#dashboard" class="btn btn-primary" data-route="dashboard">
                                <i class="ti ti-arrow-left me-2"></i>
                                Go to dashboard
                            </a>
                        </div>
                    </div>
                </div>
            `;
    }
}

/**
 * Update page title in header
 */
function updatePageTitle(route) {
    const pageTitleEl = document.getElementById('page-title');
    if (pageTitleEl) {
        const titles = {
            dashboard: 'Dashboard',
            products: 'Products',
            warehouses: 'Warehouses',
            inventory: 'Stock Levels',
            transactions: 'Transactions',
            reports: 'Reports & Analytics',
            settings: 'Settings',
            help: 'Help & Support',
            profile: 'My Profile',
        };
        pageTitleEl.textContent = titles[route] || utils.toTitleCase(route);
    }
}

/**
 * Set active navigation
 */
function setActiveNav(route) {
    document.querySelectorAll('[data-route]').forEach(link => {
        link.classList.remove('active');
    });
    const activeLink = document.querySelector(`[data-route="${route}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

/**
 * Setup automatic session extension
 */
function setupSessionExtension() {
    // Extend session on user activity
    ['click', 'keypress', 'scroll', 'mousemove'].forEach(event => {
        document.addEventListener(event, utils.throttle(() => {
            if (auth.isAuthenticated()) {
                auth.extendSession();
            }
        }, 60000)); // Check every minute
    });
}

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
