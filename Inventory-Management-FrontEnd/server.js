/**
 * StockFlow - Inventory Management System
 * Main server application
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const session = require('express-session');

// Initialize Express app
const app = express();

// Configuration
const PORT = process.env.PORT || 9000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            scriptSrcAttr: ["'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "data:", "https://cdn.jsdelivr.net"],
            connectSrc: ["'self'", "http://localhost:8000", "https://cdn.jsdelivr.net"],
        },
    },
}));

// CORS configuration
app.use(cors({
    origin: process.env.API_BASE_URL || 'http://localhost:8000',
    credentials: true,
}));

// Compression middleware
app.use(compression());

// Logging middleware
if (NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'stockflow-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: NODE_ENV === 'production',
        httpOnly: true,
        maxAge: parseInt(process.env.SESSION_MAX_AGE) || 86400000, // 24 hours
    },
}));

// Static files middleware
app.use(express.static(path.join(__dirname, 'public')));

// API Proxy - Forward requests to backend
app.use('/api/v1', async (req, res) => {
    try {
        const backendUrl = `${process.env.API_BASE_URL}${req.path}`;
        const queryString = Object.keys(req.query).length ? `?${new URLSearchParams(req.query).toString()}` : '';
        const url = `${backendUrl}${queryString}`;

        const options = {
            method: req.method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
            options.body = JSON.stringify(req.body);
        }

        const response = await fetch(url, options);
        const data = await response.json();

        res.status(response.status).json(data);
    } catch (error) {
        console.error('API Proxy Error:', error);
        res.status(500).json({
            error: 'Proxy Error',
            message: error.message,
        });
    }
});

// Basic health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: NODE_ENV,
    });
});

// Root endpoint - Serve main application
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested resource was not found',
        path: req.path,
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        error: NODE_ENV === 'development' ? err.message : 'Internal Server Error',
        ...(NODE_ENV === 'development' && { stack: err.stack }),
    });
});

// Graceful shutdown
const gracefulShutdown = () => {
    console.log('\n🔄 Received shutdown signal, closing server gracefully...');
    server.close(() => {
        console.log('✓ Server closed');
        process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
        console.error('⚠ Forced shutdown after timeout');
        process.exit(1);
    }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const server = app.listen(PORT, HOST, () => {
    console.log('═══════════════════════════════════════════════════════');
    console.log('  🚀 StockFlow - Inventory Management System');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`  ➜ Local:    http://localhost:${PORT}`);
    console.log(`  ➜ Network:  http://${HOST}:${PORT}`);
    console.log(`  ➜ Backend:  ${process.env.API_BASE_URL}`);
    console.log(`  ➜ Environment: ${NODE_ENV}`);
    console.log('═══════════════════════════════════════════════════════');
});

module.exports = app;
