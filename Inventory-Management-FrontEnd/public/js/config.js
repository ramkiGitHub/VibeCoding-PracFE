/**
 * StockFlow - Application Configuration
 */

const CONFIG = {
    // API Configuration
    API: {
        BASE_URL: '/api/v1',
        TIMEOUT: 30000,
        RETRY_ATTEMPTS: 3,
        RETRY_DELAY: 1000,
    },
    
    // Pagination
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_PER_PAGE: 20,
        PER_PAGE_OPTIONS: [10, 20, 50, 100],
    },
    
    // Application
    APP: {
        NAME: 'StockFlow',
        VERSION: '1.0.0',
        DESCRIPTION: 'Inventory Management System',
    },
    
    // Session
    SESSION: {
        KEY: 'stockflow_session',
        TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    },
    
    // Toast Notifications
    TOAST: {
        DURATION: 5000,
        POSITION: 'top-right',
    },
    
    // Date Format
    DATE: {
        FORMAT: 'YYYY-MM-DD',
        DISPLAY_FORMAT: 'DD MMM YYYY',
        DATETIME_FORMAT: 'YYYY-MM-DD HH:mm:ss',
    },
    
    // Product Status
    PRODUCT_STATUS: {
        ACTIVE: 'active',
        INACTIVE: 'inactive',
        ARCHIVED: 'archived',
    },
    
    // Warehouse Cities
    CITIES: [
        'Mumbai',
        'Delhi',
        'Bangalore',
        'Chennai',
        'Kolkata',
    ],
    
    // Transaction Types
    TRANSACTION_TYPES: {
        IN: 'in',
        OUT: 'out',
        ADJUSTMENT: 'adjustment',
        TRANSFER: 'transfer',
    },
    
    // Export Formats
    EXPORT_FORMATS: {
        EXCEL: 'xlsx',
        PDF: 'pdf',
        JSON: 'json',
    },
    
    // Chart Colors
    CHART_COLORS: {
        PRIMARY: '#1e3a8a',
        SUCCESS: '#10b981',
        WARNING: '#f59e0b',
        DANGER: '#ef4444',
        INFO: '#3b82f6',
        SECONDARY: '#6b7280',
    },
};

// Freeze configuration to prevent modifications
Object.freeze(CONFIG);
