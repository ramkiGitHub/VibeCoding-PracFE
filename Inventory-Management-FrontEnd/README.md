# 🚀 StockFlow - Inventory Management System

A modern, professional web application for managing inventory across multiple warehouses. Built with Node.js, Express, and vanilla JavaScript with the Tabler Admin template.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Features

### 📦 Products Management
- Complete CRUD operations for products
- SKU-based product tracking
- Category and status management
- Advanced search and filtering
- Bulk operations support

### 🏢 Warehouses Management
- Multi-warehouse support (5 locations across India)
- City-based organization
- Capacity tracking and utilization metrics
- Contact information management
- Warehouse status monitoring

### 📊 Inventory Management
- Real-time stock level tracking
- Stock adjustments with reason codes
- Inter-warehouse stock transfers
- Low stock alerts and notifications
- Matrix and table view options

### 📝 Transactions Management
- Complete audit trail of all operations
- Transaction history with filtering
- Date range queries
- Reference-based search
- Transaction details and summaries

### 📈 Reports & Analytics
- Stock levels reports
- Inventory movement analysis
- Warehouse utilization reports
- Product performance metrics
- Export to Excel, PDF, and JSON

### 🎨 Dashboard
- Key performance indicators (KPIs)
- Visual charts and graphs
- Low stock alerts
- Recent transactions overview
- Auto-refresh capabilities

## 🛠️ Technology Stack

- **Runtime**: Node.js v22+
- **Framework**: Express.js
- **Template**: Tabler Admin (Free Tier)
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Custom CSS (No frameworks)
- **Containerization**: Docker & Docker Compose
- **API Client**: Native Fetch API

## 📋 Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- Docker (optional, for containerized deployment)
- Backend API running on http://localhost:8000

## 🚀 Quick Start

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Inventory-Management-FrontEnd
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   ```
   http://localhost:9000
   ```

### Production Build

```bash
npm start
```

### Docker Deployment

1. **Build the image**
   ```bash
   npm run docker:build
   ```

2. **Start with Docker Compose**
   ```bash
   npm run docker:up
   ```

3. **View logs**
   ```bash
   npm run docker:logs
   ```

4. **Stop containers**
   ```bash
   npm run docker:down
   ```

## 📁 Project Structure

```
Inventory-Management-FrontEnd/
├── docs/                       # Documentation
│   ├── client-guides/          # API client guides
│   └── implementation-guides/  # Phase-wise implementation guides
├── public/                     # Static assets
│   ├── css/                    # Stylesheets
│   ├── js/                     # JavaScript files
│   ├── assets/                 # Images, icons, etc.
│   └── index.html              # Main HTML file
├── logs/                       # Application logs
├── .env                        # Environment configuration (local)
├── .env.example                # Environment template
├── .env.docker                 # Docker environment
├── .gitignore                  # Git ignore rules
├── .dockerignore               # Docker ignore rules
├── Dockerfile                  # Docker configuration
├── docker-compose.yml          # Docker Compose configuration
├── server.js                   # Express server
├── package.json                # NPM dependencies
├── README.md                   # This file
├── CONTRIBUTING.md             # Contribution guidelines
├── CHANGELOG.md                # Version history
└── LICENSE                     # MIT License
```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `9000` |
| `HOST` | Server host | `0.0.0.0` |
| `API_BASE_URL` | Backend API URL | `http://localhost:8000/api/v1` |
| `API_TIMEOUT` | API request timeout (ms) | `30000` |
| `SESSION_SECRET` | Session encryption key | *Required* |
| `SESSION_MAX_AGE` | Session duration (ms) | `86400000` |
| `LOG_LEVEL` | Logging level | `info` |

## 🔒 Security Features

- Helmet.js for HTTP headers security
- CORS configuration
- Session management with secure cookies
- CSP (Content Security Policy)
- XSS protection
- Input validation and sanitization

## 🧪 Testing

```bash
# Run health check
curl http://localhost:9000/health

# Expected response
{
  "status": "healthy",
  "timestamp": "2025-12-24T...",
  "uptime": 123.456,
  "environment": "development"
}
```

## 📊 API Integration

The frontend integrates with the Inventory Management Backend API:

- **Base URL**: `http://localhost:8000/api/v1`
- **Authentication**: Mock authentication (JWT ready)
- **Endpoints**: 45+ REST endpoints
- **Documentation**: See `docs/client-guides/`

## 🎨 Theme & Design

- **Primary Color**: Dark Blue (#1e3a8a)
- **Secondary Color**: White (#ffffff)
- **Template**: Tabler Admin Free
- **Design**: Professional, clean, responsive
- **Icons**: Tabler Icons
- **Typography**: System fonts

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history.

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) for details.

## 👥 Team

**StockFlow Team**

- Frontend Application
- Inventory Management System
- Built with ❤️ using Node.js and Express

## 🔗 Links

- [Backend API Documentation](docs/openapi.json.json)
- [Client Guides](docs/client-guides/)
- [Implementation Guides](docs/client-guides/implementation-guides/)

## 📞 Support

For issues, questions, or contributions, please open an issue in the repository.

---

**StockFlow** - Streamline your inventory management across multiple warehouses with ease.
