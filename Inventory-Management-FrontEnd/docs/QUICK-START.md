# StockFlow - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisites
- Node.js >= 22.0.0
- npm >= 10.0.0
- Backend API running on `http://localhost:8000`

### Installation

```bash
# 1. Navigate to project directory
cd Inventory-Management-FrontEnd

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env if needed (defaults work for local development)

# 4. Start development server
npm run dev

# 5. Open browser
# http://localhost:9000
```

### Login
- Username: `admin` (or any text)
- Password: `admin` (or any text)
- Mock authentication accepts any credentials

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `server.js` | Express server configuration |
| `public/index.html` | Main HTML template |
| `public/css/custom.css` | Custom styling |
| `public/js/config.js` | Application configuration |
| `public/js/api.js` | API client (all endpoints) |
| `public/js/auth.js` | Authentication manager |
| `public/js/toast.js` | Toast notifications |
| `public/js/utils.js` | Utility functions |
| `public/js/main.js` | Application bootstrap |
| `.env` | Environment configuration |

---

## 🔧 NPM Scripts

```bash
npm start          # Production server
npm run dev        # Development server with auto-reload
npm run docker:build  # Build Docker image
npm run docker:up     # Start Docker containers
npm run docker:down   # Stop Docker containers
npm run docker:logs   # View container logs
```

---

## 🐳 Docker Quick Start

```bash
# Build and start
npm run docker:build
npm run docker:up

# View logs
npm run docker:logs

# Stop
npm run docker:down
```

---

## 🌐 API Client Usage

```javascript
// Get all products
const products = await api.getProducts({ page: 1, per_page: 20 });

// Get single product
const product = await api.getProduct(1);

// Create product
const newProduct = await api.createProduct({
    name: "Product Name",
    sku: "SKU-001",
    category: "Electronics"
});

// Get low stock items
const lowStock = await api.getLowStockItems();

// Get warehouses
const warehouses = await api.getWarehouses();
```

---

## 💾 Session Management

```javascript
// Check if authenticated
if (auth.isAuthenticated()) {
    // User is logged in
}

// Get current user
const user = auth.getCurrentUser();

// Logout
auth.logout();
```

---

## 🔔 Toast Notifications

```javascript
// Show success message
toast.success('Operation successful!');

// Show error message
toast.error('Something went wrong!');

// Show warning
toast.warning('Please check your input');

// Show info
toast.info('New updates available');

// Custom duration (default 5000ms)
toast.success('Saved!', 3000);
```

---

## 🛠️ Utility Functions

```javascript
// Format date
utils.formatDate(new Date(), 'DD MMM YYYY');

// Format number
utils.formatNumber(1234567); // "12,34,567"

// Format currency
utils.formatCurrency(1500); // "₹1,500.00"

// Handle API error
try {
    await api.getProducts();
} catch (error) {
    utils.handleApiError(error);
}

// Debounce search
const searchProducts = utils.debounce((query) => {
    api.getProducts({ search: query });
}, 300);
```

---

## 🎨 Theme Colors

```css
--primary-color: #1e3a8a;    /* Dark Blue */
--success: #10b981;          /* Green */
--warning: #f59e0b;          /* Orange */
--danger: #ef4444;           /* Red */
--info: #3b82f6;             /* Blue */
```

---

## 🗺️ Navigation Routes

| Route | Page |
|-------|------|
| `#dashboard` | Dashboard |
| `#products` | Products Management |
| `#warehouses` | Warehouses Management |
| `#inventory` | Inventory Management |
| `#transactions` | Transactions History |
| `#reports` | Reports & Analytics |
| `#settings` | Settings |

---

## 🔍 Debugging

### Check server health
```bash
curl http://localhost:9000/health
```

### View logs
```bash
# Development mode shows detailed logs
npm run dev

# Docker logs
npm run docker:logs
```

### Browser console
```javascript
// Check configuration
console.log(CONFIG);

// Check authentication
console.log(auth.isAuthenticated());
console.log(auth.getCurrentUser());

// Test API
api.getProducts().then(console.log).catch(console.error);
```

---

## 📝 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment mode |
| `PORT` | `9000` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `API_BASE_URL` | `http://localhost:8000/api/v1` | Backend API |
| `API_TIMEOUT` | `30000` | Request timeout (ms) |
| `SESSION_SECRET` | (auto-generated) | Session encryption |
| `SESSION_MAX_AGE` | `86400000` | Session duration (ms) |
| `LOG_LEVEL` | `debug` | Logging level |

---

## 🚨 Common Issues

### Port already in use
```bash
# Kill process on port 9000 (Windows)
netstat -ano | findstr :9000
taskkill /PID <PID> /F

# Or use different port
PORT=9001 npm start
```

### Backend not accessible
- Ensure backend is running on `http://localhost:8000`
- Check `.env` file for correct `API_BASE_URL`
- Verify CORS is enabled on backend

### Login not working
- Mock auth accepts any credentials
- Check browser console for errors
- Clear localStorage if issues persist

---

## 📚 Documentation

- **Full README**: `README.md`
- **Contributing**: `CONTRIBUTING.md`
- **Changelog**: `CHANGELOG.md`
- **Phase 0 Summary**: `docs/PHASE-0-COMPLETE.md`
- **API Guides**: `docs/client-guides/`
- **Implementation Guides**: `docs/client-guides/implementation-guides/`

---

## 💡 Pro Tips

1. **Development**: Use `npm run dev` for auto-reload
2. **API Testing**: Use browser DevTools Network tab
3. **Debugging**: Check browser console for errors
4. **Session**: Stored in localStorage, clear if issues
5. **Docker**: Use for production deployment
6. **Backend**: Ensure backend is running before testing

---

## 🔗 Quick Links

- Application: http://localhost:9000
- Health Check: http://localhost:9000/health
- Backend API: http://localhost:8000/api/v1
- API Docs: http://localhost:8000/docs

---

**Happy Coding! 🚀**

*StockFlow Team - December 2025*
