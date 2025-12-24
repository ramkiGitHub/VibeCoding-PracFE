# Warehouses API Documentation

## Overview

The Warehouses API manages warehouse locations where inventory is stored. Each warehouse has a unique code, location details, capacity, and contact information. Warehouses are essential for tracking where products are stored across different geographical locations.

**Base Path:** `/api/v1/warehouses`

---

## Table of Contents

- [Business Rules](#business-rules)
- [Data Model](#data-model)
- [Endpoints](#endpoints)
  - [List Warehouses](#list-warehouses)
  - [Get Cities](#get-cities)
  - [Get Warehouse by Code](#get-warehouse-by-code)
  - [Get Warehouses by City](#get-warehouses-by-city)
  - [Get Warehouse by ID](#get-warehouse-by-id)
  - [Create Warehouse](#create-warehouse)
  - [Update Warehouse](#update-warehouse)
  - [Archive Warehouse](#archive-warehouse)
  - [Activate Warehouse](#activate-warehouse)
  - [Deactivate Warehouse](#deactivate-warehouse)
- [Workflow Diagrams](#workflow-diagrams)

---

## Business Rules

### Warehouse Creation
- **Code must be unique** across all warehouses (active and archived)
- **City is required** for geographical tracking
- Recommended code format: `WH-{CITY}-{NUMBER}` (e.g., WH-BLR-01)
- Warehouses are created in `ACTIVE` status by default

### Warehouse Updates
- Cannot change warehouse code after creation (code is immutable)
- All fields except code can be updated
- Updates maintain audit trail with `updated_at` timestamp

### Warehouse Status
- **ACTIVE**: Warehouse is operational and available for inventory
- **INACTIVE**: Warehouse is temporarily closed but not deleted
- **ARCHIVED**: Warehouse is permanently closed (soft-deleted)

### Warehouse Deletion
- Cannot permanently delete warehouses with existing inventory
- Use **Archive** instead of delete for data integrity
- Archived warehouses can be reactivated if operations resume

### Capacity Management
- Capacity is measured in square feet
- Optional field for tracking warehouse utilization
- Used in reports for warehouse utilization analysis

---

## Data Model

### Warehouse Object Structure

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "city": "Bangalore",
  "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
  "capacity": 75000,
  "contact_person": "Rajesh Kumar",
  "contact_phone": "+91-9876543210",
  "contact_email": "rajesh.kumar@warehouse.com",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

### Field Descriptions

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `id` | integer | Auto | Read-only | Unique warehouse identifier |
| `code` | string | Yes | 1-20 chars, unique | Warehouse code (e.g., WH-BLR-01) |
| `name` | string | Yes | 1-200 chars | Warehouse name |
| `city` | string | Yes | 1-100 chars | City location |
| `address` | string | No | Text | Full warehouse address |
| `capacity` | integer | No | > 0 | Capacity in square feet |
| `contact_person` | string | No | 1-100 chars | Contact person name |
| `contact_phone` | string | No | 1-20 chars | Contact phone number |
| `contact_email` | string | No | Valid email | Contact email address |
| `status` | string | Auto | Enum | ACTIVE, INACTIVE, or ARCHIVED |
| `created_at` | datetime | Auto | ISO 8601 | Creation timestamp |
| `updated_at` | datetime | Auto | ISO 8601 | Last update timestamp |
| `archived_at` | datetime | Auto | ISO 8601 | Archival timestamp (null if not archived) |

---

## Endpoints

### List Warehouses

Retrieve a paginated list of warehouses.

**Endpoint:** `GET /api/v1/warehouses`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |
| `include_inactive` | boolean | No | false | Include inactive/archived warehouses |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/warehouses?skip=0&limit=20" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/warehouses?skip=0&limit=20');
const data = await response.json();
```

**Success Response (200 OK):**

```json
{
  "total": 25,
  "items": [
    {
      "id": 1,
      "code": "WH-BLR-01",
      "name": "Bangalore Main Warehouse",
      "city": "Bangalore",
      "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
      "capacity": 75000,
      "contact_person": "Rajesh Kumar",
      "contact_phone": "+91-9876543210",
      "contact_email": "rajesh.kumar@warehouse.com",
      "status": "ACTIVE",
      "created_at": "2025-12-24T10:30:00Z",
      "updated_at": "2025-12-24T10:30:00Z",
      "archived_at": null
    }
  ],
  "page": 1,
  "page_size": 20
}
```

**Error Responses:**

| Status | Description |
|--------|-------------|
| 400 | Invalid query parameters |

---

### Get Cities

Retrieve all unique cities where warehouses are located.

**Endpoint:** `GET /api/v1/warehouses/cities`

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/warehouses/cities" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/warehouses/cities');
const cities = await response.json();
```

**Success Response (200 OK):**

```json
[
  "Bangalore",
  "Mumbai",
  "New Delhi",
  "Hyderabad",
  "Kolkata",
  "Chennai"
]
```

**Use Case:** Populate dropdown filters for warehouse selection by city.

---

### Get Warehouse by Code

Retrieve a specific warehouse by its code.

**Endpoint:** `GET /api/v1/warehouses/code/{code}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `code` | string | Warehouse code (e.g., WH-BLR-01) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/warehouses/code/WH-BLR-01" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseCode = 'WH-BLR-01';
const response = await fetch(
  `http://localhost:8000/api/v1/warehouses/code/${encodeURIComponent(warehouseCode)}`
);
const warehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "city": "Bangalore",
  "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
  "capacity": 75000,
  "contact_person": "Rajesh Kumar",
  "contact_phone": "+91-9876543210",
  "contact_email": "rajesh.kumar@warehouse.com",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Warehouse not found | `{"detail": "Warehouse with code 'WH-XYZ-99' not found"}` |

---

### Get Warehouses by City

Retrieve warehouses located in a specific city.

**Endpoint:** `GET /api/v1/warehouses/city/{city}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `city` | string | City name |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/warehouses/city/Bangalore?skip=0&limit=10" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const city = 'Bangalore';
const response = await fetch(
  `http://localhost:8000/api/v1/warehouses/city/${encodeURIComponent(city)}?skip=0&limit=10`
);
const warehouses = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "code": "WH-BLR-01",
    "name": "Bangalore Main Warehouse",
    "city": "Bangalore",
    "capacity": 75000,
    "status": "ACTIVE",
    "created_at": "2025-12-24T10:30:00Z",
    "updated_at": "2025-12-24T10:30:00Z"
  },
  {
    "id": 2,
    "code": "WH-BLR-02",
    "name": "Bangalore North Warehouse",
    "city": "Bangalore",
    "capacity": 50000,
    "status": "ACTIVE",
    "created_at": "2025-12-24T11:00:00Z",
    "updated_at": "2025-12-24T11:00:00Z"
  }
]
```

---

### Get Warehouse by ID

Retrieve a specific warehouse by its ID.

**Endpoint:** `GET /api/v1/warehouses/{warehouse_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/warehouses/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/warehouses/${warehouseId}`);
const warehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "city": "Bangalore",
  "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
  "capacity": 75000,
  "contact_person": "Rajesh Kumar",
  "contact_phone": "+91-9876543210",
  "contact_email": "rajesh.kumar@warehouse.com",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Warehouse not found | `{"detail": "Warehouse with id 999 not found"}` |

---

### Create Warehouse

Create a new warehouse location.

**Endpoint:** `POST /api/v1/warehouses`

**Request Body:**

```json
{
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "city": "Bangalore",
  "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
  "capacity": 75000,
  "contact_person": "Rajesh Kumar",
  "contact_phone": "+91-9876543210",
  "contact_email": "rajesh.kumar@warehouse.com"
}
```

**Required Fields:**
- `code` (string, 1-20 chars, unique)
- `name` (string, 1-200 chars)
- `city` (string, 1-100 chars)

**Example Request:**

```bash
curl -X POST "http://localhost:8000/api/v1/warehouses" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "WH-BLR-01",
    "name": "Bangalore Main Warehouse",
    "city": "Bangalore",
    "address": "123 Industrial Area, Whitefield",
    "capacity": 75000
  }'
```

```javascript
// JavaScript/TypeScript
const warehouseData = {
  code: 'WH-BLR-01',
  name: 'Bangalore Main Warehouse',
  city: 'Bangalore',
  address: '123 Industrial Area, Whitefield, Bangalore - 560066',
  capacity: 75000,
  contact_person: 'Rajesh Kumar',
  contact_phone: '+91-9876543210',
  contact_email: 'rajesh.kumar@warehouse.com'
};

const response = await fetch('http://localhost:8000/api/v1/warehouses', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(warehouseData)
});

const createdWarehouse = await response.json();
```

**Success Response (201 Created):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "city": "Bangalore",
  "address": "123 Industrial Area, Whitefield, Bangalore - 560066",
  "capacity": 75000,
  "contact_person": "Rajesh Kumar",
  "contact_phone": "+91-9876543210",
  "contact_email": "rajesh.kumar@warehouse.com",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Validation error | `{"detail": [{"loc": ["body", "capacity"], "msg": "ensure this value is greater than 0"}]}` |
| 409 | Duplicate code | `{"detail": "Warehouse with code 'WH-BLR-01' already exists"}` |

---

### Update Warehouse

Update an existing warehouse (full or partial update).

**Endpoint:** `PUT /api/v1/warehouses/{warehouse_id}` or `PATCH /api/v1/warehouses/{warehouse_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Request Body:** (All fields optional for updates)

```json
{
  "name": "Bangalore Main Warehouse - Expanded",
  "capacity": 100000,
  "contact_phone": "+91-9876543211"
}
```

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/warehouses/1" \
  -H "Content-Type: application/json" \
  -d '{
    "capacity": 100000,
    "contact_phone": "+91-9876543211"
  }'
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const updates = {
  capacity: 100000,
  contact_phone: '+91-9876543211'
};

const response = await fetch(`http://localhost:8000/api/v1/warehouses/${warehouseId}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(updates)
});

const updatedWarehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse - Expanded",
  "capacity": 100000,
  "contact_phone": "+91-9876543211",
  "status": "ACTIVE",
  "updated_at": "2025-12-24T11:45:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Validation error | `{"detail": "Invalid field value"}` |
| 404 | Warehouse not found | `{"detail": "Warehouse with id 999 not found"}` |

**Note:** Warehouse code cannot be changed after creation.

---

### Archive Warehouse

Archive a warehouse (soft delete). Archived warehouses cannot accept new inventory but maintain historical data.

**Endpoint:** `PATCH /api/v1/warehouses/{warehouse_id}/archive`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/warehouses/1/archive" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/warehouses/${warehouseId}/archive`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const archivedWarehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "status": "ARCHIVED",
  "archived_at": "2025-12-24T12:00:00Z",
  "updated_at": "2025-12-24T12:00:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Warehouse not found | `{"detail": "Warehouse with id 999 not found"}` |
| 400 | Already archived | `{"detail": "Warehouse is already archived"}` |

---

### Activate Warehouse

Reactivate an archived or inactive warehouse.

**Endpoint:** `PATCH /api/v1/warehouses/{warehouse_id}/activate`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/warehouses/1/activate" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/warehouses/${warehouseId}/activate`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const activatedWarehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "status": "ACTIVE",
  "archived_at": null,
  "updated_at": "2025-12-24T12:15:00Z"
}
```

---

### Deactivate Warehouse

Temporarily deactivate a warehouse without archiving.

**Endpoint:** `PATCH /api/v1/warehouses/{warehouse_id}/deactivate`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `warehouse_id` | integer | Warehouse ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/warehouses/1/deactivate" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/warehouses/${warehouseId}/deactivate`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const deactivatedWarehouse = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "code": "WH-BLR-01",
  "name": "Bangalore Main Warehouse",
  "status": "INACTIVE",
  "updated_at": "2025-12-24T12:30:00Z"
}
```

---

## Workflow Diagrams

### Warehouse Creation Workflow

```mermaid
flowchart TD
    A[Start: Create Warehouse] --> B{Validate Input}
    B -->|Invalid| C[Return 400 Error]
    B -->|Valid| D{Check Code Unique}
    D -->|Duplicate| E[Return 409 Conflict]
    D -->|Unique| F[Create Warehouse]
    F --> G[Set Status = ACTIVE]
    G --> H[Generate Timestamps]
    H --> I[Save to Database]
    I --> J[Return 201 Created]
    
    style A fill:#e1f5ff
    style J fill:#c8e6c9
    style C fill:#ffcdd2
    style E fill:#ffcdd2
```

### Warehouse Lifecycle Management

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Create Warehouse
    ACTIVE --> INACTIVE: Deactivate
    INACTIVE --> ACTIVE: Activate
    ACTIVE --> ARCHIVED: Archive
    ARCHIVED --> ACTIVE: Activate
    INACTIVE --> ARCHIVED: Archive
    
    note right of ACTIVE
        Warehouse is operational
        and accepts inventory
    end note
    
    note right of INACTIVE
        Warehouse is temporarily
        closed for operations
    end note
    
    note right of ARCHIVED
        Warehouse is permanently
        closed (soft-deleted)
    end note
```

### Warehouse Selection by City

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Database
    
    Client->>API: GET /warehouses/cities
    API->>Database: Fetch distinct cities
    Database->>API: Return city list
    API->>Client: Return cities array
    
    Client->>API: GET /warehouses/city/{city}
    API->>Database: Fetch warehouses by city
    Database->>API: Return warehouses
    API->>Client: Return warehouse list
    
    Client->>Client: Display warehouses for selection
```

---

## Frontend Implementation Examples

### Complete Warehouse Management Service

```javascript
// warehouses.service.js
class WarehousesService {
  constructor(baseUrl = 'http://localhost:8000/api/v1') {
    this.baseUrl = baseUrl;
  }

  async listWarehouses(skip = 0, limit = 20, includeInactive = false) {
    const response = await fetch(
      `${this.baseUrl}/warehouses?skip=${skip}&limit=${limit}&include_inactive=${includeInactive}`
    );
    if (!response.ok) throw new Error('Failed to fetch warehouses');
    return response.json();
  }

  async getCities() {
    const response = await fetch(`${this.baseUrl}/warehouses/cities`);
    if (!response.ok) throw new Error('Failed to fetch cities');
    return response.json();
  }

  async getWarehousesByCity(city, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/warehouses/city/${encodeURIComponent(city)}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch warehouses by city');
    return response.json();
  }

  async getWarehouse(warehouseId) {
    const response = await fetch(`${this.baseUrl}/warehouses/${warehouseId}`);
    if (!response.ok) {
      if (response.status === 404) throw new Error('Warehouse not found');
      throw new Error('Failed to fetch warehouse');
    }
    return response.json();
  }

  async getWarehouseByCode(code) {
    const response = await fetch(
      `${this.baseUrl}/warehouses/code/${encodeURIComponent(code)}`
    );
    if (!response.ok) {
      if (response.status === 404) throw new Error('Warehouse not found');
      throw new Error('Failed to fetch warehouse');
    }
    return response.json();
  }

  async createWarehouse(warehouseData) {
    const response = await fetch(`${this.baseUrl}/warehouses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(warehouseData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create warehouse');
    }
    
    return response.json();
  }

  async updateWarehouse(warehouseId, updates) {
    const response = await fetch(`${this.baseUrl}/warehouses/${warehouseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update warehouse');
    }
    
    return response.json();
  }

  async archiveWarehouse(warehouseId) {
    const response = await fetch(`${this.baseUrl}/warehouses/${warehouseId}/archive`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to archive warehouse');
    }
    
    return response.json();
  }
}

// Usage Examples
const warehousesService = new WarehousesService();

// Get all cities for dropdown
const cities = await warehousesService.getCities();
console.log('Available cities:', cities);

// Get warehouses in a specific city
const bangaloreWarehouses = await warehousesService.getWarehousesByCity('Bangalore');

// Create new warehouse
const newWarehouse = await warehousesService.createWarehouse({
  code: 'WH-BLR-03',
  name: 'Bangalore South Warehouse',
  city: 'Bangalore',
  capacity: 50000
});
```

---

## Testing Checklist

- [ ] List warehouses with default pagination
- [ ] List warehouses with custom pagination
- [ ] List warehouses including inactive
- [ ] Get all cities
- [ ] Get warehouses by city
- [ ] Get warehouse by valid ID
- [ ] Get warehouse by invalid ID (404)
- [ ] Get warehouse by code
- [ ] Get warehouse by invalid code (404)
- [ ] Create warehouse with all fields
- [ ] Create warehouse with required fields only
- [ ] Create warehouse with duplicate code (409)
- [ ] Create warehouse with invalid email (400)
- [ ] Update warehouse name
- [ ] Update warehouse capacity
- [ ] Update multiple fields
- [ ] Archive active warehouse
- [ ] Activate archived warehouse
- [ ] Deactivate active warehouse

---

**Previous:** [Products API](./01-products-api.md) | **Next:** [Inventory API](./03-inventory-api.md)
