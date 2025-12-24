# Phase 5: Inventory Management

## Overview

This phase implements comprehensive inventory management functionality including viewing stock levels across warehouses, creating inventory records, adjusting stock quantities, transferring stock between warehouses, and monitoring low stock alerts.

**Estimated Duration:** 12-14 hours

---

## Objectives

- Create inventory listing page with product-warehouse matrix
- Implement low stock alerts dashboard
- Build inventory creation functionality
- Create stock adjustment interface with transaction logging
- Implement stock transfer between warehouses
- Display inventory by product and by warehouse views
- Integrate all Inventory API endpoints
- Add inventory settings management (min/max levels)

---

## Features to Implement

### 1. Inventory Overview Page

**Purpose:** Central hub for viewing all inventory across products and warehouses.

**Page Layout:**
- Page title: "Inventory Management"
- Quick stats bar (top):
  - Total Inventory Items
  - Total Stock Quantity
  - Total Inventory Value
  - Low Stock Alerts (with warning icon)
- View toggle: List View / Matrix View
- Action buttons:
  - Create Inventory
  - Transfer Stock
  - Refresh
- Filters and search section
- Main inventory display area

**Quick Stats Bar:**
- Four metric cards in horizontal row
- Color-coded icons
- Clickable to filter respective views
- Auto-refresh with page

**View Modes:**

**List View:**
- Table showing all inventory records
- One row per product-warehouse combination
- Columns:
  - Product Name (with SKU below)
  - Warehouse Location
  - Quantity
  - Reserved Quantity
  - Available Quantity
  - Minimum Level
  - Status (Normal/Low Stock/Overstocked)
  - Actions (Adjust, Transfer, Settings)
- Sortable columns
- Color-coded status indicators

**Matrix View (Recommended):**
- Product-Warehouse grid
- Rows: Products
- Columns: Warehouses
- Cell values: Quantity (with color coding)
- Hover shows: Available, Reserved, Min/Max levels
- Click cell to adjust stock
- Total row at bottom
- Total column at right
- Better for cross-warehouse overview

**Filters Section:**
- Product search (autocomplete)
- Warehouse filter (multi-select)
- Category filter
- Status filter: All / Low Stock / Normal / Overstocked
- Show Inactive toggle
- Apply and Clear buttons

**Low Stock Indicator:**
- Highlighted rows/cells in red or orange
- Warning icon in status column
- Count badge in filters
- Quick action to view only low stock items

### 2. Low Stock Alerts Dashboard

**Purpose:** Dedicated view for products requiring immediate attention.

**Access:**
- Separate page or tab in Inventory section
- Direct link from Dashboard low stock card
- Filter option in main inventory page

**Display Layout:**
- Page title: "Low Stock Alerts" with warning icon
- Alert count badge
- Priority sorting (lowest stock first)
- Grouped by severity: Critical / Low / Warning

**Alert Cards/Table:**

**Information Displayed:**
- Product Name and SKU
- Product Image/Icon
- Current Quantity (large, prominent, red)
- Minimum Stock Level
- Warehouse Location
- Shortage Amount (Min Level - Current Quantity)
- Days of Stock Remaining (estimated, optional)
- Last Restocked Date
- Actions: Adjust Stock, Create Purchase Order, Transfer

**Severity Levels:**
- **Critical:** Quantity = 0 (out of stock) - Red
- **Low:** Quantity < 50% of Minimum Level - Orange
- **Warning:** Quantity <= Minimum Level - Yellow

**Action Panel:**
- Bulk actions for selected items
- Generate Purchase Order (future)
- Export low stock report
- Send alert email (future)

**Empty State:**
- Green checkmark
- "All inventory levels are healthy!"
- Motivational message

### 3. Inventory by Product View

**Purpose:** See all warehouse locations storing a specific product.

**Access:**
- From Products details page
- Search product in inventory page
- Direct link from low stock alerts

**Display:**
- Product header: Name, SKU, Category, Image
- Total quantity across all warehouses
- Warehouse breakdown table:
  - Warehouse Name and Code
  - City
  - Quantity
  - Reserved
  - Available
  - Status
  - Actions (Adjust, Transfer)
- Visual chart: Bar chart showing quantity per warehouse
- Quick transfer interface

**Quick Actions:**
- Add to New Warehouse
- Bulk Adjust across warehouses
- Rebalance Stock (suggest transfers for optimization)

### 4. Inventory by Warehouse View

**Purpose:** See all products stored in a specific warehouse.

**Access:**
- From Warehouses details page
- Select warehouse in filter
- Direct navigation

**Display:**
- Warehouse header: Name, Code, City, Capacity
- Utilization gauge
- Products table:
  - Product Name and SKU
  - Category
  - Quantity
  - Reserved
  - Available
  - Stock Status
  - Actions
- Summary row: Total products, Total quantity, Total value

**Quick Actions:**
- Add Product to Warehouse
- Bulk Transfer Out
- Generate Warehouse Inventory Report

### 5. Create Inventory Record

**Purpose:** Initialize stock tracking for a product at a warehouse.

**Form Layout:**
- Modal dialog or slide-in drawer
- Title: "Create Inventory Record"

**Form Fields:**

**Product Selection (Required):**
- Searchable dropdown/combobox
- Display: Product name with SKU
- Filter to show only products without inventory at selected warehouse
- Validation: Required, must not already exist for warehouse

**Warehouse Selection (Required):**
- Dropdown showing all active warehouses
- Display: Warehouse name with code and city
- Validation: Required

**Initial Quantity (Optional):**
- Number input
- Default: 0
- Validation: >= 0
- Helper text: "Starting stock quantity"

**Minimum Stock Level (Required):**
- Number input
- Default: 10
- Validation: >= 0
- Helper text: "Alert threshold"

**Maximum Stock Level (Optional):**
- Number input
- Validation: >= Minimum Level
- Helper text: "Upper limit for stocking"

**Reorder Point (Optional):**
- Number input
- Validation: >= 0
- Helper text: "Trigger for reordering"

**Form Actions:**
- Create button
- Create & Add Another
- Cancel button

**Validation:**
- Prevent duplicate product-warehouse combinations
- Ensure Maximum >= Minimum (if set)
- All numeric fields must be >= 0

**Success Action:**
- Toast: "Inventory created successfully"
- If quantity > 0, create ADJUSTMENT transaction
- Redirect to inventory list or details

### 6. Adjust Stock Interface

**Purpose:** Increase or decrease stock quantity with audit trail.

**Access:**
- From inventory list (Adjust button)
- From product details
- From warehouse details
- From low stock alerts

**Modal/Drawer Layout:**
- Title: "Adjust Stock - {Product Name} at {Warehouse}"
- Current stock display (large)

**Form Fields:**

**Adjustment Type:**
- Radio buttons or toggle
- Options: Add Stock (+) / Remove Stock (-)
- Color coded: Green for add, Red for remove
- Changes quantity input behavior

**Quantity to Adjust (Required):**
- Number input
- Validation: > 0
- For removal: Cannot exceed available quantity
- Live calculation showing new quantity
- Format: "Current: 100 → New: 150"

**Transaction Type (Required):**
- Dropdown
- Options: 
  - PURCHASE (for adding)
  - SALE (for removing)
  - ADJUSTMENT (for corrections)
  - RETURN (for customer returns)
  - DAMAGE (for damaged goods)
- Auto-select based on adjustment type

**Reference Number (Optional):**
- Text input
- Max 100 characters
- Examples: "PO-2025-001", "SO-2025-123", "ADJ-001"
- Helper text: "Purchase order, sales order, or reference ID"

**Notes (Optional):**
- Textarea (2-3 rows)
- Max length as per API
- Helper text: "Reason for adjustment or additional details"

**Performed By (Optional):**
- Text input or auto-fill from logged-in user
- Max 100 characters
- Default: Current user name/email

**Validation:**
- For SALE/DAMAGE: Ensure sufficient available quantity
- For PURCHASE/RETURN: No upper limit (unless max level set)
- Reference and notes recommended for audit compliance

**Calculation Display:**
- Previous Quantity: {value}
- Adjustment: +{value} or -{value}
- New Quantity: {calculated}
- Available After: {calculated - reserved}

**Form Actions:**
- Adjust Stock button (with loading state)
- Cancel button

**Success Action:**
- Toast: "Stock adjusted successfully"
- Transaction record created automatically
- Update inventory display
- Close modal
- Refresh parent page

**Error Handling:**
- Insufficient stock: "Cannot remove {qty}. Only {available} available."
- Validation errors: Field-specific messages
- API errors: Retry option

### 7. Transfer Stock Interface

**Purpose:** Move inventory from one warehouse to another with atomic transaction.

**Access:**
- From inventory page (Transfer button)
- From product details (Transfer action)
- From warehouse details (Transfer Out action)
- Dedicated Transfer page/modal

**Form Layout:**
- Modal or full page
- Title: "Transfer Stock"
- Visual flow diagram: Source → Destination

**Form Fields:**

**Product Selection (Required):**
- Searchable dropdown
- Display: Product name with SKU
- Show current stock at source warehouse

**Source Warehouse (Required):**
- Dropdown of warehouses
- Show available quantity for selected product
- Validation: Must have inventory for product

**Destination Warehouse (Required):**
- Dropdown of warehouses (excluding source)
- Validation: Cannot be same as source
- Show current stock at destination (if exists)

**Quantity to Transfer (Required):**
- Number input
- Validation: 
  - > 0
  - <= Available quantity at source
- Live calculation of remaining stock

**Reference Number (Optional):**
- Text input
- Auto-generate option: "TRF-{YYYYMMDD}-{seq}"
- Max 100 characters

**Notes (Optional):**
- Textarea
- Reason for transfer
- Max length as per API

**Performed By (Optional):**
- Text input or auto-fill
- Max 100 characters

**Transfer Summary Display:**
- Source: {Warehouse} - Current: {qty}, After: {qty - transfer}
- Destination: {Warehouse} - Current: {qty}, After: {qty + transfer}
- Transfer Amount: {qty}
- Visual arrows showing flow

**Validation:**
- Source must have sufficient available stock
- Source and destination must be different
- Quantity > 0
- Product must be active

**Form Actions:**
- Transfer Stock button
- Cancel button

**Process:**
1. Validate all fields
2. Show confirmation modal with summary
3. User confirms
4. API creates two transactions:
   - TRANSFER_OUT at source
   - TRANSFER_IN at destination
5. Both succeed or both fail (atomic)

**Success Action:**
- Toast: "Stock transferred successfully"
- Show transfer reference number
- Option to view transaction details
- Update inventory displays
- Close modal

**Error Handling:**
- Insufficient stock: Clear message with current availability
- API failure: Rollback explained, retry option
- Partial failure: Explain status, support contact

### 8. Update Inventory Settings

**Purpose:** Modify min/max levels and reorder points without changing quantity.

**Access:**
- From inventory list (Settings icon)
- From product details → Inventory tab

**Modal Layout:**
- Title: "Inventory Settings - {Product} at {Warehouse}"
- Current values displayed

**Form Fields:**

**Minimum Stock Level:**
- Number input
- Current value pre-filled
- Validation: >= 0

**Maximum Stock Level:**
- Number input
- Current value pre-filled (or empty if not set)
- Validation: >= Minimum Level

**Reorder Point:**
- Number input
- Current value pre-filled
- Validation: >= 0
- Helper text: "Trigger level for automatic reordering"

**Note:**
- Display message: "This does not change current stock quantity. Use Adjust Stock for quantity changes."
- Current quantity shown (read-only)

**Form Actions:**
- Update Settings button
- Cancel button

**Success Action:**
- Toast: "Inventory settings updated"
- Update display
- Recalculate low stock status

---

## API Endpoints Integration

### 1. List Inventory
- **Endpoint:** GET /api/v1/inventory
- **Query Params:** skip, limit, include_inactive
- **Purpose:** Main inventory list

### 2. Get Low Stock Items
- **Endpoint:** GET /api/v1/inventory/low-stock
- **Query Params:** skip, limit
- **Purpose:** Low stock alerts page

### 3. Get Inventory by Product
- **Endpoint:** GET /api/v1/inventory/product/{product_id}
- **Query Params:** skip, limit
- **Purpose:** Product inventory view

### 4. Get Inventory by Warehouse
- **Endpoint:** GET /api/v1/inventory/warehouse/{warehouse_id}
- **Query Params:** skip, limit
- **Purpose:** Warehouse inventory view

### 5. Get Inventory by ID
- **Endpoint:** GET /api/v1/inventory/{inventory_id}
- **Purpose:** Single inventory record details

### 6. Create Inventory
- **Endpoint:** POST /api/v1/inventory
- **Body:** InventoryCreate schema
- **Purpose:** Initialize stock tracking

### 7. Update Inventory Settings
- **Endpoint:** PUT /api/v1/inventory/{inventory_id}
- **Body:** InventoryUpdate schema
- **Purpose:** Update min/max levels, reorder point

### 8. Adjust Stock
- **Endpoint:** PATCH /api/v1/inventory/{inventory_id}/adjust
- **Body:** StockAdjustment schema
- **Purpose:** Add or remove stock

### 9. Transfer Stock
- **Endpoint:** POST /api/v1/inventory/transfer
- **Body:** StockTransfer schema
- **Purpose:** Move stock between warehouses

### Additional:
- **List Products:** For product selection dropdowns
- **List Warehouses:** For warehouse selection dropdowns

---

## Validation Rules

### Product Selection
- **Required:** Yes
- **Error:** "Please select a product"

### Warehouse Selection
- **Required:** Yes
- **Error:** "Please select a warehouse"

### Quantity Validation
- **Type:** Integer
- **Minimum:** 0 (for inventory), > 0 (for adjustments/transfers)
- **Maximum:** Available quantity (for removals/transfers)
- **Errors:**
  - "Quantity must be greater than 0"
  - "Quantity cannot exceed available stock ({available})"
  - "Invalid quantity"

### Minimum Stock Level
- **Type:** Integer
- **Minimum:** >= 0
- **Error:** "Minimum level must be 0 or greater"

### Maximum Stock Level
- **Type:** Integer
- **Minimum:** >= Minimum Stock Level
- **Error:** "Maximum level must be greater than or equal to minimum level"

### Reorder Point
- **Type:** Integer
- **Minimum:** >= 0
- **Error:** "Reorder point must be 0 or greater"

### Stock Adjustment Validation
- **Removal:** Cannot reduce below 0
- **Removal:** Cannot reduce available below 0 (considering reserved)
- **Error:** "Insufficient stock. Available: {qty}, Attempting to remove: {qty}"

### Stock Transfer Validation
- **Source ≠ Destination:** Must be different warehouses
- **Error:** "Source and destination warehouses must be different"
- **Sufficient Stock:** Source must have enough available quantity
- **Error:** "Insufficient stock at source warehouse"

---

## User Workflows

### Workflow 1: View All Inventory

**Steps:**
1. User clicks Inventory in sidebar
2. Navigate to inventory overview page
3. Load quick stats
4. Fetch inventory list from API
5. Display in selected view (List or Matrix)
6. User can filter, search, sort
7. User can switch between views

### Workflow 2: View Low Stock Alerts

**Steps:**
1. User clicks Low Stock from Dashboard or Inventory page
2. Navigate to low stock alerts page
3. Fetch low stock items from API
4. Group by severity (Critical/Low/Warning)
5. Display alerts with prominence
6. User can take action (Adjust, Transfer)

### Workflow 3: Create Inventory Record

**Steps:**
1. User clicks Create Inventory button
2. Display create inventory modal
3. User selects product from dropdown
4. User selects warehouse from dropdown
5. System validates product not already in warehouse
6. User enters initial quantity (optional)
7. User sets minimum level (default 10)
8. User optionally sets max level and reorder point
9. User clicks Create
10. Validate form
11. Submit to API
12. On success:
    - Create initial ADJUSTMENT transaction if qty > 0
    - Show success toast
    - Close modal
    - Refresh inventory list
13. On error:
    - Show error toast
    - Display validation errors
    - User can correct and retry

### Workflow 4: Adjust Stock (Add)

**Steps:**
1. User clicks Adjust on inventory record
2. Display adjust stock modal
3. Show current stock prominently
4. User selects "Add Stock" (+)
5. User enters quantity to add
6. User selects transaction type (PURCHASE/RETURN/ADJUSTMENT)
7. User enters reference number (optional)
8. User enters notes (recommended)
9. System shows calculation: Current → New
10. User clicks Adjust Stock button
11. Validate fields
12. Submit to API
13. On success:
    - Transaction created automatically
    - Stock updated
    - Show success toast
    - Close modal
    - Refresh display
14. On error:
    - Show error message
    - User can retry

### Workflow 5: Adjust Stock (Remove)

**Steps:**
1. User clicks Adjust on inventory record
2. Display adjust stock modal
3. User selects "Remove Stock" (-)
4. User enters quantity to remove
5. User selects transaction type (SALE/DAMAGE/ADJUSTMENT)
6. System validates against available quantity
7. If insufficient stock, show error immediately
8. User enters reference and notes
9. System shows calculation
10. User clicks Adjust Stock button
11. Validate available quantity
12. Submit to API
13. On success:
    - Stock updated
    - Transaction logged
    - Show success toast
    - Close modal
14. On error:
    - Show specific error (insufficient stock, etc.)

### Workflow 6: Transfer Stock Between Warehouses

**Steps:**
1. User clicks Transfer on inventory record or button
2. Display transfer stock modal
3. User selects product (or pre-selected)
4. User selects source warehouse (or pre-selected)
5. System displays available quantity at source
6. User selects destination warehouse
7. System validates different warehouses
8. User enters quantity to transfer
9. System validates against available quantity
10. User enters reference (auto-generated or custom)
11. User enters notes (reason for transfer)
12. System shows transfer summary with before/after
13. User clicks Transfer Stock button
14. Show confirmation modal with summary
15. User confirms transfer
16. API creates both transactions (TRANSFER_OUT & TRANSFER_IN)
17. On success:
    - Both warehouses updated atomically
    - Two transaction records created
    - Show success toast with reference
    - Close modal
    - Refresh inventory displays
18. On error:
    - Explain failure clearly
    - No partial updates (all or nothing)
    - Offer retry option

### Workflow 7: Update Inventory Settings

**Steps:**
1. User clicks Settings icon on inventory record
2. Display settings modal
3. Pre-fill current min/max/reorder values
4. User modifies levels as needed
5. System validates: max >= min
6. User clicks Update Settings
7. Submit to API (PUT endpoint)
8. On success:
    - Settings updated
    - Low stock status recalculated
    - Show success toast
    - Close modal
9. On error:
    - Show error message
    - User can correct

### Workflow 8: View Inventory for Specific Product

**Steps:**
1. User on Products details page clicks Inventory tab
2. OR user searches product in inventory page
3. Fetch inventory records for product across warehouses
4. Display table with all warehouse locations
5. Show total quantity across warehouses
6. Display chart visualizing distribution
7. User can adjust stock or transfer from this view

---

## Testing Checklist

### Inventory List Testing
- [ ] List page loads successfully
- [ ] All inventory records display
- [ ] Columns show correct data
- [ ] Sortable columns work
- [ ] Status indicators correct colors
- [ ] Low stock items highlighted
- [ ] Empty state displays
- [ ] Loading states work
- [ ] Pagination functional

### View Modes Testing
- [ ] List view displays correctly
- [ ] Matrix view displays correctly
- [ ] Toggle between views works
- [ ] Both views show same data
- [ ] Matrix cells clickable
- [ ] Hover shows details in matrix
- [ ] Color coding consistent

### Low Stock Alerts Testing
- [ ] Low stock page loads
- [ ] Critical items display first
- [ ] Severity grouping works
- [ ] Color coding correct (red/orange/yellow)
- [ ] Count accurate
- [ ] Empty state shows when all healthy
- [ ] Actions functional

### Filter and Search Testing
- [ ] Product search autocomplete works
- [ ] Warehouse filter applies correctly
- [ ] Category filter works
- [ ] Status filter (Low/Normal/Overstocked) works
- [ ] Multiple filters combine correctly
- [ ] Clear filters resets view
- [ ] Filter state persists during session

### Create Inventory Testing
- [ ] Modal opens correctly
- [ ] Product dropdown populated and searchable
- [ ] Warehouse dropdown populated
- [ ] Duplicate product-warehouse prevented
- [ ] Initial quantity accepts 0 and positive
- [ ] Minimum level defaults to 10
- [ ] Max >= Min validation works
- [ ] Form submission creates record
- [ ] Transaction created if qty > 0
- [ ] Success toast displays
- [ ] Modal closes after success
- [ ] List refreshes with new record

### Adjust Stock Testing
- [ ] Adjust modal opens with current stock
- [ ] Add/Remove toggle works
- [ ] Quantity validation works
- [ ] Cannot remove more than available
- [ ] Transaction type dropdown appropriate for add/remove
- [ ] Reference field accepts input
- [ ] Notes field accepts input
- [ ] Calculation preview correct
- [ ] Submission updates stock
- [ ] Transaction record created
- [ ] Success toast displays
- [ ] Insufficient stock error handled

### Transfer Stock Testing
- [ ] Transfer modal opens
- [ ] Product selection works
- [ ] Source warehouse populated
- [ ] Destination excludes source
- [ ] Available quantity displayed
- [ ] Quantity validation works (> 0, <= available)
- [ ] Source ≠ Destination validation works
- [ ] Reference auto-generation option works
- [ ] Transfer summary displays correctly
- [ ] Confirmation modal shows
- [ ] Both transactions created atomically
- [ ] Both warehouses updated correctly
- [ ] Success toast with reference displays
- [ ] Error handling for insufficient stock
- [ ] Rollback on partial failure

### Update Settings Testing
- [ ] Settings modal opens
- [ ] Current values pre-filled
- [ ] Min level editable
- [ ] Max level editable
- [ ] Reorder point editable
- [ ] Max >= Min validation works
- [ ] Quantity displayed as read-only
- [ ] Update submission works
- [ ] Low stock status recalculated
- [ ] Success toast displays

### Product/Warehouse Views Testing
- [ ] Inventory by product loads correctly
- [ ] Shows all warehouses for product
- [ ] Total quantity accurate
- [ ] Chart displays correctly
- [ ] Inventory by warehouse loads correctly
- [ ] Shows all products in warehouse
- [ ] Utilization gauge correct
- [ ] Actions work from these views

### Responsive Testing
- [ ] Matrix view usable on tablet
- [ ] List view scrolls on mobile
- [ ] Modals fit mobile screens
- [ ] Forms usable on touch devices
- [ ] All actions accessible on mobile

### Performance Testing
- [ ] Inventory list loads quickly (under 2s)
- [ ] Matrix view renders efficiently
- [ ] No lag with large datasets (100+ records)
- [ ] Modals open instantly
- [ ] API calls optimized

---

## Success Criteria

- Complete inventory CRUD operations working
- All Inventory API endpoints integrated
- Stock adjustments with transaction logging functional
- Stock transfers between warehouses working atomically
- Low stock alerts prominently displayed
- Inventory settings management operational
- Multiple view modes (List/Matrix) functional
- Validation robust and user-friendly
- Error handling comprehensive
- Responsive design implemented
- Ready for Phase 6 implementation

---

## Notes for Implementation

- Use color coding consistently for stock status
- Implement atomic transfers (all or nothing)
- Cache product/warehouse lists for dropdowns
- Show real-time calculation previews
- Use loading states for better UX
- Implement undo functionality for adjustments (future)
- Log all stock changes for audit
- Highlight low stock items prominently
- Consider barcode scanning integration (future)
- Test with various stock levels (0, low, normal, high)
- Ensure transaction records created for all stock changes
- Implement proper decimal handling for quantities
- Add confirmation for large adjustments (threshold-based)
- Document stock adjustment procedures
- Consider implementing stock alerts/notifications

---

**Previous Phase:** [Phase 4: Warehouses Management](./phase-04-warehouses-management.md)  
**Next Phase:** [Phase 6: Transactions Management](./phase-06-transactions-management.md)
