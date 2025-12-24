# Phase 6: Transactions Management

## Overview

This phase implements the comprehensive transaction history and audit trail system. Users can view all inventory movements, filter by various criteria, search transactions, view detailed transaction information, and analyze transaction patterns across products and warehouses.

**Estimated Duration:** 8-10 hours

---

## Objectives

- Create transactions listing page with advanced filtering
- Implement transaction search by reference number
- Build transaction details view
- Add date range filtering and reporting
- Display transactions by product, warehouse, and type
- Show transfer transaction pairs
- Implement transaction summary/analytics
- Integrate all Transactions API endpoints

---

## Features to Implement

### 1. Transactions List Page

**Purpose:** Central hub for viewing complete audit trail of all inventory movements.

**Page Layout:**
- Page title: "Transaction History"
- Summary statistics bar (top)
- Advanced filter panel (collapsible)
- Transactions table
- Pagination controls
- Export button (Excel)

**Summary Statistics Bar:**
- Total Transactions count
- Total Quantity Moved (last 30 days)
- Transactions Today count
- Recent Activity indicator
- Grouped by transaction type counts

**Advanced Filter Panel:**

**Date Range Filter:**
- Start Date picker (calendar)
- End Date picker (calendar)
- Quick date presets:
  - Today
  - Last 7 Days
  - Last 30 Days
  - This Month
  - Last Month
  - Custom Range
- Apply and Clear buttons

**Transaction Type Filter:**
- Multi-select dropdown or checkboxes
- Options:
  - PURCHASE
  - SALE
  - ADJUSTMENT
  - TRANSFER_IN
  - TRANSFER_OUT
  - RETURN
  - DAMAGE
- Select All / Clear All options
- Count badge for selected types

**Product Filter:**
- Searchable dropdown
- Autocomplete from products list
- Clear selection button
- Show SKU with product name

**Warehouse Filter:**
- Multi-select dropdown
- All active warehouses
- Clear selection button
- Show warehouse code with name

**Additional Filters:**
- Has Reference: Yes/No/All
- Performed By: User filter (if tracked)

**Transactions Table:**

**Columns:**
- Transaction ID (small, gray)
- Date & Time (sortable, prominent)
- Type Badge (color-coded icon + text)
- Product Name (with SKU below)
- Warehouse Location
- Quantity (with +/- indicator)
- Destination Warehouse (for transfers)
- Reference Number (clickable)
- Performed By
- Actions (View Details)

**Table Features:**
- Default sort: Date descending (newest first)
- Sortable: Date, Type, Quantity
- Color-coded quantity: Green for additions, Red for removals
- Row hover effect
- Click row to view details
- Empty state for no results
- Loading skeleton

**Transaction Type Color Coding:**
- PURCHASE: Green badge
- SALE: Red badge
- ADJUSTMENT: Orange badge
- TRANSFER_IN: Blue badge with arrow down
- TRANSFER_OUT: Purple badge with arrow up
- RETURN: Yellow badge
- DAMAGE: Dark red badge

**Pagination:**
- Server-side pagination (skip/limit)
- Page size options: 10, 25, 50, 100
- Total count display
- Navigation controls
- Jump to page option

### 2. Transaction Details Page/Modal

**Purpose:** View complete information about a single transaction.

**Layout:**
- Modal or full page
- Title: "Transaction Details"
- Transaction ID display
- Status indicator (always ACTIVE)

**Information Sections:**

**Transaction Header:**
- Transaction Type (large badge)
- Date and Time (prominent)
- Transaction ID (with copy button)
- Status: ACTIVE

**Transaction Information:**
- **Product:**
  - Product Name (clickable link to product details)
  - SKU
  - Category
- **Warehouse:**
  - Warehouse Name (clickable link)
  - Warehouse Code
  - City
- **Destination Warehouse:** (for TRANSFER_OUT only)
  - Warehouse Name
  - Warehouse Code
  - City

**Quantity Information:**
- Quantity: Large number with +/- indicator
- Previous Quantity: Before transaction
- New Quantity: After transaction
- Impact: Clear visual (arrow showing change)

**Reference Information:**
- Reference Number: Displayed prominently
- Notes: Full text, formatted
- Performed By: Username or email
- Timestamp: Full ISO format

**Related Transactions:**
- For TRANSFER_OUT: Show paired TRANSFER_IN transaction
- For TRANSFER_IN: Show paired TRANSFER_OUT transaction
- Link to view paired transaction
- Visual indicator of paired transactions

**Actions:**
- View Product Details button
- View Warehouse Details button
- View Related Transactions button
- Print/Export button (optional)
- Close button

### 3. Transactions by Product View

**Purpose:** See all transactions affecting a specific product.

**Access:**
- From product details page
- Filter by product in main transactions page
- Direct link with product ID parameter

**Display:**
- Product header: Name, SKU, Current Total Stock
- Transactions table filtered to product
- All warehouses shown
- Summary: Total added, Total removed, Net change
- Timeline visualization (optional)

**Filters:**
- Date range
- Transaction type
- Warehouse (which warehouse for the product)

**Summary Card:**
- Total Purchases
- Total Sales
- Total Transfers In/Out
- Net Stock Change
- Date range for summary

### 4. Transactions by Warehouse View

**Purpose:** See all transactions at a specific warehouse location.

**Access:**
- From warehouse details page
- Filter by warehouse in main transactions page
- Direct link with warehouse ID parameter

**Display:**
- Warehouse header: Name, Code, City
- Transactions table filtered to warehouse
- All products shown
- Summary: Total items in, Total items out, Net change

**Filters:**
- Date range
- Transaction type
- Product (which product at the warehouse)

**Summary Card:**
- Total Received (PURCHASE, TRANSFER_IN, RETURN)
- Total Shipped (SALE, TRANSFER_OUT, DAMAGE)
- Net Stock Change
- Most Active Product
- Date range for summary

### 5. Transactions by Type View

**Purpose:** View all transactions of a specific type.

**Access:**
- Click transaction type badge in filters
- Direct navigation with type parameter
- Analytics dashboard links

**Display:**
- Type header with icon and description
- Transactions table filtered to type
- Type-specific columns (e.g., destination for transfers)
- Summary statistics for type

**Transaction Type Pages:**

**PURCHASE Transactions:**
- Focus: Supplier purchases, stock additions
- Show: Supplier reference, PO numbers
- Summary: Total purchased, Total value

**SALE Transactions:**
- Focus: Customer sales, stock reductions
- Show: Sales order references
- Summary: Total sold, Total value

**TRANSFER Transactions:**
- Show both IN and OUT
- Group by reference number (paired transactions)
- Visual flow diagram: Source → Destination
- Summary: Total transfers, Most common routes

**ADJUSTMENT Transactions:**
- Focus: Corrections and audits
- Show: Adjustment reasons in notes
- Summary: Total adjustments, Net impact

**DAMAGE/RETURN Transactions:**
- Focus: Returns and damaged goods
- Show: Detailed notes about damage/return
- Summary: Total losses/returns

### 6. Search Transactions by Reference

**Purpose:** Find all transactions related to a specific order or reference number.

**Search Interface:**
- Search bar with placeholder: "Enter reference number (PO, SO, Transfer ID)"
- Search button
- Clear button
- Recent searches dropdown (localStorage)

**Search Results:**
- All transactions matching reference
- Grouped display if multiple transactions
- Highlight reference number in results
- Show relationship (e.g., related transfers)

**Use Cases:**
- Track purchase order fulfillment
- Trace stock transfer chain
- Audit specific orders
- Investigate discrepancies

### 7. Date Range Transactions

**Purpose:** View transactions within a specific time period.

**Date Range Interface:**
- Start date picker
- End date picker
- Quick presets (Today, Week, Month, Custom)
- Apply button

**Display:**
- Transactions within date range
- Grouped by date (collapsible groups):
  - Today
  - Yesterday
  - This Week
  - Earlier
- Summary statistics for period
- Day-by-day breakdown (optional)

**Export Options:**
- Export filtered results to Excel
- PDF report generation
- Date range included in filename

### 8. Transfer Transactions View

**Purpose:** Dedicated view for stock transfers between warehouses.

**Display Layout:**
- Title: "Stock Transfers"
- Transfer pairs grouped together
- Visual flow: Source → Destination
- Both TRANSFER_OUT and TRANSFER_IN shown

**Transfer Card:**
- Reference Number (prominent)
- Date and Time
- Product Name and SKU
- Source Warehouse → Destination Warehouse
- Quantity Transferred
- Performed By
- Status: Completed (both transactions exist)
- View Details button

**Filters:**
- Date range
- Product
- Source warehouse
- Destination warehouse
- Transfer route (specific warehouse pairs)

**Summary Statistics:**
- Total Transfers count
- Total Quantity Transferred
- Most Active Route (warehouse pair)
- Most Transferred Product

### 9. Transaction Summary/Analytics

**Purpose:** Aggregated statistics and insights from transaction data.

**Endpoint:** GET /transactions/summary

**Display Metrics:**

**Overall Summary:**
- Total Transactions (all time or filtered period)
- Total Quantity Moved (sum of all quantities)
- Breakdown by Transaction Type:
  - Count per type
  - Quantity per type
  - Percentage distribution

**Charts:**
- Pie chart: Transactions by Type
- Bar chart: Transaction Volume by Type
- Line chart: Daily Transaction Count (last 30 days)
- Stacked bar: Additions vs Removals over time

**Top Lists:**
- Top 10 Most Active Products (by transaction count)
- Top 10 Most Active Warehouses
- Top 10 Users (by performed_by)

**Trend Analysis:**
- Daily average transactions
- Peak transaction times/dates
- Growth trends

**Filters for Summary:**
- Date range
- Product filter
- Warehouse filter
- Transaction type filter

---

## API Endpoints Integration

### 1. List All Transactions
- **Endpoint:** GET /api/v1/transactions
- **Query Params:** skip, limit, start_date, end_date, transaction_type, product_id, warehouse_id
- **Purpose:** Main transactions list with filters

### 2. Get Transaction Summary
- **Endpoint:** GET /api/v1/transactions/summary
- **Query Params:** product_id, warehouse_id, start_date, end_date
- **Purpose:** Aggregated statistics

### 3. Get Transfer Transactions
- **Endpoint:** GET /api/v1/transactions/transfers
- **Query Params:** skip, limit
- **Purpose:** All transfer transactions (IN and OUT)

### 4. Get Transactions by Product
- **Endpoint:** GET /api/v1/transactions/product/{product_id}
- **Query Params:** skip, limit
- **Purpose:** Product transaction history

### 5. Get Transactions by Warehouse
- **Endpoint:** GET /api/v1/transactions/warehouse/{warehouse_id}
- **Query Params:** skip, limit
- **Purpose:** Warehouse transaction history

### 6. Get Transactions by Type
- **Endpoint:** GET /api/v1/transactions/type/{transaction_type}
- **Query Params:** skip, limit
- **Purpose:** Filtered by transaction type

### 7. Get Transactions by Reference
- **Endpoint:** GET /api/v1/transactions/reference/{reference}
- **Purpose:** Find by reference number

### 8. Get Transactions by Date Range
- **Endpoint:** GET /api/v1/transactions/date-range
- **Query Params:** start_date, end_date, skip, limit
- **Purpose:** Filtered by date range

### 9. Get Transaction by ID
- **Endpoint:** GET /api/v1/transactions/{transaction_id}
- **Purpose:** Single transaction details

---

## Validation Rules

### Date Range Validation
- **Start Date:** Required if using date filter
- **End Date:** Required if using date filter
- **Rule:** End date must be >= Start date
- **Format:** ISO 8601 (YYYY-MM-DDTHH:mm:ss)
- **Errors:**
  - "Start date is required"
  - "End date is required"
  - "End date must be after or equal to start date"
  - "Invalid date format"

### Reference Number Search
- **Length:** 1-100 characters
- **Format:** Alphanumeric, hyphens allowed
- **Error:** "Invalid reference format"

### Pagination Validation
- **Skip:** >= 0
- **Limit:** 1-1000
- **Default:** skip=0, limit=100

---

## User Workflows

### Workflow 1: View All Transactions

**Steps:**
1. User clicks Transactions in sidebar
2. Navigate to transactions list page
3. Load summary statistics
4. Fetch transactions from API (default: newest first)
5. Display in table
6. User can scroll, paginate, or filter

### Workflow 2: Filter Transactions by Date Range

**Steps:**
1. User on transactions page
2. User clicks date range filter
3. User selects start date from picker
4. User selects end date from picker
5. OR user clicks quick preset (Last 7 Days)
6. User clicks Apply Filters
7. API call with date parameters
8. Table updates with filtered results
9. Display: "Showing transactions from {start} to {end}"
10. User can clear filters to reset

### Workflow 3: Filter by Transaction Type

**Steps:**
1. User expands filter panel
2. User selects transaction types (checkboxes)
3. Examples: PURCHASE, SALE, TRANSFER_IN
4. User clicks Apply Filters
5. API call with transaction_type parameter
6. Table shows only selected types
7. Type badges highlighted in results
8. Clear filters to show all types

### Workflow 4: Search by Reference Number

**Steps:**
1. User on transactions page
2. User enters reference in search bar
3. Example: "PO-2025-001"
4. User clicks Search or presses Enter
5. API call to reference endpoint
6. Display matching transactions
7. Highlight reference in results
8. If no results: "No transactions found for reference: {ref}"
9. User can clear search

### Workflow 5: View Transaction Details

**Steps:**
1. User clicks transaction row or View button
2. Display transaction details modal
3. Show all transaction information
4. For transfers, show paired transaction link
5. User can click links to related entities
6. User can close modal or navigate to related pages

### Workflow 6: View Product Transaction History

**Steps:**
1. User on product details page
2. User clicks Transactions tab
3. Fetch transactions for product
4. Display filtered to product
5. Show summary: Total added, Total removed
6. User can filter by date or type
7. User can view specific transaction details

### Workflow 7: View Warehouse Transaction History

**Steps:**
1. User on warehouse details page
2. User clicks Activity or Transactions tab
3. Fetch transactions for warehouse
4. Display filtered to warehouse
5. Show summary: Total in, Total out
6. Group by date or type
7. User can navigate to transaction details

### Workflow 8: View Transfer Transactions

**Steps:**
1. User clicks Transfers filter or navigates to transfers page
2. Fetch transfer transactions from API
3. Group paired transactions (TRANSFER_OUT + TRANSFER_IN)
4. Display with visual flow diagram
5. Show reference linking pairs
6. User can click to view details of each transaction
7. Summary shows transfer statistics

### Workflow 9: Export Transactions

**Steps:**
1. User applies desired filters (date, type, etc.)
2. User clicks Export button
3. Display export options (Excel/PDF)
4. User selects format
5. Generate export in backend or download directly
6. File downloads with descriptive name
7. Success toast: "Transactions exported successfully"

### Workflow 10: View Transaction Summary

**Steps:**
1. User navigates to Transaction Summary/Analytics
2. Fetch summary data from API
3. Display aggregated statistics
4. Show charts for visual analysis
5. User can filter summary by date range or entities
6. Charts update based on filters
7. User can drill down into specific transaction types

---

## Testing Checklist

### Transactions List Testing
- [ ] List page loads successfully
- [ ] Default sort is newest first
- [ ] All columns display correctly
- [ ] Transaction type badges show correct colors
- [ ] Quantity indicators (+ / -) correct
- [ ] Pagination works
- [ ] Empty state displays
- [ ] Loading skeleton shows

### Filtering Testing
- [ ] Date range picker functional
- [ ] Start and end date validation works
- [ ] Quick date presets work (Today, Last 7 Days, etc.)
- [ ] Transaction type filter applies correctly
- [ ] Product filter works
- [ ] Warehouse filter works
- [ ] Multiple filters combine (AND logic)
- [ ] Clear filters resets view
- [ ] Filter state persists during pagination

### Transaction Details Testing
- [ ] Details modal/page opens
- [ ] All transaction info displays
- [ ] Product link navigates correctly
- [ ] Warehouse link navigates correctly
- [ ] Paired transfer transactions shown
- [ ] Reference number visible and copyable
- [ ] Notes display formatted
- [ ] Close button works

### Product Transactions Testing
- [ ] Product transaction history loads
- [ ] Filtered to correct product
- [ ] All transaction types shown
- [ ] Summary statistics accurate
- [ ] Can apply additional filters
- [ ] Links to transaction details work

### Warehouse Transactions Testing
- [ ] Warehouse transaction history loads
- [ ] Filtered to correct warehouse
- [ ] All products shown
- [ ] Summary accurate
- [ ] Transfer transactions show destination
- [ ] Links functional

### Transaction Type Views Testing
- [ ] PURCHASE transactions view works
- [ ] SALE transactions view works
- [ ] TRANSFER view shows pairs correctly
- [ ] ADJUSTMENT view displays
- [ ] DAMAGE and RETURN views functional
- [ ] Type-specific columns appropriate

### Reference Search Testing
- [ ] Reference search bar accepts input
- [ ] Search button triggers search
- [ ] Matching transactions display
- [ ] Reference highlighted in results
- [ ] No results message appropriate
- [ ] Clear search works
- [ ] Recent searches saved (optional)

### Date Range Testing
- [ ] Date range query works
- [ ] Date validation correct (end >= start)
- [ ] Results within date range verified
- [ ] Grouped by date display works
- [ ] Export includes date range in filename

### Transfer Transactions Testing
- [ ] Transfer view loads
- [ ] Paired transactions grouped correctly
- [ ] Visual flow (source → destination) clear
- [ ] Both TRANSFER_OUT and TRANSFER_IN shown
- [ ] Reference links pairs
- [ ] Summary statistics accurate

### Transaction Summary Testing
- [ ] Summary page loads
- [ ] Total count accurate
- [ ] Breakdown by type correct
- [ ] Charts render properly
- [ ] Charts data matches summary
- [ ] Filters update summary
- [ ] Top lists display

### Sorting Testing
- [ ] Default sort by date descending
- [ ] Click date header sorts ascending
- [ ] Sort indicator shows direction
- [ ] Type column sortable
- [ ] Quantity column sortable

### Performance Testing
- [ ] Large transaction lists load efficiently
- [ ] Pagination prevents slowdown
- [ ] Filters respond quickly
- [ ] Date range queries optimized
- [ ] Charts render without lag

### Responsive Testing
- [ ] Table scrolls horizontally on mobile
- [ ] Filters usable on mobile
- [ ] Details modal fits mobile screen
- [ ] Date pickers mobile-friendly
- [ ] Charts responsive

---

## Success Criteria

- Complete transaction history accessible
- All Transactions API endpoints integrated
- Advanced filtering functional (date, type, product, warehouse)
- Reference search working
- Transaction details comprehensive
- Transfer transaction pairing clear
- Summary and analytics displaying
- Export functionality operational
- Responsive design across devices
- Performance optimized for large datasets
- Ready for Phase 7 implementation

---

## Notes for Implementation

- Transactions are immutable - no edit or delete options
- Always sort by date descending (newest first) by default
- Use color coding consistently for transaction types
- Highlight transfer pairs clearly with reference numbers
- Implement efficient date range queries (index on created_at)
- Cache summary statistics for better performance
- Use virtual scrolling for very long lists (optional)
- Implement CSV export in addition to Excel (optional)
- Add transaction count badges throughout app
- Show relative timestamps ("2 hours ago") with absolute on hover
- Implement proper timezone handling for dates
- Group transactions by date for better readability
- Add quick filters (Today, This Week) for common use cases
- Document transaction type meanings for users
- Consider adding transaction reversal feature (future)
- Test with large date ranges (year+)
- Implement lazy loading for performance
- Use proper datetime formatting (locale-aware)

---

**Previous Phase:** [Phase 5: Inventory Management](./phase-05-inventory-management.md)  
**Next Phase:** [Phase 7: Reports & Export Features](./phase-07-reports-export.md)
