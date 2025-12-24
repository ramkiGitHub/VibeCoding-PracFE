# Inventory API Documentation

## Overview

The Inventory API manages stock levels for products across warehouses. It handles inventory creation, stock adjustments, transfers between warehouses, and provides visibility into stock availability, low-stock alerts, and inventory health.

**Base Path:** `/api/v1/inventory`

---

## Table of Contents

- [Business Rules](#business-rules)
- [Data Model](#data-model)
- [Endpoints](#endpoints)
  - [List Inventory](#list-inventory)
  - [Get Low Stock Items](#get-low-stock-items)
  - [Get Inventory by Product](#get-inventory-by-product)
  - [Get Inventory by Warehouse](#get-inventory-by-warehouse)
  - [Get Inventory by ID](#get-inventory-by-id)
  - [Create Inventory](#create-inventory)
  - [Update Inventory Settings](#update-inventory-settings)
  - [Adjust Stock](#adjust-stock)
  - [Transfer Stock](#transfer-stock)
- [Workflow Diagrams](#workflow-diagrams)

---

## Business Rules

### Inventory Creation
- **One inventory record per product per warehouse** (unique constraint)
- **Product and warehouse must exist** before creating inventory
- Default quantity is 0 if not specified
- Default minimum stock level is 10
- Initial status is ACTIVE

### Stock Levels
- **Quantity**: Current physical stock
- **Reserved Quantity**: Stock allocated but not yet shipped
- **Available Quantity**: Quantity - Reserved Quantity (calculated field)
- **Minimum Stock Level**: Threshold for low stock alerts
- **Maximum Stock Level**: Optional upper limit to prevent overstocking
- **Reorder Point**: Trigger level for automatic reordering

### Stock Adjustments
- Can be positive (add stock) or negative (remove stock)
- **Cannot reduce stock below 0**
- **Cannot reduce available quantity below 0** (accounting for reservations)
- All adjustments create transaction records for audit trail
- Requires reference and notes for compliance

### Stock Transfers
- **Source and destination warehouses must be different**
- **Must have sufficient available stock** at source
- Creates two transactions: TRANSFER_OUT and TRANSFER_IN
- Atomic operation (both succeed or both fail)
- If destination inventory doesn't exist, it's created automatically

### Low Stock Detection
- Inventory is flagged as low stock when: `quantity <= minimum_stock_level`
- Low stock items are highlighted for reordering
- Used in inventory reports and alerts

### Overstocking Detection
- Inventory is flagged as overstocked when: `quantity >= maximum_stock_level`
- Only applicable if maximum_stock_level is set
- Used for optimization and space management

---

## Data Model

### Inventory Object Structure

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 100,
  "reserved_quantity": 10,
  "available_quantity": 90,
  "minimum_stock_level": 10,
  "maximum_stock_level": 500,
  "reorder_point": 20,
  "is_low_stock": false,
  "is_overstocked": false,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

### Field Descriptions

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `id` | integer | Auto | Read-only | Unique inventory identifier |
| `product_id` | integer | Yes | > 0, FK to products | Product ID |
| `warehouse_id` | integer | Yes | > 0, FK to warehouses | Warehouse ID |
| `quantity` | integer | Yes | >= 0 | Current stock quantity |
| `reserved_quantity` | integer | Auto | >= 0 | Reserved stock for orders |
| `available_quantity` | integer | Auto | Calculated | Quantity - Reserved Quantity |
| `minimum_stock_level` | integer | Yes | >= 0, default: 10 | Minimum acceptable stock |
| `maximum_stock_level` | integer | No | >= min_stock_level | Maximum desired stock |
| `reorder_point` | integer | No | >= 0 | Reorder trigger level |
| `is_low_stock` | boolean | Auto | Calculated | True if quantity <= min_stock_level |
| `is_overstocked` | boolean | Auto | Calculated | True if quantity >= max_stock_level |
| `status` | string | Auto | Enum | ACTIVE or ARCHIVED |
| `created_at` | datetime | Auto | ISO 8601 | Creation timestamp |
| `updated_at` | datetime | Auto | ISO 8601 | Last update timestamp |
| `archived_at` | datetime | Auto | ISO 8601 | Archival timestamp (null if active) |

---

## Endpoints

### List Inventory

Retrieve a paginated list of all inventory records.

**Endpoint:** `GET /api/v1/inventory`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |
| `include_inactive` | boolean | No | false | Include archived inventory |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/inventory?skip=0&limit=20" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/inventory?skip=0&limit=20');
const data = await response.json();
```

**Success Response (200 OK):**

```json
{
  "total": 250,
  "items": [
    {
      "id": 1,
      "product_id": 1,
      "warehouse_id": 1,
      "quantity": 100,
      "reserved_quantity": 10,
      "available_quantity": 90,
      "minimum_stock_level": 10,
      "maximum_stock_level": 500,
      "reorder_point": 20,
      "is_low_stock": false,
      "is_overstocked": false,
      "status": "ACTIVE",
      "created_at": "2025-12-24T10:30:00Z",
      "updated_at": "2025-12-24T10:30:00Z"
    }
  ],
  "page": 1,
  "page_size": 20
}
```

---

### Get Low Stock Items

Retrieve inventory items with stock below minimum level (requires reordering).

**Endpoint:** `GET /api/v1/inventory/low-stock`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/inventory/low-stock?skip=0&limit=50" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/inventory/low-stock');
const lowStockItems = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 5,
    "product_id": 5,
    "warehouse_id": 1,
    "quantity": 8,
    "reserved_quantity": 2,
    "available_quantity": 6,
    "minimum_stock_level": 10,
    "reorder_point": 20,
    "is_low_stock": true,
    "status": "ACTIVE",
    "created_at": "2025-12-24T10:30:00Z",
    "updated_at": "2025-12-24T15:45:00Z"
  }
]
```

**Use Case:** Display urgent reorder alerts on dashboard, generate purchase orders.

---

### Get Inventory by Product

Retrieve all inventory records for a specific product across all warehouses.

**Endpoint:** `GET /api/v1/inventory/product/{product_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/inventory/product/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/inventory/product/${productId}`);
const productInventory = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "quantity": 100,
    "available_quantity": 90,
    "minimum_stock_level": 10,
    "status": "ACTIVE"
  },
  {
    "id": 2,
    "product_id": 1,
    "warehouse_id": 2,
    "quantity": 75,
    "available_quantity": 70,
    "minimum_stock_level": 10,
    "status": "ACTIVE"
  }
]
```

**Use Case:** Show product availability across all warehouse locations.

---

### Get Inventory by Warehouse

Retrieve all inventory records for a specific warehouse.

**Endpoint:** `GET /api/v1/inventory/warehouse/{warehouse_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/inventory/warehouse/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/inventory/warehouse/${warehouseId}`);
const warehouseInventory = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "quantity": 100,
    "available_quantity": 90,
    "is_low_stock": false,
    "status": "ACTIVE"
  },
  {
    "id": 2,
    "product_id": 2,
    "warehouse_id": 1,
    "quantity": 50,
    "available_quantity": 45,
    "is_low_stock": false,
    "status": "ACTIVE"
  }
]
```

**Use Case:** Display all products stocked in a specific warehouse.

---

### Get Inventory by ID

Retrieve a specific inventory record by its ID.

**Endpoint:** `GET /api/v1/inventory/{inventory_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `inventory_id` | integer | Inventory ID |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/inventory/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const inventoryId = 1;
const response = await fetch(`http://localhost:8000/api/v1/inventory/${inventoryId}`);
const inventory = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 100,
  "reserved_quantity": 10,
  "available_quantity": 90,
  "minimum_stock_level": 10,
  "maximum_stock_level": 500,
  "reorder_point": 20,
  "is_low_stock": false,
  "is_overstocked": false,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Inventory not found | `{"detail": "Inventory with id 999 not found"}` |

---

### Create Inventory

Create a new inventory record for a product at a warehouse.

**Endpoint:** `POST /api/v1/inventory`

**Request Body:**

```json
{
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 100,
  "minimum_stock_level": 10,
  "maximum_stock_level": 500,
  "reorder_point": 20
}
```

**Required Fields:**
- `product_id` (integer, > 0)
- `warehouse_id` (integer, > 0)

**Optional Fields:**
- `quantity` (integer, >= 0, default: 0)
- `minimum_stock_level` (integer, >= 0, default: 10)
- `maximum_stock_level` (integer, >= min_stock_level)
- `reorder_point` (integer, >= 0)

**Example Request:**

```bash
curl -X POST "http://localhost:8000/api/v1/inventory" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "warehouse_id": 1,
    "quantity": 100,
    "minimum_stock_level": 10,
    "maximum_stock_level": 500,
    "reorder_point": 20
  }'
```

```javascript
// JavaScript/TypeScript
const inventoryData = {
  product_id: 1,
  warehouse_id: 1,
  quantity: 100,
  minimum_stock_level: 10,
  maximum_stock_level: 500,
  reorder_point: 20
};

const response = await fetch('http://localhost:8000/api/v1/inventory', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(inventoryData)
});

const createdInventory = await response.json();
```

**Success Response (201 Created):**

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 100,
  "reserved_quantity": 0,
  "available_quantity": 100,
  "minimum_stock_level": 10,
  "maximum_stock_level": 500,
  "reorder_point": 20,
  "is_low_stock": false,
  "is_overstocked": false,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Validation error | `{"detail": "maximum_stock_level must be greater than minimum_stock_level"}` |
| 404 | Product/Warehouse not found | `{"detail": "Product with id 999 not found"}` |
| 409 | Duplicate inventory | `{"detail": "Inventory for product 1 at warehouse 1 already exists"}` |

---

### Update Inventory Settings

Update inventory thresholds and limits (does NOT change quantity).

**Endpoint:** `PUT /api/v1/inventory/{inventory_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `inventory_id` | integer | Inventory ID |

**Request Body:** (All fields optional)

```json
{
  "minimum_stock_level": 15,
  "maximum_stock_level": 600,
  "reorder_point": 25
}
```

**Example Request:**

```bash
curl -X PUT "http://localhost:8000/api/v1/inventory/1" \
  -H "Content-Type: application/json" \
  -d '{
    "minimum_stock_level": 15,
    "reorder_point": 25
  }'
```

```javascript
// JavaScript/TypeScript
const inventoryId = 1;
const settings = {
  minimum_stock_level: 15,
  reorder_point: 25
};

const response = await fetch(`http://localhost:8000/api/v1/inventory/${inventoryId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(settings)
});

const updatedInventory = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 100,
  "minimum_stock_level": 15,
  "reorder_point": 25,
  "status": "ACTIVE",
  "updated_at": "2025-12-24T11:45:00Z"
}
```

**Note:** To change quantity, use the [Adjust Stock](#adjust-stock) endpoint instead.

---

### Adjust Stock

Add or remove stock from inventory (creates audit transaction).

**Endpoint:** `PATCH /api/v1/inventory/{inventory_id}/adjust`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `inventory_id` | integer | Inventory ID |

**Request Body:**

```json
{
  "quantity": 50,
  "reference": "ADJ-2025-001",
  "notes": "Stock correction after physical audit",
  "performed_by": "admin@company.com"
}
```

**Required Fields:**
- `quantity` (integer, positive to add, negative to remove)

**Optional Fields:**
- `reference` (string, 1-100 chars) - Reference number for audit
- `notes` (string) - Reason for adjustment
- `performed_by` (string, 1-100 chars) - User performing adjustment

**Example Request - Add Stock:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/inventory/1/adjust" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 50,
    "reference": "PO-2025-123",
    "notes": "Received purchase order",
    "performed_by": "warehouse.manager@company.com"
  }'
```

**Example Request - Remove Stock:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/inventory/1/adjust" \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": -20,
    "reference": "DMG-2025-045",
    "notes": "Damaged items removed from stock",
    "performed_by": "warehouse.manager@company.com"
  }'
```

```javascript
// JavaScript/TypeScript
const inventoryId = 1;

// Add stock
const addStockAdjustment = {
  quantity: 50,
  reference: 'PO-2025-123',
  notes: 'Received purchase order',
  performed_by: 'warehouse.manager@company.com'
};

const response = await fetch(`http://localhost:8000/api/v1/inventory/${inventoryId}/adjust`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(addStockAdjustment)
});

const updatedInventory = await response.json();

// Remove stock
const removeStockAdjustment = {
  quantity: -20,
  reference: 'DMG-2025-045',
  notes: 'Damaged items',
  performed_by: 'warehouse.manager@company.com'
};
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "quantity": 150,
  "reserved_quantity": 10,
  "available_quantity": 140,
  "minimum_stock_level": 10,
  "is_low_stock": false,
  "status": "ACTIVE",
  "updated_at": "2025-12-24T12:00:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Insufficient stock | `{"detail": "Insufficient stock: available 10, requested 50"}` |
| 404 | Inventory not found | `{"detail": "Inventory with id 999 not found"}` |
| 422 | Invalid quantity | `{"detail": "Cannot reduce stock below 0"}` |

**Business Rule:** Creates transaction record with type ADJUSTMENT for audit trail.

---

### Transfer Stock

Transfer stock between warehouses for the same product.

**Endpoint:** `POST /api/v1/inventory/transfer`

**Request Body:**

```json
{
  "product_id": 1,
  "source_warehouse_id": 1,
  "destination_warehouse_id": 2,
  "quantity": 50,
  "reference": "TRF-2025-001",
  "notes": "Rebalancing stock between Bangalore and Mumbai",
  "performed_by": "logistics@company.com"
}
```

**Required Fields:**
- `product_id` (integer, > 0)
- `source_warehouse_id` (integer, > 0)
- `destination_warehouse_id` (integer, > 0, must differ from source)
- `quantity` (integer, > 0)

**Optional Fields:**
- `reference` (string, 1-100 chars)
- `notes` (string)
- `performed_by` (string, 1-100 chars)

**Example Request:**

```bash
curl -X POST "http://localhost:8000/api/v1/inventory/transfer" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "source_warehouse_id": 1,
    "destination_warehouse_id": 2,
    "quantity": 50,
    "reference": "TRF-2025-001",
    "notes": "Rebalancing stock between warehouses",
    "performed_by": "logistics@company.com"
  }'
```

```javascript
// JavaScript/TypeScript
const transferData = {
  product_id: 1,
  source_warehouse_id: 1,
  destination_warehouse_id: 2,
  quantity: 50,
  reference: 'TRF-2025-001',
  notes: 'Rebalancing stock between Bangalore and Mumbai',
  performed_by: 'logistics@company.com'
};

const response = await fetch('http://localhost:8000/api/v1/inventory/transfer', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(transferData)
});

const result = await response.json();
```

**Success Response (200 OK):**

```json
{
  "message": "Stock transferred successfully",
  "source_inventory": {
    "id": 1,
    "warehouse_id": 1,
    "quantity": 50,
    "available_quantity": 40
  },
  "destination_inventory": {
    "id": 2,
    "warehouse_id": 2,
    "quantity": 125,
    "available_quantity": 120
  },
  "transfer": {
    "product_id": 1,
    "quantity": 50,
    "reference": "TRF-2025-001"
  }
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Same warehouse | `{"detail": "Source and destination warehouses must be different"}` |
| 404 | Product/Warehouse not found | `{"detail": "Product with id 999 not found"}` |
| 422 | Insufficient stock | `{"detail": "Insufficient stock at source warehouse"}` |

**Business Rules:**
- Creates TRANSFER_OUT transaction at source warehouse
- Creates TRANSFER_IN transaction at destination warehouse
- If destination inventory doesn't exist, it's created automatically
- Atomic operation - both transactions succeed or both fail

---

## Workflow Diagrams

### Inventory Creation Workflow

```mermaid
flowchart TD
    A[Start: Create Inventory] --> B{Validate Input}
    B -->|Invalid| C[Return 400 Error]
    B -->|Valid| D{Check Product Exists}
    D -->|Not Found| E[Return 404 Error]
    D -->|Exists| F{Check Warehouse Exists}
    F -->|Not Found| G[Return 404 Error]
    F -->|Exists| H{Check Duplicate}
    H -->|Duplicate| I[Return 409 Conflict]
    H -->|Unique| J[Create Inventory]
    J --> K[Calculate Flags]
    K --> L[Generate Timestamps]
    L --> M[Save to Database]
    M --> N[Return 201 Created]
    
    style A fill:#e1f5ff
    style N fill:#c8e6c9
    style C fill:#ffcdd2
    style E fill:#ffcdd2
    style G fill:#ffcdd2
    style I fill:#ffcdd2
```

### Stock Adjustment Workflow

```mermaid
flowchart TD
    A[Start: Adjust Stock] --> B{Validate Input}
    B -->|Invalid| C[Return 400 Error]
    B -->|Valid| D{Get Inventory}
    D -->|Not Found| E[Return 404 Error]
    D -->|Found| F{Check Quantity}
    F -->|Negative & Insufficient| G[Return 422 Error]
    F -->|Valid| H[Update Quantity]
    H --> I[Create Transaction Record]
    I --> J[Recalculate Flags]
    J --> K[Save Changes]
    K --> L[Return 200 OK]
    
    style A fill:#e1f5ff
    style L fill:#c8e6c9
    style C fill:#ffcdd2
    style E fill:#ffcdd2
    style G fill:#ffcdd2
```

### Stock Transfer Workflow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Inventory Service
    participant Transaction Service
    participant Database
    
    Client->>API: POST /inventory/transfer
    API->>Inventory Service: Validate transfer request
    
    alt Validation Failed
        Inventory Service->>API: Validation Error
        API->>Client: 400 Bad Request
    else Validation Success
        Inventory Service->>Database: Begin Transaction
        
        Inventory Service->>Database: Check source inventory
        alt Insufficient Stock
            Database->>Inventory Service: Not enough stock
            Inventory Service->>Database: Rollback
            Inventory Service->>API: Insufficient Stock
            API->>Client: 422 Unprocessable Entity
        else Sufficient Stock
            Inventory Service->>Database: Reduce source quantity
            Inventory Service->>Database: Increase destination quantity
            Inventory Service->>Transaction Service: Create TRANSFER_OUT
            Inventory Service->>Transaction Service: Create TRANSFER_IN
            Transaction Service->>Database: Save transactions
            Database->>Inventory Service: Commit Transaction
            Inventory Service->>API: Transfer Success
            API->>Client: 200 OK with details
        end
    end
```

### Low Stock Monitoring

```mermaid
flowchart TD
    A[Inventory Record] --> B{Calculate Stock Status}
    B --> C{quantity <= minimum_stock_level?}
    C -->|Yes| D[Set is_low_stock = true]
    C -->|No| E[Set is_low_stock = false]
    
    B --> F{maximum_stock_level set?}
    F -->|Yes| G{quantity >= maximum_stock_level?}
    F -->|No| H[Set is_overstocked = false]
    G -->|Yes| I[Set is_overstocked = true]
    G -->|No| J[Set is_overstocked = false]
    
    D --> K[Trigger Low Stock Alert]
    I --> L[Trigger Overstock Alert]
    E --> M[Normal Status]
    J --> M
    H --> M
    
    K --> N[Include in Low Stock Report]
    L --> O[Include in Overstock Report]
    M --> P[Regular Monitoring]
    
    style D fill:#ffcdd2
    style I fill:#fff9c4
    style E fill:#c8e6c9
```

---

## Frontend Implementation Examples

### Complete Inventory Management Service

```javascript
// inventory.service.js
class InventoryService {
  constructor(baseUrl = 'http://localhost:8000/api/v1') {
    this.baseUrl = baseUrl;
  }

  async listInventory(skip = 0, limit = 20, includeInactive = false) {
    const response = await fetch(
      `${this.baseUrl}/inventory?skip=${skip}&limit=${limit}&include_inactive=${includeInactive}`
    );
    if (!response.ok) throw new Error('Failed to fetch inventory');
    return response.json();
  }

  async getLowStockItems(skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/inventory/low-stock?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch low stock items');
    return response.json();
  }

  async getInventoryByProduct(productId, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/inventory/product/${productId}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch product inventory');
    return response.json();
  }

  async getInventoryByWarehouse(warehouseId, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/inventory/warehouse/${warehouseId}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch warehouse inventory');
    return response.json();
  }

  async getInventory(inventoryId) {
    const response = await fetch(`${this.baseUrl}/inventory/${inventoryId}`);
    if (!response.ok) {
      if (response.status === 404) throw new Error('Inventory not found');
      throw new Error('Failed to fetch inventory');
    }
    return response.json();
  }

  async createInventory(inventoryData) {
    const response = await fetch(`${this.baseUrl}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inventoryData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create inventory');
    }
    
    return response.json();
  }

  async updateSettings(inventoryId, settings) {
    const response = await fetch(`${this.baseUrl}/inventory/${inventoryId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update settings');
    }
    
    return response.json();
  }

  async adjustStock(inventoryId, adjustment) {
    const response = await fetch(`${this.baseUrl}/inventory/${inventoryId}/adjust`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adjustment)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to adjust stock');
    }
    
    return response.json();
  }

  async transferStock(transferData) {
    const response = await fetch(`${this.baseUrl}/inventory/transfer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transferData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to transfer stock');
    }
    
    return response.json();
  }
}

// Usage Examples
const inventoryService = new InventoryService();

// Get low stock items for dashboard alert
const lowStockItems = await inventoryService.getLowStockItems();
console.log(`${lowStockItems.length} items need reordering`);

// Check product availability across warehouses
const productInventory = await inventoryService.getInventoryByProduct(1);
const totalAvailable = productInventory.reduce(
  (sum, inv) => sum + inv.available_quantity, 0
);
console.log(`Total available: ${totalAvailable} units`);

// Receive stock from purchase order
const receivedStock = await inventoryService.adjustStock(1, {
  quantity: 100,
  reference: 'PO-2025-123',
  notes: 'Received from supplier',
  performed_by: 'warehouse.manager@company.com'
});

// Transfer stock between warehouses
const transfer = await inventoryService.transferStock({
  product_id: 1,
  source_warehouse_id: 1,
  destination_warehouse_id: 2,
  quantity: 50,
  reference: 'TRF-2025-001',
  notes: 'Rebalancing inventory',
  performed_by: 'logistics@company.com'
});

console.log(`Transferred ${transfer.transfer.quantity} units`);
```

---

## Testing Checklist

- [ ] List inventory with default pagination
- [ ] List inventory with custom pagination
- [ ] Get low stock items
- [ ] Get inventory by product ID
- [ ] Get inventory by warehouse ID
- [ ] Get inventory by valid ID
- [ ] Get inventory by invalid ID (404)
- [ ] Create inventory with all fields
- [ ] Create inventory with required fields only
- [ ] Create inventory for non-existent product (404)
- [ ] Create inventory for non-existent warehouse (404)
- [ ] Create duplicate inventory (409)
- [ ] Create with max_stock < min_stock (400)
- [ ] Update inventory settings
- [ ] Adjust stock - add positive quantity
- [ ] Adjust stock - remove negative quantity
- [ ] Adjust stock - insufficient quantity (422)
- [ ] Transfer stock between warehouses
- [ ] Transfer to same warehouse (400)
- [ ] Transfer with insufficient stock (422)
- [ ] Transfer to non-existent warehouse (404)

---

**Previous:** [Warehouses API](./02-warehouses-api.md) | **Next:** [Transactions API](./04-transactions-api.md)
