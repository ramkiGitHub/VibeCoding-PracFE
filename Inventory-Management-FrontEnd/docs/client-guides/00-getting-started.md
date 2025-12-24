# Getting Started - Inventory Management API

## Overview

This documentation provides comprehensive guidance for frontend developers to integrate with the Inventory Management Service backend API. The API follows RESTful principles and returns JSON-formatted responses.

**Version:** 2.0.0  
**Last Updated:** December 24, 2025

---

## Documentation Index

### Quick Start
- **[Getting Started](./00-getting-started.md)** ⭐ You are here - Base URL, authentication, pagination, error handling

### API Endpoints (45+ endpoints total)
1. **[Products API](./01-products-api.md)** - Product catalog management
   - 11 endpoints: List, search, get by SKU/ID, create, update, archive, activate, deactivate, categories, manufacturers
   
2. **[Warehouses API](./02-warehouses-api.md)** - Warehouse location management
   - 10 endpoints: List, get cities, get by code/city/ID, create, update, archive, activate, deactivate
   
3. **[Inventory API](./03-inventory-api.md)** - Stock level management
   - 9 endpoints: List, low stock, by product/warehouse/ID, create, update settings, adjust stock, transfer stock
   
4. **[Transactions API](./04-transactions-api.md)** - Audit trail and transaction history
   - 9 endpoints: List with filters, summary, transfers, by product/warehouse/type/reference/date-range, by ID
   
5. **[Reports & Analytics API](./05-reports-api.md)** - Reporting with Excel/PDF export
   - 6 endpoints: Stock levels, inventory movements, warehouse utilization, product performance, analytics dashboard, quick stats

### Technical Reference
- **[Error Handling & Data Modeling](./06-error-handling-data-modeling.md)** - Complete guide to error handling patterns, HTTP status codes, validation rules, and data models

### What's Included in Each Guide
✅ Complete endpoint specifications  
✅ Request/response examples (JSON)  
✅ cURL and JavaScript/TypeScript code examples  
✅ Mermaid workflow diagrams  
✅ Complete JavaScript service class implementations  
✅ Comprehensive error handling  
✅ Business rules and validation requirements  
✅ Testing checklists  

---

## Table of Contents

- [Base URL](#base-url)
- [Authentication](#authentication)
- [Request/Response Format](#requestresponse-format)
- [Pagination](#pagination)
- [Error Handling](#error-handling)
- [HTTP Status Codes](#http-status-codes)
- [Common Headers](#common-headers)
- [Rate Limiting](#rate-limiting)

---

## Base URL

### Development Environment
```
http://localhost:8000/api/v1
```

### Production Environment
```
https://api.yourdomain.com/api/v1
```

**Note:** All API endpoints documented in this guide should be prefixed with the base URL.

---

## Authentication

> **⚠️ PLACEHOLDER**: Authentication is not currently implemented. This section will be updated when authentication is added.

**Future Implementation:**
- Bearer Token authentication
- JWT-based tokens
- Token refresh mechanism

**Header Format (Future):**
```
Authorization: Bearer <token>
```

---

## Request/Response Format

### Content Type

All requests and responses use JSON format:

**Request Header:**
```
Content-Type: application/json
```

**Response Header:**
```
Content-Type: application/json
```

### Request Example

```bash
curl -X POST http://localhost:8000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "LAPTOP-DELL-001",
    "name": "Dell Latitude 5420",
    "category": "Laptops",
    "price": 75000.00
  }'
```

### Response Example

```json
{
  "id": 1,
  "sku": "LAPTOP-DELL-001",
  "name": "Dell Latitude 5420",
  "category": "Laptops",
  "price": 75000.00,
  "is_active": true,
  "created_at": "2025-12-24T10:30:00Z",
  "updated_at": "2025-12-24T10:30:00Z"
}
```

---

## Pagination

List endpoints support pagination using `skip` and `limit` query parameters.

### Parameters

| Parameter | Type | Required | Default | Range | Description |
|-----------|------|----------|---------|-------|-------------|
| `skip` | integer | No | 0 | >= 0 | Number of records to skip |
| `limit` | integer | No | 100 | 1-1000 | Maximum number of records to return |

### Example Request

```bash
GET /api/v1/products?skip=0&limit=20
```

### Paginated Response Structure

```json
{
  "total": 150,
  "items": [...],
  "page": 1,
  "page_size": 20
}
```

### Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `total` | integer | Total number of records available |
| `items` | array | Array of records for current page |
| `page` | integer | Current page number (1-indexed) |
| `page_size` | integer | Number of records per page |

### Calculating Pages

```javascript
// Calculate total pages
const totalPages = Math.ceil(response.total / response.page_size);

// Calculate skip for next page
const nextPageSkip = response.page * response.page_size;

// Check if there are more pages
const hasNextPage = response.page < totalPages;
```

---

## Error Handling

### Error Response Structure

All errors follow a consistent format:

```json
{
  "detail": "Error message description"
}
```

### Validation Error Response

For request validation errors:

```json
{
  "detail": [
    {
      "loc": ["body", "price"],
      "msg": "ensure this value is greater than 0",
      "type": "value_error"
    }
  ]
}
```

### Common Error Scenarios

#### 1. Resource Not Found
```json
{
  "detail": "Product with id 999 not found"
}
```

#### 2. Duplicate Entry
```json
{
  "detail": "Product with SKU 'LAPTOP-001' already exists"
}
```

#### 3. Invalid Input
```json
{
  "detail": "Invalid quantity: must be greater than 0"
}
```

#### 4. Business Rule Violation
```json
{
  "detail": "Cannot delete product: existing inventory found in warehouse 'Central'"
}
```

---

## HTTP Status Codes

### Success Codes

| Code | Status | Description | Usage |
|------|--------|-------------|-------|
| 200 | OK | Request successful | GET, PUT, PATCH requests |
| 201 | Created | Resource created | POST requests |
| 204 | No Content | Successful deletion | DELETE requests |

### Client Error Codes

| Code | Status | Description | Common Causes |
|------|--------|-------------|---------------|
| 400 | Bad Request | Invalid request format | Validation errors, malformed JSON |
| 404 | Not Found | Resource not found | Invalid ID, deleted resource |
| 409 | Conflict | Duplicate or conflict | Duplicate SKU, concurrent updates |
| 422 | Unprocessable Entity | Business logic violation | Insufficient stock, invalid operation |

### Server Error Codes

| Code | Status | Description | Action |
|------|--------|-------------|--------|
| 500 | Internal Server Error | Server error | Contact backend team |
| 503 | Service Unavailable | Service down | Retry later |

---

## Common Headers

### Request Headers

```
Content-Type: application/json
Accept: application/json
```

### Response Headers

```
Content-Type: application/json
X-Request-ID: unique-request-identifier
```

---

## Rate Limiting

> **⚠️ Note**: Rate limiting is not currently implemented.

**Future Implementation:**
- Rate limit: 1000 requests per hour per client
- Headers will include:
  ```
  X-RateLimit-Limit: 1000
  X-RateLimit-Remaining: 950
  X-RateLimit-Reset: 1640345400
  ```

---

## Query Parameters

### Common Filters

Many list endpoints support these common filters:

| Parameter | Type | Description |
|-----------|------|-------------|
| `include_inactive` | boolean | Include inactive/deleted records (default: false) |
| `search` / `q` | string | Search query for name/SKU/description |

### Date Filters

Date/time values should be in ISO 8601 format:

```
YYYY-MM-DDTHH:MM:SSZ
```

**Example:**
```
2025-12-24T10:30:00Z
```

---

## Response Time Expectations

| Operation | Expected Response Time |
|-----------|----------------------|
| Simple GET | < 100ms |
| List with pagination | < 200ms |
| POST/PUT/PATCH | < 300ms |
| DELETE | < 200ms |
| Reports | < 2s |
| Export (Excel/PDF) | < 5s |

---

## API Modules

The API is organized into the following modules:

1. **[Products API](./01-products-api.md)** - Product catalog management
2. **[Warehouses API](./02-warehouses-api.md)** - Warehouse location management
3. **[Inventory API](./03-inventory-api.md)** - Stock level management
4. **[Transactions API](./04-transactions-api.md)** - Inventory movement tracking
5. **[Reports API](./05-reports-api.md)** - Analytics and reporting

---

## Example: Complete API Call with Error Handling

```javascript
async function createProduct(productData) {
  try {
    const response = await fetch('http://localhost:8000/api/v1/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': 'Bearer <token>' // Future implementation
      },
      body: JSON.stringify(productData)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Request failed');
    }

    const data = await response.json();
    return { success: true, data };

  } catch (error) {
    console.error('API Error:', error);
    return { success: false, error: error.message };
  }
}

// Usage
const result = await createProduct({
  sku: 'LAPTOP-DELL-001',
  name: 'Dell Latitude 5420',
  category: 'Laptops',
  price: 75000.00
});

if (result.success) {
  console.log('Product created:', result.data);
} else {
  console.error('Failed to create product:', result.error);
}
```

---

## Support & Contact

For technical support or API questions:

- **Backend Team Lead:** [Contact Information]
- **API Documentation:** This guide
- **Issue Tracker:** [Link to issue tracker]
- **Slack Channel:** #api-support

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 2.0.0 | 2025-12-24 | Initial client documentation |

---

**Next:** [Products API Documentation](./01-products-api.md)
