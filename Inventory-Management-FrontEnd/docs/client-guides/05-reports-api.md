# Reports & Analytics API Documentation

## Overview

The Reports & Analytics API provides comprehensive reporting and analytics capabilities with support for multiple export formats (JSON, Excel, PDF). Generate detailed reports for stock levels, inventory movements, warehouse utilization, product performance, and KPI dashboards.

**Base Path:** `/api/v1/reports`

---

## Table of Contents

- [Business Rules](#business-rules)
- [Report Types](#report-types)
- [Export Formats](#export-formats)
- [Data Models](#data-models)
- [Error Handling](#error-handling)
- [Endpoints](#endpoints)
  - [Stock Levels Report](#stock-levels-report)
  - [Inventory Movements Report](#inventory-movements-report)
  - [Warehouse Utilization Report](#warehouse-utilization-report)
  - [Product Performance Report](#product-performance-report)
  - [Analytics Dashboard](#analytics-dashboard)
  - [Quick Stats](#quick-stats)
- [Workflow Diagrams](#workflow-diagrams)

---

## Business Rules

### Report Generation
- **Real-time data** - All reports reflect current database state
- **Flexible filtering** - Filter by warehouses, products, date ranges
- **Multiple formats** - Export as JSON, Excel, or PDF
- **Asynchronous export** - Large reports use streaming for efficiency

### Date Range Handling
- Date range required for time-based reports (Inventory Movements)
- Date range optional for snapshot reports (Stock Levels)
- Dates must be in ISO 8601 format
- `end_date` must be >= `start_date`

### Performance Metrics
- **Stock turnover rate** - Calculated as movements / average stock over 30 days
- **Utilization percentage** - (current stock / capacity) × 100
- **Low stock detection** - Based on configurable minimum stock levels
- **Top performers** - Ranked by quantity or value

### Export File Formats
- **JSON**: Structured data for programmatic consumption
- **Excel**: Spreadsheet format with formatted tables
- **PDF**: Print-ready reports with headers and formatting

---

## Report Types

### 1. Stock Levels Report
**Purpose:** Current stock snapshot across all products and warehouses

**Key Metrics:**
- Quantity on hand, reserved, and available
- Stock value calculations
- Low stock alerts
- Status indicators

**Use Cases:**
- Daily inventory checks
- Stock valuation
- Reorder point identification
- Audit preparation

---

### 2. Inventory Movements Report
**Purpose:** Transaction history and stock flow analysis

**Key Metrics:**
- Total transactions by type
- Quantity in vs. quantity out
- Transfer analysis
- Stock adjustments

**Use Cases:**
- Month-end reconciliation
- Movement trend analysis
- Compliance audits
- Shrinkage investigation

---

### 3. Warehouse Utilization Report
**Purpose:** Warehouse capacity and efficiency analysis

**Key Metrics:**
- Current capacity utilization
- Product diversity (number of SKUs)
- Total stock value per warehouse
- Low stock items count

**Use Cases:**
- Space optimization
- Rebalancing decisions
- Capacity planning
- Warehouse performance comparison

---

### 4. Product Performance Report
**Purpose:** Product-level analytics and performance metrics

**Key Metrics:**
- Total quantity and value across warehouses
- Warehouse distribution
- Movement frequency (last 30 days)
- Stock turnover rate

**Use Cases:**
- SKU rationalization
- Demand forecasting
- Slow-moving stock identification
- Category performance analysis

---

### 5. Analytics Dashboard
**Purpose:** Comprehensive KPIs and executive summary

**Key Metrics:**
- Total products, warehouses, stock value
- Low stock alerts count
- Recent transaction activity
- Top 5 products by quantity and value
- Distribution breakdowns by warehouse and category

**Use Cases:**
- Executive dashboards
- Daily operations overview
- Performance monitoring
- Quick decision-making

---

### 6. Quick Stats
**Purpose:** Simplified metrics for quick reference

**Key Metrics:**
- Totals: products, warehouses, stock value
- Active inventory count
- Low stock alerts

**Use Cases:**
- Homepage widgets
- Mobile app summary
- Quick health checks

---

## Export Formats

### Format Support by Report Type

| Report Type | JSON | Excel | PDF |
|------------|------|-------|-----|
| Stock Levels | ✅ | ✅ | ✅ |
| Inventory Movements | ✅ | ✅ | ❌ |
| Warehouse Utilization | ✅ | ✅ | ✅ |
| Product Performance | ✅ | ✅ | ✅ |
| Analytics Dashboard | ✅ | ❌ | ❌ |
| Quick Stats | ✅ | ❌ | ❌ |

### Format Parameter

Add `format` query parameter to specify export format:

```bash
# JSON (default)
GET /api/v1/reports/stock-levels

# Excel
GET /api/v1/reports/stock-levels?format=excel

# PDF
GET /api/v1/reports/stock-levels?format=pdf
```

### Response Headers by Format

**JSON:**
```
Content-Type: application/json
```

**Excel:**
```
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="stock_levels_report_20251224.xlsx"
```

**PDF:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="stock_levels_report_20251224.pdf"
```

---

## Data Models

### Stock Level Report Item

```json
{
  "product_sku": "PROD-001",
  "product_name": "Widget A",
  "warehouse_code": "WH-MAIN",
  "warehouse_name": "Main Warehouse",
  "quantity": 150,
  "reserved_quantity": 20,
  "available_quantity": 130,
  "value": 15000.00,
  "is_low_stock": false,
  "minimum_stock_level": 50,
  "status": "ACTIVE"
}
```

### Stock Level Report Summary

```json
{
  "total_products": 100,
  "total_warehouses": 5,
  "total_stock_value": 500000.00,
  "low_stock_items": 12,
  "report_date": "2025-12-24T10:30:00Z",
  "items": [...]
}
```

### Inventory Movement Report Item

```json
{
  "transaction_id": 1,
  "transaction_date": "2025-12-24T10:30:00Z",
  "transaction_type": "PURCHASE",
  "product_sku": "PROD-001",
  "product_name": "Widget A",
  "warehouse_code": "WH-MAIN",
  "warehouse_name": "Main Warehouse",
  "quantity": 100,
  "destination_warehouse_code": null,
  "destination_warehouse_name": null,
  "reference": "PO-2025-001",
  "notes": "Purchase from Vendor ABC Ltd",
  "performed_by": "procurement@company.com"
}
```

### Inventory Movement Report Summary

```json
{
  "date_range": {
    "start_date": "2025-12-01T00:00:00Z",
    "end_date": "2025-12-24T23:59:59Z"
  },
  "total_transactions": 250,
  "total_quantity_in": 8000,
  "total_quantity_out": 5000,
  "total_transfers": 40,
  "total_adjustments": 30,
  "items": [...]
}
```

### Warehouse Utilization Report Item

```json
{
  "warehouse_id": 1,
  "warehouse_code": "WH-MAIN",
  "warehouse_name": "Main Warehouse",
  "capacity": 10000,
  "total_products": 45,
  "total_quantity": 7500,
  "total_value": 250000.00,
  "utilization_percentage": 75.0,
  "low_stock_items": 5
}
```

### Product Performance Report Item

```json
{
  "product_id": 1,
  "product_sku": "PROD-001",
  "product_name": "Widget A",
  "category": "Electronics",
  "total_quantity": 450,
  "total_value": 45000.00,
  "number_of_warehouses": 3,
  "average_stock_per_warehouse": 150.0,
  "movements_last_30_days": 25,
  "stock_turnover_rate": 2.5
}
```

### Analytics Dashboard Response

```json
{
  "total_products": 100,
  "total_warehouses": 5,
  "total_stock_value": 500000.00,
  "low_stock_alerts": 12,
  "recent_transactions_count": 250,
  "top_5_products_by_quantity": [
    {
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "total_quantity": 1500
    }
  ],
  "top_5_products_by_value": [
    {
      "product_sku": "PROD-002",
      "product_name": "Premium Widget",
      "total_value": 75000.00
    }
  ],
  "warehouse_distribution": [
    {
      "warehouse_code": "WH-MAIN",
      "warehouse_name": "Main Warehouse",
      "total_quantity": 7500,
      "total_value": 250000.00
    }
  ],
  "category_distribution": [
    {
      "category": "Electronics",
      "product_count": 45,
      "total_quantity": 5000,
      "total_value": 300000.00
    }
  ],
  "recent_transactions": [
    {
      "id": 1,
      "transaction_type": "PURCHASE",
      "quantity": 100,
      "created_at": "2025-12-24T10:30:00Z"
    }
  ]
}
```

---

## Error Handling

### Common Error Scenarios

#### 1. Invalid Date Range
**Status:** 400 Bad Request
```json
{
  "detail": "end_date must be greater than or equal to start_date"
}
```

#### 2. Missing Required Date Range
**Status:** 422 Unprocessable Entity
```json
{
  "detail": [
    {
      "loc": ["query", "start_date"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}
```

#### 3. Invalid Export Format
**Status:** 422 Unprocessable Entity
```json
{
  "detail": [
    {
      "loc": ["query", "format"],
      "msg": "value is not a valid enumeration member; permitted: 'json', 'excel', 'pdf'",
      "type": "type_error.enum"
    }
  ]
}
```

#### 4. Unsupported Format for Report Type
**Status:** 400 Bad Request
```json
{
  "detail": "PDF format not supported for inventory movements report"
}
```

#### 5. Invalid Filter IDs
**Status:** 404 Not Found
```json
{
  "detail": "Warehouse with id 999 not found"
}
```

### Error Response Structure

All errors follow standard format:

```json
{
  "detail": "Error message or validation details"
}
```

For validation errors, `detail` is an array with:
- `loc`: Error location (query parameter, body field)
- `msg`: Error message
- `type`: Error type classification

---

## Endpoints

### Stock Levels Report

Generate comprehensive stock levels report with filtering options.

**Endpoint:** `GET /api/v1/reports/stock-levels`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `warehouse_ids` | string | No | Comma-separated warehouse IDs (e.g., "1,2,3") |
| `product_ids` | string | No | Comma-separated product IDs (e.g., "10,20,30") |
| `low_stock_only` | boolean | No | Filter only low stock items (default: false) |
| `format` | enum | No | Export format: json, excel, pdf (default: json) |

**Example Request (JSON):**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/stock-levels?low_stock_only=true" \
  -H "Content-Type: application/json"
```

**Example Request (Excel Export):**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/stock-levels?format=excel" \
  -H "Content-Type: application/json" \
  -o stock_levels_report.xlsx
```

**Example Request (PDF Export):**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/stock-levels?format=pdf&warehouse_ids=1,2" \
  -H "Content-Type: application/json" \
  -o stock_levels_report.pdf
```

```javascript
// JavaScript/TypeScript - JSON
const response = await fetch(
  'http://localhost:8000/api/v1/reports/stock-levels?low_stock_only=true'
);
const report = await response.json();

// JavaScript/TypeScript - Excel Export
const response = await fetch(
  'http://localhost:8000/api/v1/reports/stock-levels?format=excel'
);
const blob = await response.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'stock_levels_report.xlsx';
a.click();

// JavaScript/TypeScript - PDF Export
const response = await fetch(
  'http://localhost:8000/api/v1/reports/stock-levels?format=pdf&warehouse_ids=1,2'
);
const blob = await response.blob();
const url = window.URL.createObjectURL(blob);
window.open(url); // Open in new tab
```

**Success Response (200 OK) - JSON:**

```json
{
  "total_products": 100,
  "total_warehouses": 5,
  "total_stock_value": 500000.00,
  "low_stock_items": 12,
  "report_date": "2025-12-24T10:30:00Z",
  "items": [
    {
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "warehouse_code": "WH-MAIN",
      "warehouse_name": "Main Warehouse",
      "quantity": 150,
      "reserved_quantity": 20,
      "available_quantity": 130,
      "value": 15000.00,
      "is_low_stock": false,
      "minimum_stock_level": 50,
      "status": "ACTIVE"
    }
  ]
}
```

**Success Response - Excel/PDF:**
Binary file stream with appropriate headers.

**Use Cases:**
- Daily inventory snapshots
- Low stock alerts dashboard
- Warehouse-specific stock reports
- End-of-day stock valuation

---

### Inventory Movements Report

Generate detailed transaction history report for a date range.

**Endpoint:** `GET /api/v1/reports/inventory-movements`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `start_date` | datetime | **Yes** | Start date (ISO 8601) |
| `end_date` | datetime | **Yes** | End date (ISO 8601) |
| `warehouse_ids` | string | No | Comma-separated warehouse IDs |
| `product_ids` | string | No | Comma-separated product IDs |
| `transaction_types` | string | No | Comma-separated types (PURCHASE, SALE, etc.) |
| `format` | enum | No | Export format: json, excel (default: json) |

**Example Request (JSON):**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/inventory-movements?start_date=2025-12-01T00:00:00Z&end_date=2025-12-24T23:59:59Z" \
  -H "Content-Type: application/json"
```

**Example Request (Excel Export with Filters):**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/inventory-movements?start_date=2025-12-01T00:00:00Z&end_date=2025-12-24T23:59:59Z&transaction_types=PURCHASE,SALE&format=excel" \
  -H "Content-Type: application/json" \
  -o inventory_movements.xlsx
```

```javascript
// JavaScript/TypeScript
const params = new URLSearchParams({
  start_date: '2025-12-01T00:00:00Z',
  end_date: '2025-12-24T23:59:59Z',
  transaction_types: 'PURCHASE,SALE',
  format: 'json'
});

const response = await fetch(
  `http://localhost:8000/api/v1/reports/inventory-movements?${params}`
);
const report = await response.json();

// Excel Export
const excelParams = new URLSearchParams({
  start_date: '2025-12-01T00:00:00Z',
  end_date: '2025-12-24T23:59:59Z',
  format: 'excel'
});

const excelResponse = await fetch(
  `http://localhost:8000/api/v1/reports/inventory-movements?${excelParams}`
);
const blob = await excelResponse.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `inventory_movements_${Date.now()}.xlsx`;
a.click();
```

**Success Response (200 OK) - JSON:**

```json
{
  "date_range": {
    "start_date": "2025-12-01T00:00:00Z",
    "end_date": "2025-12-24T23:59:59Z"
  },
  "total_transactions": 250,
  "total_quantity_in": 8000,
  "total_quantity_out": 5000,
  "total_transfers": 40,
  "total_adjustments": 30,
  "items": [
    {
      "transaction_id": 1,
      "transaction_date": "2025-12-24T10:30:00Z",
      "transaction_type": "PURCHASE",
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "warehouse_code": "WH-MAIN",
      "warehouse_name": "Main Warehouse",
      "quantity": 100,
      "destination_warehouse_code": null,
      "destination_warehouse_name": null,
      "reference": "PO-2025-001",
      "notes": "Purchase from Vendor ABC Ltd",
      "performed_by": "procurement@company.com"
    }
  ]
}
```

**Error Response (400 Bad Request):**

```json
{
  "detail": "end_date must be greater than or equal to start_date"
}
```

**Use Cases:**
- Monthly reconciliation reports
- Transaction audits
- Movement trend analysis
- Compliance documentation

---

### Warehouse Utilization Report

Analyze warehouse capacity and efficiency metrics.

**Endpoint:** `GET /api/v1/reports/warehouse-utilization`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `format` | enum | No | Export format: json, excel, pdf (default: json) |

**Example Request:**

```bash
# JSON
curl -X GET "http://localhost:8000/api/v1/reports/warehouse-utilization" \
  -H "Content-Type: application/json"

# Excel
curl -X GET "http://localhost:8000/api/v1/reports/warehouse-utilization?format=excel" \
  -o warehouse_utilization.xlsx

# PDF
curl -X GET "http://localhost:8000/api/v1/reports/warehouse-utilization?format=pdf" \
  -o warehouse_utilization.pdf
```

```javascript
// JavaScript/TypeScript - JSON
const response = await fetch(
  'http://localhost:8000/api/v1/reports/warehouse-utilization'
);
const report = await response.json();

console.log(`Total warehouses: ${report.items.length}`);
report.items.forEach(wh => {
  console.log(`${wh.warehouse_code}: ${wh.utilization_percentage}% utilized`);
});

// Excel Export with Download
async function downloadWarehouseUtilization() {
  const response = await fetch(
    'http://localhost:8000/api/v1/reports/warehouse-utilization?format=excel'
  );
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'warehouse_utilization.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
```

**Success Response (200 OK) - JSON:**

```json
{
  "items": [
    {
      "warehouse_id": 1,
      "warehouse_code": "WH-MAIN",
      "warehouse_name": "Main Warehouse",
      "capacity": 10000,
      "total_products": 45,
      "total_quantity": 7500,
      "total_value": 250000.00,
      "utilization_percentage": 75.0,
      "low_stock_items": 5
    },
    {
      "warehouse_id": 2,
      "warehouse_code": "WH-NORTH",
      "warehouse_name": "North Regional Warehouse",
      "capacity": 5000,
      "total_products": 30,
      "total_quantity": 3200,
      "total_value": 120000.00,
      "utilization_percentage": 64.0,
      "low_stock_items": 3
    }
  ]
}
```

**Use Cases:**
- Capacity planning
- Warehouse performance comparison
- Space optimization decisions
- Rebalancing inventory between locations

---

### Product Performance Report

Analyze product-level performance metrics and turnover rates.

**Endpoint:** `GET /api/v1/reports/product-performance`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `format` | enum | No | Export format: json, excel, pdf (default: json) |

**Example Request:**

```bash
# JSON
curl -X GET "http://localhost:8000/api/v1/reports/product-performance" \
  -H "Content-Type: application/json"

# Excel
curl -X GET "http://localhost:8000/api/v1/reports/product-performance?format=excel" \
  -o product_performance.xlsx

# PDF
curl -X GET "http://localhost:8000/api/v1/reports/product-performance?format=pdf" \
  -o product_performance.pdf
```

```javascript
// JavaScript/TypeScript
const response = await fetch(
  'http://localhost:8000/api/v1/reports/product-performance'
);
const report = await response.json();

// Identify slow-moving products
const slowMoving = report.items.filter(
  product => product.stock_turnover_rate < 1.0
);
console.log(`Slow-moving products: ${slowMoving.length}`);

// Identify top performers
const topPerformers = report.items
  .sort((a, b) => b.movements_last_30_days - a.movements_last_30_days)
  .slice(0, 10);
console.log('Top 10 most active products:', topPerformers);
```

**Success Response (200 OK) - JSON:**

```json
{
  "items": [
    {
      "product_id": 1,
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "category": "Electronics",
      "total_quantity": 450,
      "total_value": 45000.00,
      "number_of_warehouses": 3,
      "average_stock_per_warehouse": 150.0,
      "movements_last_30_days": 25,
      "stock_turnover_rate": 2.5
    },
    {
      "product_id": 2,
      "product_sku": "PROD-002",
      "product_name": "Gadget B",
      "category": "Electronics",
      "total_quantity": 200,
      "total_value": 30000.00,
      "number_of_warehouses": 2,
      "average_stock_per_warehouse": 100.0,
      "movements_last_30_days": 5,
      "stock_turnover_rate": 0.8
    }
  ]
}
```

**Key Metrics Explained:**

- **Stock Turnover Rate**: Movements in last 30 days / average stock
  - `> 2.0`: Fast-moving product
  - `1.0 - 2.0`: Moderate movement
  - `< 1.0`: Slow-moving product

- **Movements Last 30 Days**: Total transactions in past 30 days

**Use Cases:**
- SKU rationalization
- Identify slow-moving inventory
- Demand forecasting
- Category performance analysis
- Product lifecycle management

---

### Analytics Dashboard

Comprehensive KPI dashboard with summary metrics and distributions.

**Endpoint:** `GET /api/v1/reports/analytics/dashboard`

**Query Parameters:** None

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/analytics/dashboard" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch(
  'http://localhost:8000/api/v1/reports/analytics/dashboard'
);
const dashboard = await response.json();

// Display key metrics
console.log(`Total Products: ${dashboard.total_products}`);
console.log(`Total Warehouses: ${dashboard.total_warehouses}`);
console.log(`Total Stock Value: $${dashboard.total_stock_value.toLocaleString()}`);
console.log(`Low Stock Alerts: ${dashboard.low_stock_alerts}`);

// Top products
console.log('Top 5 Products by Quantity:');
dashboard.top_5_products_by_quantity.forEach(p => {
  console.log(`  ${p.product_sku}: ${p.total_quantity}`);
});

// Warehouse distribution
console.log('Warehouse Distribution:');
dashboard.warehouse_distribution.forEach(wh => {
  console.log(`  ${wh.warehouse_code}: $${wh.total_value.toLocaleString()}`);
});
```

**Success Response (200 OK):**

```json
{
  "total_products": 100,
  "total_warehouses": 5,
  "total_stock_value": 500000.00,
  "low_stock_alerts": 12,
  "recent_transactions_count": 250,
  "top_5_products_by_quantity": [
    {
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "total_quantity": 1500
    },
    {
      "product_sku": "PROD-002",
      "product_name": "Gadget B",
      "total_quantity": 1200
    }
  ],
  "top_5_products_by_value": [
    {
      "product_sku": "PROD-003",
      "product_name": "Premium Widget",
      "total_value": 75000.00
    },
    {
      "product_sku": "PROD-001",
      "product_name": "Widget A",
      "total_value": 45000.00
    }
  ],
  "warehouse_distribution": [
    {
      "warehouse_code": "WH-MAIN",
      "warehouse_name": "Main Warehouse",
      "total_quantity": 7500,
      "total_value": 250000.00
    },
    {
      "warehouse_code": "WH-NORTH",
      "warehouse_name": "North Regional Warehouse",
      "total_quantity": 3200,
      "total_value": 120000.00
    }
  ],
  "category_distribution": [
    {
      "category": "Electronics",
      "product_count": 45,
      "total_quantity": 5000,
      "total_value": 300000.00
    },
    {
      "category": "Accessories",
      "product_count": 30,
      "total_quantity": 3000,
      "total_value": 120000.00
    }
  ],
  "recent_transactions": [
    {
      "id": 1,
      "transaction_type": "PURCHASE",
      "quantity": 100,
      "created_at": "2025-12-24T10:30:00Z"
    }
  ]
}
```

**Use Cases:**
- Executive dashboard
- Daily operations overview
- Management reporting
- Quick decision-making
- Performance monitoring

---

### Quick Stats

Simplified metrics for quick reference and lightweight dashboards.

**Endpoint:** `GET /api/v1/reports/quick-stats`

**Query Parameters:** None

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/reports/quick-stats" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch(
  'http://localhost:8000/api/v1/reports/quick-stats'
);
const stats = await response.json();

// Display as widget
document.getElementById('total-products').textContent = stats.total_products;
document.getElementById('total-warehouses').textContent = stats.total_warehouses;
document.getElementById('stock-value').textContent = 
  `$${stats.total_stock_value.toLocaleString()}`;
document.getElementById('low-stock-alerts').textContent = stats.low_stock_alerts;
```

**Success Response (200 OK):**

```json
{
  "total_products": 100,
  "total_warehouses": 5,
  "total_stock_value": 500000.00,
  "active_inventory_count": 95,
  "low_stock_alerts": 12
}
```

**Use Cases:**
- Homepage widgets
- Mobile app summary screen
- Quick health checks
- Lightweight dashboards
- API health monitoring

---

## Workflow Diagrams

### Report Generation Flow

```mermaid
flowchart TD
    A[Client Request] --> B{Export Format?}
    B -->|JSON| C[Generate JSON Response]
    B -->|Excel| D[Generate Excel File]
    B -->|PDF| E[Generate PDF File]
    
    C --> F[Return JSON Data]
    D --> G[Stream Excel File]
    E --> H[Stream PDF File]
    
    G --> I[Set Excel Headers]
    H --> J[Set PDF Headers]
    
    I --> K[Client Downloads File]
    J --> K
    F --> L[Client Parses JSON]
    
    style A fill:#e1f5ff
    style K fill:#c8e6c9
    style L fill:#c8e6c9
```

### Stock Levels Report Process

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Report Service
    participant Database
    
    Client->>API: GET /reports/stock-levels?format=excel
    API->>Report Service: Generate Stock Levels Report
    
    Report Service->>Database: Query Inventory with Joins
    Database->>Report Service: Return Stock Data
    
    Report Service->>Report Service: Calculate Metrics
    Note right of Report Service: - Available quantity<br/>- Stock value<br/>- Low stock flags
    
    Report Service->>Report Service: Generate Excel File
    Note right of Report Service: - Format headers<br/>- Apply styling<br/>- Add summary sheet
    
    Report Service->>API: Return Excel Stream
    API->>Client: Stream Excel File
    Note left of Client: Content-Type: application/vnd...sheet<br/>Content-Disposition: attachment
```

### Analytics Dashboard Aggregation

```mermaid
flowchart TD
    A[Dashboard Request] --> B[Query All Data Sources]
    
    B --> C[Count Products]
    B --> D[Count Warehouses]
    B --> E[Sum Stock Values]
    B --> F[Count Low Stock]
    B --> G[Get Recent Transactions]
    
    C --> H[Calculate Top Products]
    E --> H
    
    D --> I[Calculate Warehouse Distribution]
    E --> I
    
    C --> J[Calculate Category Distribution]
    E --> J
    
    H --> K[Aggregate Results]
    I --> K
    J --> K
    F --> K
    G --> K
    
    K --> L[Return Dashboard JSON]
    
    style A fill:#e1f5ff
    style L fill:#c8e6c9
```

### Multi-Format Export Decision

```mermaid
flowchart TD
    A{Report Type?} --> B[Stock Levels]
    A --> C[Inventory Movements]
    A --> D[Warehouse Utilization]
    A --> E[Product Performance]
    A --> F[Analytics Dashboard]
    A --> G[Quick Stats]
    
    B --> H{Format?}
    C --> I{Format?}
    D --> J{Format?}
    E --> K{Format?}
    F --> L[JSON Only]
    G --> M[JSON Only]
    
    H -->|JSON| N[✅ Supported]
    H -->|Excel| N
    H -->|PDF| N
    
    I -->|JSON| O[✅ Supported]
    I -->|Excel| O
    I -->|PDF| P[❌ Not Supported]
    
    J -->|JSON| Q[✅ Supported]
    J -->|Excel| Q
    J -->|PDF| Q
    
    K -->|JSON| R[✅ Supported]
    K -->|Excel| R
    K -->|PDF| R
    
    style N fill:#c8e6c9
    style O fill:#c8e6c9
    style P fill:#ffcdd2
    style Q fill:#c8e6c9
    style R fill:#c8e6c9
    style L fill:#c8e6c9
    style M fill:#c8e6c9
```

---

## Frontend Implementation Examples

### Complete Reports Service

```javascript
// reports.service.js
class ReportsService {
  constructor(baseUrl = 'http://localhost:8000/api/v1') {
    this.baseUrl = baseUrl;
  }

  /**
   * Get stock levels report
   * @param {Object} filters - Filter options
   * @param {string} filters.warehouse_ids - Comma-separated warehouse IDs
   * @param {string} filters.product_ids - Comma-separated product IDs
   * @param {boolean} filters.low_stock_only - Filter low stock items
   * @param {string} filters.format - Export format (json, excel, pdf)
   */
  async getStockLevels(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.warehouse_ids) params.append('warehouse_ids', filters.warehouse_ids);
    if (filters.product_ids) params.append('product_ids', filters.product_ids);
    if (filters.low_stock_only) params.append('low_stock_only', 'true');
    if (filters.format) params.append('format', filters.format);
    
    const response = await fetch(`${this.baseUrl}/reports/stock-levels?${params}`);
    
    if (!response.ok) throw new Error('Failed to fetch stock levels report');
    
    // Handle file downloads
    if (filters.format === 'excel' || filters.format === 'pdf') {
      return response.blob();
    }
    
    return response.json();
  }

  /**
   * Get inventory movements report
   * @param {string} startDate - Start date (ISO 8601)
   * @param {string} endDate - End date (ISO 8601)
   * @param {Object} filters - Additional filters
   */
  async getInventoryMovements(startDate, endDate, filters = {}) {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate
    });
    
    if (filters.warehouse_ids) params.append('warehouse_ids', filters.warehouse_ids);
    if (filters.product_ids) params.append('product_ids', filters.product_ids);
    if (filters.transaction_types) params.append('transaction_types', filters.transaction_types);
    if (filters.format) params.append('format', filters.format);
    
    const response = await fetch(`${this.baseUrl}/reports/inventory-movements?${params}`);
    
    if (!response.ok) throw new Error('Failed to fetch inventory movements report');
    
    if (filters.format === 'excel') {
      return response.blob();
    }
    
    return response.json();
  }

  /**
   * Get warehouse utilization report
   * @param {string} format - Export format (json, excel, pdf)
   */
  async getWarehouseUtilization(format = 'json') {
    const params = new URLSearchParams();
    if (format) params.append('format', format);
    
    const response = await fetch(`${this.baseUrl}/reports/warehouse-utilization?${params}`);
    
    if (!response.ok) throw new Error('Failed to fetch warehouse utilization report');
    
    if (format === 'excel' || format === 'pdf') {
      return response.blob();
    }
    
    return response.json();
  }

  /**
   * Get product performance report
   * @param {string} format - Export format (json, excel, pdf)
   */
  async getProductPerformance(format = 'json') {
    const params = new URLSearchParams();
    if (format) params.append('format', format);
    
    const response = await fetch(`${this.baseUrl}/reports/product-performance?${params}`);
    
    if (!response.ok) throw new Error('Failed to fetch product performance report');
    
    if (format === 'excel' || format === 'pdf') {
      return response.blob();
    }
    
    return response.json();
  }

  /**
   * Get analytics dashboard
   */
  async getDashboard() {
    const response = await fetch(`${this.baseUrl}/reports/analytics/dashboard`);
    
    if (!response.ok) throw new Error('Failed to fetch analytics dashboard');
    
    return response.json();
  }

  /**
   * Get quick stats
   */
  async getQuickStats() {
    const response = await fetch(`${this.baseUrl}/reports/quick-stats`);
    
    if (!response.ok) throw new Error('Failed to fetch quick stats');
    
    return response.json();
  }

  /**
   * Download file helper
   * @param {Blob} blob - File blob
   * @param {string} filename - Download filename
   */
  downloadFile(blob, filename) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}

// Usage Examples
const reportsService = new ReportsService();

// Get low stock items as JSON
const lowStock = await reportsService.getStockLevels({
  low_stock_only: true
});
console.log(`Low stock items: ${lowStock.low_stock_items}`);

// Download stock levels as Excel
const excelBlob = await reportsService.getStockLevels({
  warehouse_ids: '1,2,3',
  format: 'excel'
});
reportsService.downloadFile(excelBlob, 'stock_levels.xlsx');

// Get inventory movements for December
const movements = await reportsService.getInventoryMovements(
  '2025-12-01T00:00:00Z',
  '2025-12-31T23:59:59Z',
  { transaction_types: 'PURCHASE,SALE' }
);
console.log(`Total transactions: ${movements.total_transactions}`);

// Download warehouse utilization as PDF
const pdfBlob = await reportsService.getWarehouseUtilization('pdf');
reportsService.downloadFile(pdfBlob, 'warehouse_utilization.pdf');

// Get product performance
const performance = await reportsService.getProductPerformance();
const slowMoving = performance.items.filter(p => p.stock_turnover_rate < 1.0);
console.log(`Slow-moving products: ${slowMoving.length}`);

// Load dashboard for homepage
const dashboard = await reportsService.getDashboard();
console.log(`Total Stock Value: $${dashboard.total_stock_value.toLocaleString()}`);
console.log(`Low Stock Alerts: ${dashboard.low_stock_alerts}`);

// Quick stats widget
const stats = await reportsService.getQuickStats();
document.getElementById('total-products').textContent = stats.total_products;
document.getElementById('stock-value').textContent = 
  `$${stats.total_stock_value.toLocaleString()}`;
```

### React Dashboard Example

```javascript
// DashboardComponent.jsx
import React, { useEffect, useState } from 'react';
import { ReportsService } from './reports.service';

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const reportsService = new ReportsService();

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const data = await reportsService.getDashboard();
      setDashboard(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  async function downloadStockLevels(format) {
    try {
      const blob = await reportsService.getStockLevels({ format });
      const extension = format === 'excel' ? 'xlsx' : 'pdf';
      reportsService.downloadFile(blob, `stock_levels.${extension}`);
    } catch (error) {
      console.error('Download failed:', error);
    }
  }

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Inventory Dashboard</h1>
      
      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Products</h3>
          <p className="metric-value">{dashboard.total_products}</p>
        </div>
        <div className="metric-card">
          <h3>Total Warehouses</h3>
          <p className="metric-value">{dashboard.total_warehouses}</p>
        </div>
        <div className="metric-card">
          <h3>Total Stock Value</h3>
          <p className="metric-value">
            ${dashboard.total_stock_value.toLocaleString()}
          </p>
        </div>
        <div className="metric-card alert">
          <h3>Low Stock Alerts</h3>
          <p className="metric-value">{dashboard.low_stock_alerts}</p>
        </div>
      </div>

      {/* Top Products */}
      <div className="top-products">
        <h2>Top 5 Products by Quantity</h2>
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.top_5_products_by_quantity.map(product => (
              <tr key={product.product_sku}>
                <td>{product.product_sku}</td>
                <td>{product.product_name}</td>
                <td>{product.total_quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Export Actions */}
      <div className="export-actions">
        <h2>Export Reports</h2>
        <button onClick={() => downloadStockLevels('excel')}>
          Download Stock Levels (Excel)
        </button>
        <button onClick={() => downloadStockLevels('pdf')}>
          Download Stock Levels (PDF)
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
```

---

## Testing Checklist

- [ ] Get stock levels report (JSON)
- [ ] Get stock levels report (Excel export)
- [ ] Get stock levels report (PDF export)
- [ ] Filter stock levels by warehouse IDs
- [ ] Filter stock levels by product IDs
- [ ] Filter stock levels (low stock only)
- [ ] Get inventory movements with required date range
- [ ] Get inventory movements (Excel export)
- [ ] Filter inventory movements by warehouses
- [ ] Filter inventory movements by products
- [ ] Filter inventory movements by transaction types
- [ ] Validate date range (end_date < start_date returns 400)
- [ ] Get inventory movements without date range (422 error)
- [ ] Get warehouse utilization (JSON)
- [ ] Get warehouse utilization (Excel export)
- [ ] Get warehouse utilization (PDF export)
- [ ] Verify utilization percentage calculations
- [ ] Get product performance report (JSON)
- [ ] Get product performance report (Excel export)
- [ ] Get product performance report (PDF export)
- [ ] Verify stock turnover rate calculations
- [ ] Get analytics dashboard
- [ ] Verify dashboard top 5 products by quantity
- [ ] Verify dashboard top 5 products by value
- [ ] Verify dashboard warehouse distribution
- [ ] Verify dashboard category distribution
- [ ] Get quick stats
- [ ] Verify all quick stats metrics
- [ ] Test invalid export format (422 error)
- [ ] Test unsupported format for report type (400 error)
- [ ] Verify Excel file headers and content-disposition
- [ ] Verify PDF file headers and content-disposition
- [ ] Test with invalid warehouse IDs (404 or empty results)
- [ ] Test with invalid product IDs (404 or empty results)

---

**Previous:** [Transactions API](./04-transactions-api.md) | **Next:** [Error Handling & Data Modeling](./06-error-handling-data-modeling.md)
