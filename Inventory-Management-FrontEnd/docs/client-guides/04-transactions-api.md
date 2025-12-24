# Transactions API Documentation

## Overview

The Transactions API provides complete audit trail and history of all inventory movements. Every stock adjustment, transfer, purchase, sale, and other inventory operation creates a transaction record for compliance, tracking, and reporting purposes.

**Base Path:** `/api/v1/transactions`

---

## Table of Contents

- [Business Rules](#business-rules)
- [Transaction Types](#transaction-types)
- [Data Model](#data-model)
- [Endpoints](#endpoints)
  - [List Transactions](#list-transactions)
  - [Get Transaction Summary](#get-transaction-summary)
  - [Get Transfer Transactions](#get-transfer-transactions)
  - [Get Transactions by Product](#get-transactions-by-product)
  - [Get Transactions by Warehouse](#get-transactions-by-warehouse)
  - [Get Transactions by Type](#get-transactions-by-type)
  - [Get Transactions by Reference](#get-transactions-by-reference)
  - [Get Transactions by Date Range](#get-transactions-by-date-range)
  - [Get Transaction by ID](#get-transaction-by-id)
- [Workflow Diagrams](#workflow-diagrams)

---

## Business Rules

### Transaction Creation
- **Transactions are immutable** - once created, they cannot be modified or deleted
- Every inventory operation creates one or more transaction records
- Transactions maintain complete audit trail with timestamps and user information
- All transactions are in `ACTIVE` status (no archival)

### Transaction Types
Transactions are categorized by type for different inventory operations:
- **PURCHASE**: Stock received from suppliers/vendors
- **SALE**: Stock sold to customers
- **ADJUSTMENT**: Manual stock corrections (positive or negative)
- **TRANSFER_IN**: Stock received from another warehouse
- **TRANSFER_OUT**: Stock sent to another warehouse
- **RETURN**: Stock returned from customers
- **DAMAGE**: Stock removed due to damage/loss

### Audit Trail
- `previous_quantity`: Stock level before transaction
- `new_quantity`: Stock level after transaction
- `reference`: External reference number (PO, SO, Transfer ID)
- `notes`: Human-readable description
- `performed_by`: User who executed the transaction
- `created_at`: Exact timestamp of transaction

### Transaction Pairing
- **Stock transfers create TWO transactions**:
  - TRANSFER_OUT at source warehouse (reduces stock)
  - TRANSFER_IN at destination warehouse (increases stock)
- Both transactions share the same `reference` for correlation

---

## Transaction Types

### Available Transaction Types

| Type | Code | Description | Impact |
|------|------|-------------|--------|
| Purchase | `PURCHASE` | Stock received from supplier | Increases stock |
| Sale | `SALE` | Stock sold to customer | Decreases stock |
| Adjustment | `ADJUSTMENT` | Manual correction (audit, damage) | Can increase or decrease |
| Transfer In | `TRANSFER_IN` | Stock received from another warehouse | Increases stock |
| Transfer Out | `TRANSFER_OUT` | Stock sent to another warehouse | Decreases stock |
| Return | `RETURN` | Customer return | Increases stock |
| Damage | `DAMAGE` | Damaged/lost stock | Decreases stock |

---

## Data Model

### Transaction Object Structure

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "transaction_type": "PURCHASE",
  "quantity": 100,
  "destination_warehouse_id": null,
  "reference": "PO-2025-001",
  "notes": "Purchase from Vendor ABC Ltd",
  "performed_by": "procurement@company.com",
  "previous_quantity": 50,
  "new_quantity": 150,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

### Field Descriptions

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `id` | integer | Auto | Read-only | Unique transaction identifier |
| `product_id` | integer | Yes | > 0, FK to products | Product involved in transaction |
| `warehouse_id` | integer | Yes | > 0, FK to warehouses | Warehouse where transaction occurred |
| `transaction_type` | string | Yes | Enum | Type of transaction (see Transaction Types) |
| `quantity` | integer | Yes | > 0 | Quantity involved in transaction |
| `destination_warehouse_id` | integer | No | > 0, FK to warehouses | Destination for transfers (TRANSFER_OUT only) |
| `reference` | string | No | 1-100 chars | External reference (PO, SO, Transfer ID) |
| `notes` | string | No | Text | Transaction description/reason |
| `performed_by` | string | No | 1-100 chars | User who performed transaction |
| `previous_quantity` | integer | No | >= 0 | Stock quantity before transaction |
| `new_quantity` | integer | No | >= 0 | Stock quantity after transaction |
| `status` | string | Auto | Always ACTIVE | Transaction status |
| `created_at` | datetime | Auto | ISO 8601 | Transaction timestamp |
| `updated_at` | datetime | Auto | ISO 8601 | Last update timestamp |

---

## Endpoints

### List Transactions

Retrieve paginated list of transactions with optional filters.

**Endpoint:** `GET /api/v1/transactions`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |
| `start_date` | datetime | No | - | Filter by start date (ISO 8601) |
| `end_date` | datetime | No | - | Filter by end date (ISO 8601) |
| `transaction_type` | string | No | - | Filter by transaction type |
| `product_id` | integer | No | - | Filter by product ID |
| `warehouse_id` | integer | No | - | Filter by warehouse ID |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions?skip=0&limit=20&transaction_type=PURCHASE" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const filters = {
  skip: 0,
  limit: 20,
  transaction_type: 'PURCHASE',
  start_date: '2025-12-01T00:00:00Z',
  end_date: '2025-12-24T23:59:59Z'
};

const queryString = new URLSearchParams(filters).toString();
const response = await fetch(`http://localhost:8000/api/v1/transactions?${queryString}`);
const data = await response.json();
```

**Success Response (200 OK):**

```json
{
  "total": 500,
  "items": [
    {
      "id": 1,
      "product_id": 1,
      "warehouse_id": 1,
      "transaction_type": "PURCHASE",
      "quantity": 100,
      "reference": "PO-2025-001",
      "notes": "Purchase from Vendor ABC",
      "performed_by": "procurement@company.com",
      "previous_quantity": 50,
      "new_quantity": 150,
      "status": "ACTIVE",
      "created_at": "2025-12-24T10:30:00Z"
    }
  ],
  "page": 1,
  "page_size": 20
}
```

**Sorting:** Transactions are always returned in descending order by `created_at` (newest first).

---

### Get Transaction Summary

Get aggregated statistics for transactions within a time period.

**Endpoint:** `GET /api/v1/transactions/summary`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `product_id` | integer | No | Filter by product ID |
| `warehouse_id` | integer | No | Filter by warehouse ID |
| `start_date` | datetime | No | Start date (ISO 8601) |
| `end_date` | datetime | No | End date (ISO 8601) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/summary?start_date=2025-12-01T00:00:00Z&end_date=2025-12-24T23:59:59Z" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const startDate = '2025-12-01T00:00:00Z';
const endDate = '2025-12-24T23:59:59Z';
const response = await fetch(
  `http://localhost:8000/api/v1/transactions/summary?start_date=${startDate}&end_date=${endDate}`
);
const summary = await response.json();
```

**Success Response (200 OK):**

```json
{
  "total_transactions": 250,
  "total_quantity_moved": 5000,
  "by_type": {
    "PURCHASE": 80,
    "SALE": 60,
    "TRANSFER_IN": 40,
    "TRANSFER_OUT": 40,
    "ADJUSTMENT": 20,
    "RETURN": 8,
    "DAMAGE": 2
  },
  "date_range": {
    "start_date": "2025-12-01T00:00:00Z",
    "end_date": "2025-12-24T23:59:59Z"
  }
}
```

**Use Case:** Display transaction statistics on dashboard, generate activity reports.

---

### Get Transfer Transactions

Retrieve all transfer transactions (both TRANSFER_IN and TRANSFER_OUT).

**Endpoint:** `GET /api/v1/transactions/transfers`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/transfers?skip=0&limit=50" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/transactions/transfers?skip=0&limit=50');
const transfers = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 10,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "TRANSFER_OUT",
    "quantity": 50,
    "destination_warehouse_id": 2,
    "reference": "TRF-2025-001",
    "notes": "Rebalancing stock",
    "performed_by": "logistics@company.com",
    "created_at": "2025-12-24T11:00:00Z"
  },
  {
    "id": 11,
    "product_id": 1,
    "warehouse_id": 2,
    "transaction_type": "TRANSFER_IN",
    "quantity": 50,
    "reference": "TRF-2025-001",
    "notes": "Rebalancing stock",
    "performed_by": "logistics@company.com",
    "created_at": "2025-12-24T11:00:00Z"
  }
]
```

**Use Case:** Track inter-warehouse transfers, verify paired TRANSFER_OUT/TRANSFER_IN records.

---

### Get Transactions by Product

Retrieve all transactions for a specific product.

**Endpoint:** `GET /api/v1/transactions/product/{product_id}`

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
curl -X GET "http://localhost:8000/api/v1/transactions/product/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/transactions/product/${productId}`);
const transactions = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "PURCHASE",
    "quantity": 100,
    "reference": "PO-2025-001",
    "created_at": "2025-12-24T10:30:00Z"
  },
  {
    "id": 5,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "SALE",
    "quantity": 20,
    "reference": "SO-2025-045",
    "created_at": "2025-12-24T14:15:00Z"
  }
]
```

**Use Case:** View complete transaction history for a product across all warehouses.

---

### Get Transactions by Warehouse

Retrieve all transactions for a specific warehouse.

**Endpoint:** `GET /api/v1/transactions/warehouse/{warehouse_id}`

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
curl -X GET "http://localhost:8000/api/v1/transactions/warehouse/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const warehouseId = 1;
const response = await fetch(`http://localhost:8000/api/v1/transactions/warehouse/${warehouseId}`);
const transactions = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "PURCHASE",
    "quantity": 100,
    "reference": "PO-2025-001",
    "created_at": "2025-12-24T10:30:00Z"
  }
]
```

**Use Case:** Track all activity at a specific warehouse location.

---

### Get Transactions by Type

Retrieve transactions filtered by transaction type.

**Endpoint:** `GET /api/v1/transactions/type/{transaction_type}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `transaction_type` | string | Transaction type (PURCHASE, SALE, ADJUSTMENT, etc.) |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/type/PURCHASE" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const transactionType = 'PURCHASE';
const response = await fetch(`http://localhost:8000/api/v1/transactions/type/${transactionType}`);
const purchases = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "PURCHASE",
    "quantity": 100,
    "reference": "PO-2025-001",
    "created_at": "2025-12-24T10:30:00Z"
  }
]
```

**Use Case:** Filter transactions by operation type for specific reports (all purchases, all sales, etc.).

---

### Get Transactions by Reference

Retrieve transactions by reference number.

**Endpoint:** `GET /api/v1/transactions/reference/{reference}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `reference` | string | Reference number (PO, SO, Transfer ID) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/reference/TRF-2025-001" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const reference = 'TRF-2025-001';
const response = await fetch(
  `http://localhost:8000/api/v1/transactions/reference/${encodeURIComponent(reference)}`
);
const transactions = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 10,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "TRANSFER_OUT",
    "quantity": 50,
    "destination_warehouse_id": 2,
    "reference": "TRF-2025-001",
    "created_at": "2025-12-24T11:00:00Z"
  },
  {
    "id": 11,
    "product_id": 1,
    "warehouse_id": 2,
    "transaction_type": "TRANSFER_IN",
    "quantity": 50,
    "reference": "TRF-2025-001",
    "created_at": "2025-12-24T11:00:00Z"
  }
]
```

**Use Case:** Find all transactions related to a specific purchase order, sales order, or transfer.

---

### Get Transactions by Date Range

Retrieve transactions within a specific date range.

**Endpoint:** `GET /api/v1/transactions/date-range`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `start_date` | datetime | Yes | Start date (ISO 8601) |
| `end_date` | datetime | Yes | End date (ISO 8601) |
| `skip` | integer | No | Number of records to skip (default: 0) |
| `limit` | integer | No | Max records to return (default: 100) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/date-range?start_date=2025-12-01T00:00:00Z&end_date=2025-12-24T23:59:59Z&skip=0&limit=50" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const startDate = '2025-12-01T00:00:00Z';
const endDate = '2025-12-24T23:59:59Z';
const response = await fetch(
  `http://localhost:8000/api/v1/transactions/date-range?start_date=${startDate}&end_date=${endDate}&limit=50`
);
const transactions = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "product_id": 1,
    "warehouse_id": 1,
    "transaction_type": "PURCHASE",
    "quantity": 100,
    "created_at": "2025-12-15T10:30:00Z"
  }
]
```

**Use Case:** Generate reports for specific time periods (monthly, quarterly, yearly).

---

### Get Transaction by ID

Retrieve a specific transaction with full details.

**Endpoint:** `GET /api/v1/transactions/{transaction_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `transaction_id` | integer | Transaction ID |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/transactions/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const transactionId = 1;
const response = await fetch(`http://localhost:8000/api/v1/transactions/${transactionId}`);
const transaction = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "product_id": 1,
  "warehouse_id": 1,
  "transaction_type": "PURCHASE",
  "quantity": 100,
  "destination_warehouse_id": null,
  "reference": "PO-2025-001",
  "notes": "Purchase from Vendor ABC Ltd",
  "performed_by": "procurement@company.com",
  "previous_quantity": 50,
  "new_quantity": 150,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Transaction not found | `{"detail": "Transaction with id 999 not found"}` |

---

## Workflow Diagrams

### Transaction Creation Flow

```mermaid
flowchart TD
    A[Inventory Operation] --> B{Operation Type}
    B -->|Purchase| C[Create PURCHASE Transaction]
    B -->|Sale| D[Create SALE Transaction]
    B -->|Adjustment| E[Create ADJUSTMENT Transaction]
    B -->|Transfer| F[Create Transfer Transactions]
    B -->|Return| G[Create RETURN Transaction]
    B -->|Damage| H[Create DAMAGE Transaction]
    
    C --> I[Record: Previous Qty, New Qty]
    D --> I
    E --> I
    G --> I
    H --> I
    
    F --> J[Create TRANSFER_OUT at Source]
    F --> K[Create TRANSFER_IN at Destination]
    
    J --> L[Link via Reference]
    K --> L
    
    I --> M[Set Timestamp & User]
    L --> M
    M --> N[Save to Database]
    N --> O[Immutable Record Created]
    
    style A fill:#e1f5ff
    style O fill:#c8e6c9
```

### Transaction Audit Trail

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Inventory Service
    participant Transaction Service
    participant Database
    
    User->>API: Perform Operation (Adjust/Transfer/etc)
    API->>Inventory Service: Execute Operation
    
    Inventory Service->>Database: Get Current Quantity
    Database->>Inventory Service: Return Current Qty (50)
    
    Inventory Service->>Database: Update Quantity (50 → 150)
    
    Inventory Service->>Transaction Service: Create Transaction
    Transaction Service->>Transaction Service: Build Transaction Record
    Note over Transaction Service: Type: PURCHASE<br/>Qty: 100<br/>Previous: 50<br/>New: 150<br/>Reference: PO-2025-001<br/>User: procurement@company.com
    
    Transaction Service->>Database: Save Transaction
    Database->>Transaction Service: Transaction Created
    
    Transaction Service->>Inventory Service: Transaction ID
    Inventory Service->>API: Operation Success
    API->>User: Return Updated Inventory
    
    Note over Database: Immutable audit trail preserved
```

### Transfer Transaction Pairing

```mermaid
flowchart TD
    A[Transfer Stock Request] --> B[Validate Transfer]
    B --> C{Validation OK?}
    C -->|No| D[Return Error]
    C -->|Yes| E[Begin Database Transaction]
    
    E --> F[Reduce Source Quantity]
    F --> G[Increase Destination Quantity]
    
    G --> H[Create TRANSFER_OUT]
    H --> I[Set Source Warehouse]
    I --> J[Set Destination Warehouse ID]
    J --> K[Set Reference: TRF-2025-001]
    
    K --> L[Create TRANSFER_IN]
    L --> M[Set Destination Warehouse]
    M --> N[Set Same Reference: TRF-2025-001]
    
    N --> O{Both Saved?}
    O -->|No| P[Rollback All]
    O -->|Yes| Q[Commit Transaction]
    
    P --> R[Return Error]
    Q --> S[Return Success]
    
    style A fill:#e1f5ff
    style S fill:#c8e6c9
    style D fill:#ffcdd2
    style R fill:#ffcdd2
```

---

## Frontend Implementation Examples

### Complete Transaction Service

```javascript
// transactions.service.js
class TransactionsService {
  constructor(baseUrl = 'http://localhost:8000/api/v1') {
    this.baseUrl = baseUrl;
  }

  async listTransactions(filters = {}) {
    const {
      skip = 0,
      limit = 100,
      start_date,
      end_date,
      transaction_type,
      product_id,
      warehouse_id
    } = filters;
    
    const params = new URLSearchParams({ skip, limit });
    if (start_date) params.append('start_date', start_date);
    if (end_date) params.append('end_date', end_date);
    if (transaction_type) params.append('transaction_type', transaction_type);
    if (product_id) params.append('product_id', product_id);
    if (warehouse_id) params.append('warehouse_id', warehouse_id);
    
    const response = await fetch(`${this.baseUrl}/transactions?${params}`);
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  }

  async getTransactionSummary(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${this.baseUrl}/transactions/summary?${params}`);
    if (!response.ok) throw new Error('Failed to fetch summary');
    return response.json();
  }

  async getTransferTransactions(skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/transactions/transfers?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch transfers');
    return response.json();
  }

  async getTransactionsByProduct(productId, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/transactions/product/${productId}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch product transactions');
    return response.json();
  }

  async getTransactionsByWarehouse(warehouseId, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/transactions/warehouse/${warehouseId}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch warehouse transactions');
    return response.json();
  }

  async getTransactionsByType(transactionType, skip = 0, limit = 100) {
    const response = await fetch(
      `${this.baseUrl}/transactions/type/${transactionType}?skip=${skip}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch transactions by type');
    return response.json();
  }

  async getTransactionsByReference(reference) {
    const response = await fetch(
      `${this.baseUrl}/transactions/reference/${encodeURIComponent(reference)}`
    );
    if (!response.ok) throw new Error('Failed to fetch transactions by reference');
    return response.json();
  }

  async getTransactionsByDateRange(startDate, endDate, skip = 0, limit = 100) {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      skip,
      limit
    });
    const response = await fetch(`${this.baseUrl}/transactions/date-range?${params}`);
    if (!response.ok) throw new Error('Failed to fetch transactions by date range');
    return response.json();
  }

  async getTransaction(transactionId) {
    const response = await fetch(`${this.baseUrl}/transactions/${transactionId}`);
    if (!response.ok) {
      if (response.status === 404) throw new Error('Transaction not found');
      throw new Error('Failed to fetch transaction');
    }
    return response.json();
  }
}

// Usage Examples
const transactionsService = new TransactionsService();

// Get recent transactions
const recentTransactions = await transactionsService.listTransactions({
  skip: 0,
  limit: 20
});

// Get monthly summary
const monthlySummary = await transactionsService.getTransactionSummary({
  start_date: '2025-12-01T00:00:00Z',
  end_date: '2025-12-31T23:59:59Z'
});
console.log(`Total transactions: ${monthlySummary.total_transactions}`);
console.log(`Purchases: ${monthlySummary.by_type.PURCHASE}`);
console.log(`Sales: ${monthlySummary.by_type.SALE}`);

// Track all transfers
const transfers = await transactionsService.getTransferTransactions();
console.log(`Total transfers: ${transfers.length / 2}`); // Each transfer = 2 transactions

// View product history
const productHistory = await transactionsService.getTransactionsByProduct(1);
console.log(`Product has ${productHistory.length} transactions`);

// Find related transactions by reference
const poTransactions = await transactionsService.getTransactionsByReference('PO-2025-001');
console.log(`Found ${poTransactions.length} transactions for PO-2025-001`);
```

---

## Testing Checklist

- [ ] List transactions with default pagination
- [ ] List transactions with filters (type, product, warehouse)
- [ ] List transactions with date range filter
- [ ] Get transaction summary without filters
- [ ] Get transaction summary with filters
- [ ] Get all transfer transactions
- [ ] Get transactions by product ID
- [ ] Get transactions by warehouse ID
- [ ] Get transactions by transaction type
- [ ] Get transactions by reference number
- [ ] Get transactions by date range (required params)
- [ ] Get transaction by valid ID
- [ ] Get transaction by invalid ID (404)
- [ ] Verify TRANSFER_OUT/TRANSFER_IN pairing
- [ ] Verify immutability (no PUT/PATCH/DELETE endpoints)

---

**Previous:** [Inventory API](./03-inventory-api.md) | **Next:** [Reports API](./05-reports-api.md)
