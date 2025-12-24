# Error Handling & Data Modeling Guide

## Overview

This guide provides comprehensive documentation on error handling patterns, HTTP status codes, validation rules, and complete data models for the Inventory Management System. Use this as a reference for implementing robust error handling and understanding the data structures across all API endpoints.

---

## Table of Contents

- [Error Handling](#error-handling)
  - [Error Response Format](#error-response-format)
  - [HTTP Status Codes](#http-status-codes)
  - [Common Error Scenarios](#common-error-scenarios)
  - [Validation Errors](#validation-errors)
  - [Business Rule Violations](#business-rule-violations)
  - [Error Handling Best Practices](#error-handling-best-practices)
- [Data Modeling](#data-modeling)
  - [Entity Relationship Diagram](#entity-relationship-diagram)
  - [Core Entities](#core-entities)
  - [Enumerations](#enumerations)
  - [Data Integrity Rules](#data-integrity-rules)
  - [Field Constraints](#field-constraints)
- [Frontend Integration](#frontend-integration)

---

## Error Handling

### Error Response Format

All API errors follow a consistent JSON structure:

#### Single Error Message

```json
{
  "detail": "Human-readable error message"
}
```

**Example:**
```json
{
  "detail": "Product with id 999 not found"
}
```

#### Validation Errors (Array Format)

```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "Validation error message",
      "type": "error_type"
    }
  ]
}
```

**Example:**
```json
{
  "detail": [
    {
      "loc": ["body", "sku"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "unit_price"],
      "msg": "ensure this value is greater than 0",
      "type": "value_error.number.not_gt"
    }
  ]
}
```

**Validation Error Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `loc` | array | Location of error (e.g., ["body", "field_name"], ["query", "param_name"]) |
| `msg` | string | Human-readable error message |
| `type` | string | Error type classification (e.g., value_error.missing, type_error.integer) |

---

### HTTP Status Codes

#### Success Codes

| Code | Status | Meaning | Use Case |
|------|--------|---------|----------|
| 200 | OK | Request successful | GET, PUT operations |
| 201 | Created | Resource created successfully | POST operations (create) |
| 204 | No Content | Request successful, no content to return | DELETE operations |

**Example 200 OK:**
```json
{
  "id": 1,
  "sku": "PROD-001",
  "name": "Widget A"
}
```

**Example 201 Created:**
```json
{
  "id": 1,
  "sku": "PROD-001",
  "name": "Widget A",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z"
}
```

---

#### Client Error Codes (4xx)

| Code | Status | Meaning | When Used |
|------|--------|---------|-----------|
| 400 | Bad Request | Invalid request parameters or business rule violation | Invalid date range, insufficient stock, etc. |
| 404 | Not Found | Resource doesn't exist | GET/PUT/DELETE on non-existent ID |
| 409 | Conflict | Resource already exists or state conflict | Duplicate SKU, duplicate warehouse code |
| 422 | Unprocessable Entity | Validation errors | Required field missing, wrong data type, constraint violation |

**Example 400 Bad Request (Business Rule):**
```json
{
  "detail": "Insufficient stock. Available: 10, Requested: 50"
}
```

**Example 404 Not Found:**
```json
{
  "detail": "Product with id 999 not found"
}
```

**Example 409 Conflict:**
```json
{
  "detail": "Product with SKU 'PROD-001' already exists"
}
```

**Example 422 Unprocessable Entity:**
```json
{
  "detail": [
    {
      "loc": ["body", "quantity"],
      "msg": "ensure this value is greater than 0",
      "type": "value_error.number.not_gt"
    }
  ]
}
```

---

#### Server Error Codes (5xx)

| Code | Status | Meaning | When Used |
|------|--------|---------|-----------|
| 500 | Internal Server Error | Unexpected server error | Database failure, unhandled exception |
| 503 | Service Unavailable | Service temporarily unavailable | Database down, maintenance mode |

**Example 500 Internal Server Error:**
```json
{
  "detail": "An unexpected error occurred. Please try again later."
}
```

---

### Common Error Scenarios

#### 1. Resource Not Found

**Scenario:** Requesting a non-existent resource by ID

**Status Code:** 404 Not Found

**Response:**
```json
{
  "detail": "Product with id 999 not found"
}
```

**Applies To:**
- GET /api/v1/products/{product_id}
- GET /api/v1/warehouses/{warehouse_id}
- GET /api/v1/inventory/{inventory_id}
- GET /api/v1/transactions/{transaction_id}

**Frontend Handling:**
```javascript
try {
  const product = await productsService.getProduct(999);
} catch (error) {
  if (error.response?.status === 404) {
    alert('Product not found');
    // Redirect to products list
    router.push('/products');
  }
}
```

---

#### 2. Duplicate Resource

**Scenario:** Creating a resource with existing unique identifier

**Status Code:** 409 Conflict

**Response:**
```json
{
  "detail": "Product with SKU 'PROD-001' already exists"
}
```

**Applies To:**
- POST /api/v1/products (duplicate SKU)
- POST /api/v1/warehouses (duplicate code)

**Frontend Handling:**
```javascript
try {
  const product = await productsService.createProduct({
    sku: 'PROD-001',
    name: 'Widget A'
  });
} catch (error) {
  if (error.response?.status === 409) {
    alert('SKU already exists. Please use a different SKU.');
    // Highlight SKU field
    document.getElementById('sku-input').classList.add('error');
  }
}
```

---

#### 3. Validation Errors

**Scenario:** Submitting data that fails validation rules

**Status Code:** 422 Unprocessable Entity

**Response:**
```json
{
  "detail": [
    {
      "loc": ["body", "sku"],
      "msg": "field required",
      "type": "value_error.missing"
    },
    {
      "loc": ["body", "unit_price"],
      "msg": "ensure this value is greater than 0",
      "type": "value_error.number.not_gt"
    },
    {
      "loc": ["body", "email"],
      "msg": "value is not a valid email address",
      "type": "value_error.email"
    }
  ]
}
```

**Frontend Handling:**
```javascript
try {
  const product = await productsService.createProduct(formData);
} catch (error) {
  if (error.response?.status === 422) {
    const errors = error.response.data.detail;
    
    // Display errors for each field
    errors.forEach(err => {
      const fieldName = err.loc[err.loc.length - 1];
      const errorMessage = err.msg;
      
      // Show error message next to field
      const fieldElement = document.getElementById(`${fieldName}-error`);
      if (fieldElement) {
        fieldElement.textContent = errorMessage;
        fieldElement.style.display = 'block';
      }
    });
  }
}
```

---

#### 4. Business Rule Violations

**Scenario:** Operation violates business logic rules

**Status Code:** 400 Bad Request

**Examples:**

**Insufficient Stock:**
```json
{
  "detail": "Insufficient stock. Available: 10, Requested: 50"
}
```

**Invalid Date Range:**
```json
{
  "detail": "end_date must be greater than or equal to start_date"
}
```

**Invalid Status Transition:**
```json
{
  "detail": "Cannot activate a product that is already active"
}
```

**Frontend Handling:**
```javascript
try {
  await inventoryService.adjustStock(productId, warehouseId, {
    quantity: -50,
    type: 'decrease'
  });
} catch (error) {
  if (error.response?.status === 400) {
    const message = error.response.data.detail;
    
    if (message.includes('Insufficient stock')) {
      // Extract available quantity from message
      const match = message.match(/Available: (\d+)/);
      const available = match ? match[1] : 'unknown';
      
      alert(`Not enough stock. Only ${available} units available.`);
      // Update UI to show available quantity
    }
  }
}
```

---

### Validation Errors

#### Common Validation Error Types

| Error Type | Meaning | Example |
|------------|---------|---------|
| `value_error.missing` | Required field not provided | SKU field missing |
| `type_error.integer` | Expected integer, got different type | Passing string for quantity |
| `type_error.float` | Expected float, got different type | Passing string for price |
| `value_error.number.not_gt` | Number not greater than threshold | Quantity must be > 0 |
| `value_error.number.not_ge` | Number not greater than or equal | Price must be >= 0 |
| `value_error.str.max_length` | String exceeds max length | SKU too long (max 50 chars) |
| `value_error.str.min_length` | String below min length | Name too short (min 1 char) |
| `value_error.email` | Invalid email format | Invalid contact email |
| `type_error.enum` | Invalid enum value | Invalid transaction type |
| `value_error.datetime` | Invalid datetime format | Invalid date string |

---

#### Field-Specific Validation Rules

**Products:**

| Field | Constraints | Error Examples |
|-------|-------------|----------------|
| `sku` | Required, 1-50 chars, unique | "field required", "ensure this value has at most 50 characters" |
| `name` | Required, 1-200 chars | "field required", "ensure this value has at least 1 characters" |
| `unit_price` | Required, >= 0 | "field required", "ensure this value is greater than or equal to 0" |
| `category` | Optional, max 100 chars | "ensure this value has at most 100 characters" |
| `manufacturer` | Optional, max 100 chars | "ensure this value has at most 100 characters" |

**Warehouses:**

| Field | Constraints | Error Examples |
|-------|-------------|----------------|
| `code` | Required, 1-50 chars, unique | "field required", "ensure this value has at most 50 characters" |
| `name` | Required, 1-200 chars | "field required" |
| `capacity` | Required, >= 0 | "field required", "ensure this value is greater than or equal to 0" |
| `city` | Required, 1-100 chars | "field required" |
| `contact_email` | Optional, valid email | "value is not a valid email address" |

**Inventory:**

| Field | Constraints | Error Examples |
|-------|-------------|----------------|
| `product_id` | Required, > 0, exists | "field required", "Product with id 999 not found" |
| `warehouse_id` | Required, > 0, exists | "field required", "Warehouse with id 999 not found" |
| `quantity` | Required, >= 0 | "field required", "ensure this value is greater than or equal to 0" |
| `minimum_stock_level` | Optional, >= 0 | "ensure this value is greater than or equal to 0" |
| `maximum_stock_level` | Optional, >= minimum | "maximum_stock_level must be >= minimum_stock_level" |

---

### Business Rule Violations

#### Products

| Rule | Error Message | Status Code |
|------|---------------|-------------|
| Duplicate SKU | "Product with SKU '{sku}' already exists" | 409 |
| Activate already active | "Cannot activate a product that is already active" | 400 |
| Deactivate already inactive | "Cannot deactivate a product that is not active" | 400 |
| Archive already archived | "Product is already archived" | 400 |

---

#### Warehouses

| Rule | Error Message | Status Code |
|------|---------------|-------------|
| Duplicate code | "Warehouse with code '{code}' already exists" | 409 |
| Activate already active | "Cannot activate a warehouse that is already active" | 400 |
| Deactivate already inactive | "Cannot deactivate a warehouse that is not active" | 400 |
| Archive already archived | "Warehouse is already archived" | 400 |

---

#### Inventory

| Rule | Error Message | Status Code |
|------|---------------|-------------|
| Duplicate product-warehouse | "Inventory for this product and warehouse already exists" | 409 |
| Insufficient stock for decrease | "Insufficient stock. Available: {available}, Requested: {requested}" | 400 |
| Invalid transfer (same warehouse) | "Source and destination warehouses cannot be the same" | 400 |
| Insufficient stock for transfer | "Insufficient stock at source warehouse" | 400 |

---

#### Reports

| Rule | Error Message | Status Code |
|------|---------------|-------------|
| Invalid date range | "end_date must be greater than or equal to start_date" | 400 |
| Missing required date range | "start_date and end_date are required for inventory movements report" | 422 |
| Unsupported export format | "PDF format not supported for inventory movements report" | 400 |

---

### Error Handling Best Practices

#### 1. Always Check Response Status

```javascript
async function fetchProduct(productId) {
  try {
    const response = await fetch(`/api/v1/products/${productId}`);
    
    if (!response.ok) {
      // Parse error response
      const error = await response.json();
      throw new Error(error.detail);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch product:', error);
    throw error;
  }
}
```

---

#### 2. Handle Validation Errors Gracefully

```javascript
async function createProduct(formData) {
  try {
    const response = await fetch('/api/v1/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      
      if (response.status === 422) {
        // Handle validation errors
        const errors = error.detail;
        const fieldErrors = {};
        
        errors.forEach(err => {
          const fieldName = err.loc[err.loc.length - 1];
          fieldErrors[fieldName] = err.msg;
        });
        
        throw { type: 'validation', errors: fieldErrors };
      }
      
      throw new Error(error.detail);
    }
    
    return await response.json();
  } catch (error) {
    if (error.type === 'validation') {
      // Display field-specific errors
      Object.keys(error.errors).forEach(field => {
        displayFieldError(field, error.errors[field]);
      });
    } else {
      // Display general error
      displayGeneralError(error.message);
    }
  }
}
```

---

#### 3. Provide User-Friendly Error Messages

```javascript
function getUserFriendlyErrorMessage(error) {
  // Map technical errors to user-friendly messages
  const errorMap = {
    'Product with id': 'The product you are looking for does not exist.',
    'already exists': 'This item already exists in the system.',
    'Insufficient stock': 'Not enough stock available for this operation.',
    'field required': 'Please fill in all required fields.',
    'value is not a valid email': 'Please enter a valid email address.'
  };
  
  for (const [key, message] of Object.entries(errorMap)) {
    if (error.includes(key)) {
      return message;
    }
  }
  
  return 'An error occurred. Please try again.';
}
```

---

#### 4. Implement Retry Logic for Transient Errors

```javascript
async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      
      // Retry on 500 or 503 errors
      if (response.status >= 500) {
        if (i === maxRetries - 1) {
          throw new Error('Service unavailable after multiple retries');
        }
        
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
        continue;
      }
      
      return response;
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }
}
```

---

#### 5. Log Errors for Debugging

```javascript
class ErrorLogger {
  static log(error, context = {}) {
    const errorData = {
      message: error.message,
      status: error.response?.status,
      url: error.config?.url,
      timestamp: new Date().toISOString(),
      ...context
    };
    
    console.error('API Error:', errorData);
    
    // Send to error tracking service (e.g., Sentry)
    if (window.Sentry) {
      window.Sentry.captureException(error, { extra: errorData });
    }
  }
}

// Usage
try {
  await productsService.createProduct(data);
} catch (error) {
  ErrorLogger.log(error, { action: 'create_product', data });
  throw error;
}
```

---

## Data Modeling

### Entity Relationship Diagram

```mermaid
erDiagram
    PRODUCTS ||--o{ INVENTORY : "has stock in"
    WAREHOUSES ||--o{ INVENTORY : "stores"
    PRODUCTS ||--o{ TRANSACTIONS : "involved in"
    WAREHOUSES ||--o{ TRANSACTIONS : "occurs at"
    INVENTORY ||--o{ TRANSACTIONS : "records changes to"
    
    PRODUCTS {
        int id PK
        string sku UK "Unique, 1-50 chars"
        string name "Required, 1-200 chars"
        string description "Optional, text"
        decimal unit_price "Required, >= 0"
        string category "Optional, 1-100 chars"
        string manufacturer "Optional, 1-100 chars"
        enum status "ACTIVE, INACTIVE, ARCHIVED"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }
    
    WAREHOUSES {
        int id PK
        string code UK "Unique, 1-50 chars"
        string name "Required, 1-200 chars"
        string location "Optional, text"
        string city "Required, 1-100 chars"
        int capacity "Required, >= 0"
        string contact_person "Optional, 1-100 chars"
        string contact_email "Optional, valid email"
        string contact_phone "Optional, 1-20 chars"
        enum status "ACTIVE, INACTIVE, ARCHIVED"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }
    
    INVENTORY {
        int id PK
        int product_id FK
        int warehouse_id FK
        int quantity "Required, >= 0"
        int reserved_quantity "Default 0, >= 0"
        int minimum_stock_level "Default 0, >= 0"
        int maximum_stock_level "Optional, >= minimum"
        datetime last_restocked_at
        enum status "ACTIVE, ARCHIVED"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }
    
    TRANSACTIONS {
        int id PK
        int product_id FK
        int warehouse_id FK
        enum transaction_type "PURCHASE, SALE, etc."
        int quantity "Required, > 0"
        int destination_warehouse_id "Optional FK, for transfers"
        string reference "Optional, 1-100 chars"
        text notes "Optional"
        string performed_by "Optional, 1-100 chars"
        int previous_quantity "Auto, >= 0"
        int new_quantity "Auto, >= 0"
        enum status "Always ACTIVE"
        datetime created_at
        datetime updated_at
        datetime archived_at
    }
```

---

### Core Entities

#### 1. Product Entity

**Purpose:** Represents items in the product catalog.

**Attributes:**

```typescript
interface Product {
  id: number;                    // Auto-generated primary key
  sku: string;                   // Unique product identifier (1-50 chars)
  name: string;                  // Product name (1-200 chars)
  description?: string;          // Optional product description
  unit_price: number;            // Price per unit (>= 0)
  category?: string;             // Optional category (1-100 chars)
  manufacturer?: string;         // Optional manufacturer (1-100 chars)
  status: ProductStatus;         // ACTIVE, INACTIVE, or ARCHIVED
  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
  archived_at?: string;          // ISO 8601 datetime (null if not archived)
}
```

**Relationships:**
- One-to-Many with Inventory
- One-to-Many with Transactions

**Business Rules:**
- SKU must be unique across all products
- Cannot have duplicate SKU (even for archived products)
- Status transitions: ACTIVE ↔ INACTIVE → ARCHIVED
- Archived products cannot be reactivated

---

#### 2. Warehouse Entity

**Purpose:** Represents physical storage locations.

**Attributes:**

```typescript
interface Warehouse {
  id: number;                    // Auto-generated primary key
  code: string;                  // Unique warehouse code (1-50 chars)
  name: string;                  // Warehouse name (1-200 chars)
  location?: string;             // Optional detailed location
  city: string;                  // Required city (1-100 chars)
  capacity: number;              // Maximum storage capacity (>= 0)
  contact_person?: string;       // Optional contact name (1-100 chars)
  contact_email?: string;        // Optional valid email
  contact_phone?: string;        // Optional phone (1-20 chars)
  status: WarehouseStatus;       // ACTIVE, INACTIVE, or ARCHIVED
  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
  archived_at?: string;          // ISO 8601 datetime (null if not archived)
}
```

**Relationships:**
- One-to-Many with Inventory
- One-to-Many with Transactions

**Business Rules:**
- Code must be unique across all warehouses
- Cannot have duplicate code (even for archived warehouses)
- Status transitions: ACTIVE ↔ INACTIVE → ARCHIVED
- Archived warehouses cannot be reactivated
- Capacity tracks maximum storage units

---

#### 3. Inventory Entity

**Purpose:** Represents stock levels of products in warehouses.

**Attributes:**

```typescript
interface Inventory {
  id: number;                    // Auto-generated primary key
  product_id: number;            // Foreign key to Products
  warehouse_id: number;          // Foreign key to Warehouses
  quantity: number;              // Current stock quantity (>= 0)
  reserved_quantity: number;     // Reserved/allocated stock (>= 0, default 0)
  minimum_stock_level: number;   // Reorder point (>= 0, default 0)
  maximum_stock_level?: number;  // Optional max level (>= minimum)
  last_restocked_at?: string;    // ISO 8601 datetime
  status: InventoryStatus;       // ACTIVE or ARCHIVED
  created_at: string;            // ISO 8601 datetime
  updated_at: string;            // ISO 8601 datetime
  archived_at?: string;          // ISO 8601 datetime (null if not archived)
}
```

**Computed Fields:**

```typescript
interface InventoryComputed extends Inventory {
  available_quantity: number;    // quantity - reserved_quantity
  is_low_stock: boolean;         // quantity <= minimum_stock_level
}
```

**Relationships:**
- Many-to-One with Product
- Many-to-One with Warehouse
- One-to-Many with Transactions

**Business Rules:**
- One inventory record per product-warehouse combination
- Cannot have duplicate (product_id, warehouse_id) pairs
- quantity must always be >= 0
- reserved_quantity cannot exceed quantity
- maximum_stock_level (if set) must be >= minimum_stock_level
- Available quantity = quantity - reserved_quantity

---

#### 4. Transaction Entity

**Purpose:** Immutable audit trail of all inventory movements.

**Attributes:**

```typescript
interface Transaction {
  id: number;                        // Auto-generated primary key
  product_id: number;                // Foreign key to Products
  warehouse_id: number;              // Foreign key to Warehouses
  transaction_type: TransactionType; // Type of transaction
  quantity: number;                  // Quantity involved (> 0)
  destination_warehouse_id?: number; // Optional FK for transfers
  reference?: string;                // Optional reference (1-100 chars)
  notes?: string;                    // Optional notes
  performed_by?: string;             // User who performed (1-100 chars)
  previous_quantity: number;         // Stock before transaction (>= 0)
  new_quantity: number;              // Stock after transaction (>= 0)
  status: TransactionStatus;         // Always ACTIVE (immutable)
  created_at: string;                // ISO 8601 datetime
  updated_at: string;                // ISO 8601 datetime
  archived_at?: string;              // Always null (no archival)
}
```

**Relationships:**
- Many-to-One with Product
- Many-to-One with Warehouse
- Many-to-One with Inventory (implicit)

**Business Rules:**
- Transactions are immutable (cannot be updated or deleted)
- Always created with status = ACTIVE
- quantity must be > 0
- previous_quantity and new_quantity auto-calculated
- Transfers create TWO transactions (TRANSFER_OUT and TRANSFER_IN)
- Both transfer transactions share same reference number

---

### Enumerations

#### Product Status

```typescript
enum ProductStatus {
  ACTIVE = "ACTIVE",       // Available for use
  INACTIVE = "INACTIVE",   // Temporarily disabled
  ARCHIVED = "ARCHIVED"    // Permanently removed
}
```

**State Transitions:**
```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Create
    ACTIVE --> INACTIVE: Deactivate
    INACTIVE --> ACTIVE: Activate
    ACTIVE --> ARCHIVED: Archive
    INACTIVE --> ARCHIVED: Archive
    ARCHIVED --> [*]
```

---

#### Warehouse Status

```typescript
enum WarehouseStatus {
  ACTIVE = "ACTIVE",       // Operational
  INACTIVE = "INACTIVE",   // Temporarily closed
  ARCHIVED = "ARCHIVED"    // Permanently closed
}
```

**State Transitions:** Same as Product Status

---

#### Inventory Status

```typescript
enum InventoryStatus {
  ACTIVE = "ACTIVE",       // Current stock record
  ARCHIVED = "ARCHIVED"    // Historical record
}
```

---

#### Transaction Type

```typescript
enum TransactionType {
  PURCHASE = "PURCHASE",           // Stock received from supplier
  SALE = "SALE",                   // Stock sold to customer
  ADJUSTMENT = "ADJUSTMENT",       // Manual correction
  TRANSFER_IN = "TRANSFER_IN",     // Stock received from another warehouse
  TRANSFER_OUT = "TRANSFER_OUT",   // Stock sent to another warehouse
  RETURN = "RETURN",               // Returned stock
  DAMAGE = "DAMAGE"                // Damaged/lost stock
}
```

**Stock Impact:**
- **Increase Stock:** PURCHASE, TRANSFER_IN, RETURN (from customer), ADJUSTMENT (positive)
- **Decrease Stock:** SALE, TRANSFER_OUT, RETURN (to supplier), DAMAGE, ADJUSTMENT (negative)

---

#### Transaction Status

```typescript
enum TransactionStatus {
  ACTIVE = "ACTIVE"        // Transactions are always ACTIVE (immutable)
}
```

---

### Data Integrity Rules

#### Foreign Key Constraints

| Entity | Foreign Key | References | Constraint |
|--------|-------------|------------|------------|
| Inventory | `product_id` | Products.id | ON DELETE CASCADE |
| Inventory | `warehouse_id` | Warehouses.id | ON DELETE CASCADE |
| Transactions | `product_id` | Products.id | ON DELETE CASCADE |
| Transactions | `warehouse_id` | Warehouses.id | ON DELETE CASCADE |
| Transactions | `destination_warehouse_id` | Warehouses.id | ON DELETE SET NULL |

**Cascade Behavior:**
- Deleting a Product → Deletes all related Inventory and Transactions
- Deleting a Warehouse → Deletes all related Inventory and Transactions
- Deleting destination warehouse → Sets `destination_warehouse_id` to NULL in Transactions

---

#### Unique Constraints

| Entity | Fields | Constraint |
|--------|--------|------------|
| Products | `sku` | UNIQUE |
| Warehouses | `code` | UNIQUE |
| Inventory | `(product_id, warehouse_id)` | UNIQUE COMPOSITE |

---

#### Check Constraints

| Entity | Field | Constraint |
|--------|-------|------------|
| Products | `unit_price` | >= 0 |
| Warehouses | `capacity` | >= 0 |
| Inventory | `quantity` | >= 0 |
| Inventory | `reserved_quantity` | >= 0 AND <= quantity |
| Inventory | `minimum_stock_level` | >= 0 |
| Inventory | `maximum_stock_level` | >= minimum_stock_level (if not NULL) |
| Transactions | `quantity` | > 0 |
| Transactions | `previous_quantity` | >= 0 |
| Transactions | `new_quantity` | >= 0 |

---

### Field Constraints

#### String Length Constraints

| Entity | Field | Min Length | Max Length |
|--------|-------|------------|------------|
| Products | `sku` | 1 | 50 |
| Products | `name` | 1 | 200 |
| Products | `category` | 1 | 100 |
| Products | `manufacturer` | 1 | 100 |
| Warehouses | `code` | 1 | 50 |
| Warehouses | `name` | 1 | 200 |
| Warehouses | `city` | 1 | 100 |
| Warehouses | `contact_person` | 1 | 100 |
| Warehouses | `contact_phone` | 1 | 20 |
| Transactions | `reference` | 1 | 100 |
| Transactions | `performed_by` | 1 | 100 |

---

#### Numeric Constraints

| Entity | Field | Type | Min | Max | Default |
|--------|-------|------|-----|-----|---------|
| Products | `unit_price` | Decimal(10,2) | 0.00 | 99999999.99 | - |
| Warehouses | `capacity` | Integer | 0 | 2147483647 | - |
| Inventory | `quantity` | Integer | 0 | 2147483647 | 0 |
| Inventory | `reserved_quantity` | Integer | 0 | quantity | 0 |
| Inventory | `minimum_stock_level` | Integer | 0 | 2147483647 | 0 |
| Inventory | `maximum_stock_level` | Integer | minimum | 2147483647 | NULL |
| Transactions | `quantity` | Integer | 1 | 2147483647 | - |
| Transactions | `previous_quantity` | Integer | 0 | 2147483647 | - |
| Transactions | `new_quantity` | Integer | 0 | 2147483647 | - |

---

#### Email Validation

| Entity | Field | Validation |
|--------|-------|------------|
| Warehouses | `contact_email` | Must match email regex: `^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$` |

---

#### DateTime Fields

All datetime fields:
- Stored in UTC
- Format: ISO 8601 (e.g., "2025-12-24T10:30:00Z")
- Auto-generated on create/update

| Entity | Fields |
|--------|--------|
| All | `created_at`, `updated_at`, `archived_at` |
| Inventory | `last_restocked_at` |

---

## Frontend Integration

### Complete Error Handler Class

```javascript
// errorHandler.js
class ErrorHandler {
  /**
   * Handle API errors globally
   */
  static handle(error, context = {}) {
    const status = error.response?.status;
    const errorData = error.response?.data;
    
    console.error('API Error:', {
      status,
      url: error.config?.url,
      method: error.config?.method,
      data: errorData,
      context
    });
    
    switch (status) {
      case 400:
        return this.handleBadRequest(errorData);
      case 404:
        return this.handleNotFound(errorData);
      case 409:
        return this.handleConflict(errorData);
      case 422:
        return this.handleValidationError(errorData);
      case 500:
      case 503:
        return this.handleServerError(errorData);
      default:
        return this.handleUnknownError(error);
    }
  }
  
  static handleBadRequest(errorData) {
    const message = errorData?.detail || 'Invalid request';
    
    // Check for specific business rule violations
    if (message.includes('Insufficient stock')) {
      return {
        type: 'insufficient_stock',
        message: 'Not enough stock available',
        detail: message
      };
    }
    
    if (message.includes('date')) {
      return {
        type: 'invalid_date_range',
        message: 'Invalid date range',
        detail: message
      };
    }
    
    return {
      type: 'business_rule_violation',
      message,
      detail: message
    };
  }
  
  static handleNotFound(errorData) {
    return {
      type: 'not_found',
      message: 'Resource not found',
      detail: errorData?.detail
    };
  }
  
  static handleConflict(errorData) {
    return {
      type: 'conflict',
      message: 'Resource already exists',
      detail: errorData?.detail
    };
  }
  
  static handleValidationError(errorData) {
    const errors = errorData?.detail || [];
    const fieldErrors = {};
    
    if (Array.isArray(errors)) {
      errors.forEach(err => {
        const fieldName = err.loc[err.loc.length - 1];
        fieldErrors[fieldName] = err.msg;
      });
    }
    
    return {
      type: 'validation',
      message: 'Validation failed',
      errors: fieldErrors,
      detail: errors
    };
  }
  
  static handleServerError(errorData) {
    return {
      type: 'server_error',
      message: 'Server error occurred. Please try again later.',
      detail: errorData?.detail
    };
  }
  
  static handleUnknownError(error) {
    return {
      type: 'unknown',
      message: 'An unexpected error occurred',
      detail: error.message
    };
  }
  
  /**
   * Display error to user (customize based on your UI framework)
   */
  static displayError(error) {
    const handled = this.handle(error);
    
    switch (handled.type) {
      case 'validation':
        this.showValidationErrors(handled.errors);
        break;
      case 'not_found':
        this.showNotification('error', 'Resource not found');
        break;
      case 'conflict':
        this.showNotification('warning', handled.detail);
        break;
      default:
        this.showNotification('error', handled.message);
    }
  }
  
  static showValidationErrors(errors) {
    // Display field-specific errors
    Object.keys(errors).forEach(field => {
      const errorElement = document.getElementById(`${field}-error`);
      if (errorElement) {
        errorElement.textContent = errors[field];
        errorElement.style.display = 'block';
      }
    });
  }
  
  static showNotification(type, message) {
    // Implement based on your notification system
    console.log(`[${type.toUpperCase()}] ${message}`);
    alert(message); // Replace with proper notification UI
  }
}

// Usage
import { ErrorHandler } from './errorHandler';

try {
  const product = await productsService.createProduct(data);
} catch (error) {
  ErrorHandler.displayError(error);
}
```

---

### Data Validation Helper

```javascript
// validation.js
class ValidationHelper {
  /**
   * Validate product data before submission
   */
  static validateProduct(product) {
    const errors = {};
    
    if (!product.sku || product.sku.length < 1 || product.sku.length > 50) {
      errors.sku = 'SKU is required and must be 1-50 characters';
    }
    
    if (!product.name || product.name.length < 1 || product.name.length > 200) {
      errors.name = 'Name is required and must be 1-200 characters';
    }
    
    if (product.unit_price === undefined || product.unit_price === null || product.unit_price < 0) {
      errors.unit_price = 'Unit price is required and must be >= 0';
    }
    
    if (product.category && product.category.length > 100) {
      errors.category = 'Category must be at most 100 characters';
    }
    
    if (product.manufacturer && product.manufacturer.length > 100) {
      errors.manufacturer = 'Manufacturer must be at most 100 characters';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
  
  /**
   * Validate warehouse data before submission
   */
  static validateWarehouse(warehouse) {
    const errors = {};
    
    if (!warehouse.code || warehouse.code.length < 1 || warehouse.code.length > 50) {
      errors.code = 'Code is required and must be 1-50 characters';
    }
    
    if (!warehouse.name || warehouse.name.length < 1 || warehouse.name.length > 200) {
      errors.name = 'Name is required and must be 1-200 characters';
    }
    
    if (!warehouse.city || warehouse.city.length < 1 || warehouse.city.length > 100) {
      errors.city = 'City is required and must be 1-100 characters';
    }
    
    if (warehouse.capacity === undefined || warehouse.capacity === null || warehouse.capacity < 0) {
      errors.capacity = 'Capacity is required and must be >= 0';
    }
    
    if (warehouse.contact_email && !this.isValidEmail(warehouse.contact_email)) {
      errors.contact_email = 'Contact email must be a valid email address';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
  
  /**
   * Validate inventory data before submission
   */
  static validateInventory(inventory) {
    const errors = {};
    
    if (!inventory.product_id || inventory.product_id <= 0) {
      errors.product_id = 'Product is required';
    }
    
    if (!inventory.warehouse_id || inventory.warehouse_id <= 0) {
      errors.warehouse_id = 'Warehouse is required';
    }
    
    if (inventory.quantity === undefined || inventory.quantity === null || inventory.quantity < 0) {
      errors.quantity = 'Quantity is required and must be >= 0';
    }
    
    if (inventory.minimum_stock_level !== undefined && inventory.minimum_stock_level < 0) {
      errors.minimum_stock_level = 'Minimum stock level must be >= 0';
    }
    
    if (inventory.maximum_stock_level !== undefined && 
        inventory.minimum_stock_level !== undefined &&
        inventory.maximum_stock_level < inventory.minimum_stock_level) {
      errors.maximum_stock_level = 'Maximum stock level must be >= minimum stock level';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
  
  static isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
    return emailRegex.test(email);
  }
}

// Usage
const validation = ValidationHelper.validateProduct(formData);
if (!validation.isValid) {
  Object.keys(validation.errors).forEach(field => {
    displayFieldError(field, validation.errors[field]);
  });
  return;
}

// Proceed with API call
await productsService.createProduct(formData);
```

---

**Previous:** [Reports API](./05-reports-api.md) | **Home:** [Getting Started](./00-getting-started.md)
