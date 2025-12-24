# Products API Documentation

## Overview

The Products API manages the product catalog, including creation, updates, searches, and archival operations. Products are the core entities that are tracked across warehouses in the inventory system.

**Base Path:** `/api/v1/products`

---

## Table of Contents

- [Business Rules](#business-rules)
- [Data Model](#data-model)
- [Endpoints](#endpoints)
  - [List Products](#list-products)
  - [Search Products](#search-products)
  - [Get Categories](#get-categories)
  - [Get Manufacturers](#get-manufacturers)
  - [Get Product by SKU](#get-product-by-sku)
  - [Get Product by ID](#get-product-by-id)
  - [Create Product](#create-product)
  - [Update Product](#update-product)
  - [Archive Product](#archive-product)
  - [Activate Product](#activate-product)
  - [Deactivate Product](#deactivate-product)
- [Workflow Diagrams](#workflow-diagrams)

---

## Business Rules

### Product Creation
- **SKU must be unique** across all products (active and archived)
- **Price must be greater than 0**
- **Category is required** for product organization
- Products are created in `ACTIVE` status by default

### Product Updates
- Cannot change SKU after creation (SKU is immutable)
- All fields except SKU can be updated
- Updates maintain audit trail with `updated_at` timestamp

### Product Status
- **ACTIVE**: Product is available for inventory operations
- **INACTIVE**: Product is temporarily unavailable but not deleted
- **ARCHIVED**: Product is soft-deleted (hidden from normal queries)

### Product Deletion
- Cannot permanently delete products with existing inventory
- Use **Archive** instead of delete for data integrity
- Archived products can be reactivated if needed

### Product Search
- Search is case-insensitive
- Searches across: SKU, name, and description fields
- Supports filtering by category and manufacturer

---

## Data Model

### Product Object Structure

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "description": "14-inch business laptop with Intel i5-1135G7, 16GB RAM, 512GB SSD",
  "category": "Laptops",
  "subcategory": "Business Laptops",
  "manufacturer": "Dell",
  "model_number": "LAT5420",
  "price": 75000.00,
  "specifications": "{\"CPU\": \"Intel i5-1135G7\", \"RAM\": \"16GB DDR4\", \"Storage\": \"512GB SSD\"}",
  "weight": 1.5,
  "dimensions": "32 x 21 x 1.8",
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

### Field Descriptions

| Field | Type | Required | Constraints | Description |
|-------|------|----------|-------------|-------------|
| `id` | integer | Auto | Read-only | Unique product identifier |
| `sku` | string | Yes | 1-50 chars, unique | Stock Keeping Unit |
| `name` | string | Yes | 1-200 chars | Product name |
| `description` | string | No | Text | Detailed product description |
| `category` | string | Yes | 1-100 chars | Product category |
| `subcategory` | string | No | 1-100 chars | Product subcategory |
| `manufacturer` | string | No | 1-100 chars | Manufacturer/brand name |
| `model_number` | string | No | 1-100 chars | Model number |
| `price` | decimal | Yes | > 0 | Product price in INR |
| `specifications` | string | No | JSON or text | Technical specifications |
| `weight` | decimal | No | >= 0 | Weight in kilograms |
| `dimensions` | string | No | 1-100 chars | Dimensions (L x W x H in cm) |
| `status` | string | Auto | Enum | ACTIVE, INACTIVE, or ARCHIVED |
| `created_at` | datetime | Auto | ISO 8601 | Creation timestamp |
| `updated_at` | datetime | Auto | ISO 8601 | Last update timestamp |
| `archived_at` | datetime | Auto | ISO 8601 | Archival timestamp (null if not archived) |

---

## Endpoints

### List Products

Retrieve a paginated list of products.

**Endpoint:** `GET /api/v1/products`

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `skip` | integer | No | 0 | Number of records to skip |
| `limit` | integer | No | 100 | Max records to return (1-1000) |
| `include_inactive` | boolean | No | false | Include inactive/archived products |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products?skip=0&limit=20&include_inactive=false" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/products?skip=0&limit=20');
const data = await response.json();
```

**Success Response (200 OK):**

```json
{
  "total": 150,
  "items": [
    {
      "id": 1,
      "sku": "LAPTOP-DELL-5420",
      "name": "Dell Latitude 5420",
      "description": "14-inch business laptop",
      "category": "Laptops",
      "subcategory": "Business Laptops",
      "manufacturer": "Dell",
      "model_number": "LAT5420",
      "price": 75000.00,
      "specifications": "{\"CPU\": \"Intel i5-1135G7\"}",
      "weight": 1.5,
      "dimensions": "32 x 21 x 1.8",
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

### Search Products

Search products by name, SKU, or description.

**Endpoint:** `GET /api/v1/products/search`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Search term (min 1 char) |
| `category` | string | No | Filter by category |
| `manufacturer` | string | No | Filter by manufacturer |
| `skip` | integer | No | Pagination skip (default: 0) |
| `limit` | integer | No | Pagination limit (default: 100) |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products/search?q=dell&category=Laptops" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const searchTerm = 'dell';
const category = 'Laptops';
const response = await fetch(
  `http://localhost:8000/api/v1/products/search?q=${encodeURIComponent(searchTerm)}&category=${encodeURIComponent(category)}`
);
const products = await response.json();
```

**Success Response (200 OK):**

```json
[
  {
    "id": 1,
    "sku": "LAPTOP-DELL-5420",
    "name": "Dell Latitude 5420",
    "category": "Laptops",
    "manufacturer": "Dell",
    "price": 75000.00,
    "status": "ACTIVE",
    "created_at": "2025-12-24T10:30:00Z",
    "updated_at": "2025-12-24T10:30:00Z"
  }
]
```

**Error Responses:**

| Status | Description |
|--------|-------------|
| 400 | Missing or invalid search term |

---

### Get Categories

Retrieve all unique product categories.

**Endpoint:** `GET /api/v1/products/categories`

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products/categories" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/products/categories');
const categories = await response.json();
```

**Success Response (200 OK):**

```json
[
  "Laptops",
  "Monitors",
  "Accessories",
  "Keyboards",
  "Mice"
]
```

---

### Get Manufacturers

Retrieve all unique product manufacturers.

**Endpoint:** `GET /api/v1/products/manufacturers`

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products/manufacturers" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const response = await fetch('http://localhost:8000/api/v1/products/manufacturers');
const manufacturers = await response.json();
```

**Success Response (200 OK):**

```json
[
  "Dell",
  "HP",
  "Lenovo",
  "Logitech",
  "Samsung"
]
```

---

### Get Product by SKU

Retrieve a specific product by its SKU.

**Endpoint:** `GET /api/v1/products/sku/{sku}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `sku` | string | Product SKU |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products/sku/LAPTOP-DELL-5420" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const sku = 'LAPTOP-DELL-5420';
const response = await fetch(`http://localhost:8000/api/v1/products/sku/${encodeURIComponent(sku)}`);
const product = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "description": "14-inch business laptop",
  "category": "Laptops",
  "manufacturer": "Dell",
  "price": 75000.00,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Product not found | `{"detail": "Product with SKU 'INVALID-SKU' not found"}` |

---

### Get Product by ID

Retrieve a specific product by its ID.

**Endpoint:** `GET /api/v1/products/{product_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Example Request:**

```bash
curl -X GET "http://localhost:8000/api/v1/products/1" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/products/${productId}`);
const product = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "description": "14-inch business laptop",
  "category": "Laptops",
  "manufacturer": "Dell",
  "price": 75000.00,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Product not found | `{"detail": "Product with id 999 not found"}` |

---

### Create Product

Create a new product in the catalog.

**Endpoint:** `POST /api/v1/products`

**Request Body:**

```json
{
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "description": "14-inch business laptop with Intel i5-1135G7, 16GB RAM, 512GB SSD",
  "category": "Laptops",
  "subcategory": "Business Laptops",
  "manufacturer": "Dell",
  "model_number": "LAT5420",
  "price": 75000.00,
  "specifications": "{\"CPU\": \"Intel i5-1135G7\", \"RAM\": \"16GB DDR4\", \"Storage\": \"512GB SSD\"}",
  "weight": 1.5,
  "dimensions": "32 x 21 x 1.8"
}
```

**Required Fields:**
- `sku` (string, 1-50 chars, unique)
- `name` (string, 1-200 chars)
- `category` (string, 1-100 chars)
- `price` (decimal, > 0)

**Example Request:**

```bash
curl -X POST "http://localhost:8000/api/v1/products" \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "LAPTOP-DELL-5420",
    "name": "Dell Latitude 5420",
    "category": "Laptops",
    "price": 75000.00
  }'
```

```javascript
// JavaScript/TypeScript
const productData = {
  sku: 'LAPTOP-DELL-5420',
  name: 'Dell Latitude 5420',
  description: '14-inch business laptop',
  category: 'Laptops',
  manufacturer: 'Dell',
  price: 75000.00
};

const response = await fetch('http://localhost:8000/api/v1/products', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(productData)
});

const createdProduct = await response.json();
```

**Success Response (201 Created):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "description": "14-inch business laptop",
  "category": "Laptops",
  "manufacturer": "Dell",
  "price": 75000.00,
  "status": "ACTIVE",
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z",
  "archived_at": null
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Validation error | `{"detail": [{"loc": ["body", "price"], "msg": "ensure this value is greater than 0"}]}` |
| 409 | Duplicate SKU | `{"detail": "Product with SKU 'LAPTOP-DELL-5420' already exists"}` |

---

### Update Product

Update an existing product (full or partial update).

**Endpoint:** `PUT /api/v1/products/{product_id}` or `PATCH /api/v1/products/{product_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Request Body:** (All fields optional for updates)

```json
{
  "name": "Dell Latitude 5420 - Updated",
  "price": 72000.00,
  "description": "Updated description"
}
```

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/products/1" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 72000.00,
    "description": "Updated price and description"
  }'
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const updates = {
  price: 72000.00,
  description: 'Updated price and description'
};

const response = await fetch(`http://localhost:8000/api/v1/products/${productId}`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(updates)
});

const updatedProduct = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420 - Updated",
  "price": 72000.00,
  "description": "Updated price and description",
  "status": "ACTIVE",
  "updated_at": "2025-12-24T11:45:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 400 | Validation error | `{"detail": "Invalid field value"}` |
| 404 | Product not found | `{"detail": "Product with id 999 not found"}` |

**Note:** SKU cannot be changed after creation.

---

### Archive Product

Archive a product (soft delete). Archived products are hidden from normal queries but remain in the database for historical data integrity.

**Endpoint:** `PATCH /api/v1/products/{product_id}/archive`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/products/1/archive" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/products/${productId}/archive`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const archivedProduct = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "status": "ARCHIVED",
  "archived_at": "2025-12-24T12:00:00Z",
  "updated_at": "2025-12-24T12:00:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Product not found | `{"detail": "Product with id 999 not found"}` |
| 400 | Already archived | `{"detail": "Product is already archived"}` |

---

### Activate Product

Reactivate an archived or inactive product.

**Endpoint:** `PATCH /api/v1/products/{product_id}/activate`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/products/1/activate" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/products/${productId}/activate`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const activatedProduct = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "status": "ACTIVE",
  "archived_at": null,
  "updated_at": "2025-12-24T12:15:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Product not found | `{"detail": "Product with id 999 not found"}` |
| 400 | Already active | `{"detail": "Product is already active"}` |

---

### Deactivate Product

Temporarily deactivate a product without archiving.

**Endpoint:** `PATCH /api/v1/products/{product_id}/deactivate`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `product_id` | integer | Product ID |

**Example Request:**

```bash
curl -X PATCH "http://localhost:8000/api/v1/products/1/deactivate" \
  -H "Content-Type: application/json"
```

```javascript
// JavaScript/TypeScript
const productId = 1;
const response = await fetch(`http://localhost:8000/api/v1/products/${productId}/deactivate`, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' }
});

const deactivatedProduct = await response.json();
```

**Success Response (200 OK):**

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-5420",
  "name": "Dell Latitude 5420",
  "status": "INACTIVE",
  "updated_at": "2025-12-24T12:30:00Z"
}
```

**Error Responses:**

| Status | Description | Example |
|--------|-------------|---------|
| 404 | Product not found | `{"detail": "Product with id 999 not found"}` |
| 400 | Already inactive | `{"detail": "Product is already inactive"}` |

---

## Workflow Diagrams

### Product Creation Workflow

```mermaid
flowchart TD
    A[Start: Create Product] --> B{Validate Input}
    B -->|Invalid| C[Return 400 Error]
    B -->|Valid| D{Check SKU Unique}
    D -->|Duplicate| E[Return 409 Conflict]
    D -->|Unique| F[Create Product]
    F --> G[Set Status = ACTIVE]
    G --> H[Generate Timestamps]
    H --> I[Save to Database]
    I --> J[Return 201 Created]
    
    style A fill:#e1f5ff
    style J fill:#c8e6c9
    style C fill:#ffcdd2
    style E fill:#ffcdd2
```

### Product Search Workflow

```mermaid
flowchart TD
    A[Start: Search Products] --> B[Receive Search Term]
    B --> C{Apply Filters}
    C -->|Category Filter| D[Filter by Category]
    C -->|Manufacturer Filter| E[Filter by Manufacturer]
    C -->|No Filters| F[Search All]
    D --> G[Search SKU, Name, Description]
    E --> G
    F --> G
    G --> H{Results Found?}
    H -->|Yes| I[Apply Pagination]
    H -->|No| J[Return Empty Array]
    I --> K[Return 200 OK with Results]
    
    style A fill:#e1f5ff
    style K fill:#c8e6c9
    style J fill:#fff9c4
```

### Product Lifecycle Management

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Create Product
    ACTIVE --> INACTIVE: Deactivate
    INACTIVE --> ACTIVE: Activate
    ACTIVE --> ARCHIVED: Archive
    ARCHIVED --> ACTIVE: Activate
    INACTIVE --> ARCHIVED: Archive
    ARCHIVED --> [*]: Permanent Delete (Admin Only)
    
    note right of ACTIVE
        Product is available
        for inventory operations
    end note
    
    note right of INACTIVE
        Product is temporarily
        unavailable
    end note
    
    note right of ARCHIVED
        Product is soft-deleted
        (hidden from queries)
    end note
```

### Product Update Workflow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Validation
    participant Database
    
    Client->>API: PATCH /products/{id}
    API->>Validation: Validate Input
    alt Invalid Input
        Validation->>API: Validation Error
        API->>Client: 400 Bad Request
    else Valid Input
        Validation->>API: Input Valid
        API->>Database: Check Product Exists
        alt Product Not Found
            Database->>API: Not Found
            API->>Client: 404 Not Found
        else Product Found
            Database->>API: Product Exists
            API->>Database: Update Product
            Database->>API: Updated Product
            API->>Client: 200 OK with Updated Product
        end
    end
```

---

## Frontend Implementation Examples

### Complete Product Management Component

```javascript
// products.service.js
class ProductsService {
  constructor(baseUrl = 'http://localhost:8000/api/v1') {
    this.baseUrl = baseUrl;
  }

  async listProducts(skip = 0, limit = 20, includeInactive = false) {
    const response = await fetch(
      `${this.baseUrl}/products?skip=${skip}&limit=${limit}&include_inactive=${includeInactive}`
    );
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  }

  async searchProducts(query, category = null, manufacturer = null) {
    let url = `${this.baseUrl}/products/search?q=${encodeURIComponent(query)}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    if (manufacturer) url += `&manufacturer=${encodeURIComponent(manufacturer)}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Search failed');
    return response.json();
  }

  async getProduct(productId) {
    const response = await fetch(`${this.baseUrl}/products/${productId}`);
    if (!response.ok) {
      if (response.status === 404) throw new Error('Product not found');
      throw new Error('Failed to fetch product');
    }
    return response.json();
  }

  async createProduct(productData) {
    const response = await fetch(`${this.baseUrl}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create product');
    }
    
    return response.json();
  }

  async updateProduct(productId, updates) {
    const response = await fetch(`${this.baseUrl}/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update product');
    }
    
    return response.json();
  }

  async archiveProduct(productId) {
    const response = await fetch(`${this.baseUrl}/products/${productId}/archive`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to archive product');
    }
    
    return response.json();
  }

  async getCategories() {
    const response = await fetch(`${this.baseUrl}/products/categories`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  }

  async getManufacturers() {
    const response = await fetch(`${this.baseUrl}/products/manufacturers`);
    if (!response.ok) throw new Error('Failed to fetch manufacturers');
    return response.json();
  }
}

// Usage Example
const productsService = new ProductsService();

// List products with pagination
const productList = await productsService.listProducts(0, 20);
console.log(`Total products: ${productList.total}`);
console.log(`Showing page ${productList.page} of ${Math.ceil(productList.total / productList.page_size)}`);

// Search products
const searchResults = await productsService.searchProducts('dell', 'Laptops');

// Create new product
const newProduct = await productsService.createProduct({
  sku: 'LAPTOP-HP-001',
  name: 'HP EliteBook 840',
  category: 'Laptops',
  manufacturer: 'HP',
  price: 85000.00
});
```

---

## Testing Checklist

- [ ] List products with default pagination
- [ ] List products with custom pagination
- [ ] List products including inactive
- [ ] Search products by term
- [ ] Search products with category filter
- [ ] Search products with manufacturer filter
- [ ] Get product by valid ID
- [ ] Get product by invalid ID (404)
- [ ] Get product by SKU
- [ ] Create product with all fields
- [ ] Create product with required fields only
- [ ] Create product with duplicate SKU (409)
- [ ] Create product with invalid price (400)
- [ ] Update product name
- [ ] Update product price
- [ ] Update multiple fields
- [ ] Archive active product
- [ ] Activate archived product
- [ ] Deactivate active product
- [ ] Get all categories
- [ ] Get all manufacturers

---

**Previous:** [Getting Started](./00-getting-started.md) | **Next:** [Warehouses API](./02-warehouses-api.md)
