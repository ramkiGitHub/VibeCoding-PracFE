# Phase 4: Warehouses Management

## Overview

This phase implements warehouse management functionality including listing warehouses, creating new locations, viewing warehouse details with inventory summary, editing warehouse information, and managing warehouse status across India's major cities.

**Estimated Duration:** 8-10 hours

---

## Objectives

- Create warehouses listing page with filtering by city
- Build warehouse creation form with validation
- Implement warehouse details with inventory overview
- Create warehouse editing functionality
- Add status management (activate, deactivate, archive)
- Display warehouse utilization metrics
- Integrate all Warehouses API endpoints
- Implement city-based organization

---

## Features to Implement

### 1. Warehouses List Page

**Purpose:** Display all warehouse locations in an organized, filterable view.

**Page Layout:**
- Page title: "Warehouses Management"
- Action buttons (top-right):
  - Add New Warehouse button (primary)
  - Refresh button
- City filter section
- Warehouses display (grid or table)
- Summary statistics bar

**Summary Statistics Bar:**
- Total Warehouses count
- Active Warehouses count
- Total Capacity (square feet)
- Average Utilization percentage
- Color-coded indicators

**City Filter Section:**
- Horizontal pill buttons or dropdown
- Options: All, Bangalore, Mumbai, New Delhi, Hyderabad, Kolkata, Chennai
- Active city highlighted
- Show warehouse count per city
- Filter updates display in real-time

**Warehouses Display Options:**

**Option A: Grid View (Recommended):**
- Card-based layout
- 2-3 cards per row (desktop)
- Responsive (1 column on mobile)
- Each card shows:
  - Warehouse icon/image
  - Warehouse code (large, prominent)
  - Warehouse name
  - City with location pin icon
  - Capacity indicator (progress bar)
  - Status badge
  - Quick stats (inventory count, products)
  - Action buttons

**Option B: Table View:**
- Columns: Code, Name, City, Capacity, Utilization, Status, Actions
- Sortable columns
- Condensed information
- Good for large datasets

**Warehouse Card Details:**
- Code: Prominent display (e.g., WH-BLR-01)
- Name: Bold title
- City: With icon and flag/region indicator
- Address: Truncated with "..." (show full on hover/click)
- Capacity: Progress bar showing utilization
  - Format: "15,000 / 75,000 sq.ft (20%)"
  - Color code: Green (<70%), Orange (70-90%), Red (>90%)
- Contact Person: Name with phone icon
- Status Badge: ACTIVE (green), INACTIVE (orange), ARCHIVED (gray)
- Quick Actions: View, Edit, More (dropdown)

**Empty State:**
- No warehouses: "No warehouses found. Add your first warehouse location!"
- No results for city filter: "No warehouses in {City}. Try another city."
- With illustration/icon

**Loading State:**
- Skeleton cards during initial load
- Individual card skeletons for smooth experience

### 2. Create Warehouse Page/Modal

**Purpose:** Form to add new warehouse locations.

**Layout:**
- Full page form or slide-in drawer
- Step-by-step wizard (optional) or single form

**Form Structure:**

**Basic Information Section:**

**Warehouse Code (Required):**
- Input: Text
- Validation: 1-50 characters, alphanumeric with hyphens
- Format suggestion: WH-{CITY}-{NUMBER}
- Example: WH-BLR-01
- Unique check indicator
- Helper text: "Use format: WH-{CITY}-{NUMBER}"

**Warehouse Name (Required):**
- Input: Text
- Validation: 1-200 characters
- Example: "Bangalore Main Warehouse"

**City (Required):**
- Input: Dropdown (searchable)
- Options: Bangalore, Mumbai, New Delhi, Hyderabad, Kolkata, Chennai, Other
- If "Other" selected, show text input for custom city
- Icon prefix showing location pin

**Location Details Section:**

**Address (Optional):**
- Input: Textarea (2-3 rows)
- Validation: Max length (as per API)
- Placeholder: "Full address including street, area, pincode"
- Format helper for Indian addresses

**Capacity (Optional):**
- Input: Number
- Unit: Square feet (display suffix)
- Validation: Must be >= 0
- Format with commas (75,000)
- Helper text: "Total warehouse capacity in square feet"

**Contact Information Section:**

**Contact Person (Optional):**
- Input: Text
- Validation: 1-100 characters
- Placeholder: "Manager or supervisor name"

**Contact Phone (Optional):**
- Input: Tel
- Validation: 1-20 characters, phone format
- Format: +91 prefix for India
- Pattern validation for Indian phone numbers
- Example: +91-9876543210

**Contact Email (Optional):**
- Input: Email
- Validation: Valid email format
- Pattern: email regex validation

**Form Actions:**
- Create Warehouse button (primary)
- Create & Add Another button
- Cancel button
- Reset button (clear all fields)

**Form Features:**
- Auto-format phone number with country code
- Address autocomplete (optional, Google Maps API)
- Real-time code availability check
- Capacity calculator helper (optional)
- Preview card showing how warehouse will appear

**Success Actions:**
- Display success toast: "Warehouse created successfully"
- Redirect to warehouse details page
- OR redirect to warehouses list
- OR stay on form (Create & Add Another)

### 3. Warehouse Details Page

**Purpose:** Comprehensive view of warehouse information and operations.

**Page Layout:**
- Breadcrumb: Warehouses > {Warehouse Code} > Details
- Page title: Warehouse name with code
- Action buttons:
  - Edit Warehouse
  - Activate/Deactivate (based on status)
  - Archive
  - Back to List

**Header Section:**
- Large warehouse icon or photo
- Warehouse code badge
- Status badge (prominent)
- City with location icon
- Quick stats row:
  - Total Products: Count
  - Total Quantity: Sum
  - Inventory Value: Currency
  - Utilization: Percentage

**Information Tabs/Sections:**

**Tab 1: Overview**
- Warehouse Code
- Warehouse Name
- City
- Full Address (with map link - Google Maps)
- Capacity (with utilization bar)
- Contact Person
- Contact Phone (clickable tel: link)
- Contact Email (clickable mailto: link)
- Created Date
- Last Updated Date

**Tab 2: Inventory Summary**
- Table of all products stored in this warehouse
- Columns:
  - Product Name
  - SKU
  - Category
  - Quantity
  - Reserved Quantity
  - Available Quantity
  - Stock Status (Low/Normal/High)
  - Actions (View, Adjust Stock)
- Sortable and searchable
- Export to Excel button
- Summary row: Total products, Total quantity, Total value

**Tab 3: Recent Activity**
- Transaction history for this warehouse (last 30)
- Filter by transaction type
- Display: Type icon, Product, Quantity, Date, Performed by
- View All Transactions button (filtered by warehouse)

**Tab 4: Utilization Metrics**
- Capacity utilization chart (gauge or progress bar)
- Products diversity: Number of unique SKUs
- Stock density: Quantity per square foot (if capacity set)
- Low stock items count in this warehouse
- Comparison with other warehouses (optional)

**Tab 5: Audit Trail**
- Created by, Created at
- Updated by, Updated at
- Archived by, Archived at (if applicable)
- Status change history

**Quick Actions Panel (Sidebar or Bottom):**
- Add Product to Warehouse (create inventory)
- Adjust Stock (for existing inventory)
- Transfer Stock (to another warehouse)
- Generate Warehouse Report
- View on Map (if address available)

### 4. Edit Warehouse Page/Modal

**Purpose:** Update warehouse information.

**Layout:**
- Similar to Create Warehouse form
- Pre-populated with existing data
- Cannot edit warehouse code (disabled with tooltip)

**Editable Fields:**
- Warehouse Name
- City (with caution if inventory exists)
- Address
- Capacity
- Contact Person
- Contact Phone
- Contact Email

**Form Features:**
- Track changed fields
- Show unsaved changes indicator
- Validation on modified fields
- Warning if changing city (affects organization)

**Form Actions:**
- Update button
- Cancel button
- Discard Changes button (if unsaved)

**Success Actions:**
- Display success toast: "Warehouse updated successfully"
- Refresh details page
- Option to stay on edit or return to details

### 5. Warehouse Status Management

**Purpose:** Manage warehouse operational status.

**Status Transitions:**

**Activate Warehouse:**
- Available for: INACTIVE or ARCHIVED
- Action: PATCH /warehouses/{id}/activate
- Confirmation: Optional (for archived warehouses)
- Success message: "Warehouse activated and ready for operations"
- Effect: Status → ACTIVE

**Deactivate Warehouse:**
- Available for: ACTIVE
- Action: PATCH /warehouses/{id}/deactivate
- Confirmation modal: "Are you sure? This will prevent new inventory operations."
- Warning: Show if warehouse has active inventory
- Success message: "Warehouse deactivated"
- Effect: Status → INACTIVE
- Note: Existing inventory remains

**Archive Warehouse:**
- Available for: ACTIVE or INACTIVE
- Action: PATCH /warehouses/{id}/archive
- Strong confirmation: "This is permanent. Existing inventory will be affected."
- Validation: Check if warehouse has inventory
- Options:
  - Block if inventory exists (recommended)
  - OR require transfer of all inventory first
  - OR archive with warning
- Success message: "Warehouse archived"
- Effect: Status → ARCHIVED, hidden from default views

**Confirmation Modals:**
- Clear warning messages
- Show impact (inventory count, products affected)
- Require typed confirmation for critical actions (optional)
- Yes/No buttons with loading states

### 6. Warehouse Utilization View

**Purpose:** Visualize space and capacity usage.

**Display Elements:**

**Capacity Gauge:**
- Circular or semi-circular gauge
- Show: Used capacity / Total capacity
- Percentage in center
- Color zones:
  - Green: 0-70% (good)
  - Yellow: 70-90% (approaching limit)
  - Red: 90-100% (near/at capacity)

**Inventory Distribution:**
- Pie chart or donut chart
- Categories: By product category
- Hover shows: Category, quantity, percentage
- Clickable: Filter inventory by category

**Capacity Timeline (Optional):**
- Line chart showing capacity usage over time
- X-axis: Date (last 30/90 days)
- Y-axis: Utilization percentage
- Trend line
- Helps with capacity planning

### 7. City-Based Organization

**Purpose:** Group and filter warehouses by geographical location.

**City View:**
- Dedicated section for each city
- Expandable/collapsible city groups
- Show warehouse count per city
- Quick stats for each city:
  - Warehouse count
  - Total capacity
  - Average utilization
  - Total inventory value

**City Comparison (Optional):**
- Side-by-side comparison table
- Metrics: Warehouses, capacity, utilization, inventory
- Helps identify load imbalance
- Supports transfer decisions

**Map View (Optional Enhancement):**
- Interactive map of India
- Markers for each warehouse
- Click marker to view details
- Color-coded by utilization or status
- Requires mapping library (Leaflet or Google Maps)

---

## API Endpoints Integration

### 1. List Warehouses
- **Endpoint:** GET /api/v1/warehouses
- **Query Params:** skip, limit, include_inactive
- **Purpose:** Main warehouses list

### 2. Get Cities
- **Endpoint:** GET /api/v1/warehouses/cities
- **Purpose:** Populate city filter and dropdown

### 3. Get Warehouse by Code
- **Endpoint:** GET /api/v1/warehouses/code/{code}
- **Purpose:** Quick lookup by warehouse code

### 4. Get Warehouses by City
- **Endpoint:** GET /api/v1/warehouses/city/{city}
- **Query Params:** skip, limit
- **Purpose:** Filter warehouses by city

### 5. Get Warehouse by ID
- **Endpoint:** GET /api/v1/warehouses/{warehouse_id}
- **Purpose:** Warehouse details page

### 6. Create Warehouse
- **Endpoint:** POST /api/v1/warehouses
- **Body:** WarehouseCreate schema
- **Purpose:** Add new warehouse

### 7. Update Warehouse (Full)
- **Endpoint:** PUT /api/v1/warehouses/{warehouse_id}
- **Body:** WarehouseUpdate schema
- **Purpose:** Complete update

### 8. Update Warehouse (Partial)
- **Endpoint:** PATCH /api/v1/warehouses/{warehouse_id}
- **Body:** Partial WarehouseUpdate schema
- **Purpose:** Update specific fields

### 9. Archive Warehouse
- **Endpoint:** PATCH /api/v1/warehouses/{warehouse_id}/archive
- **Purpose:** Soft delete warehouse

### 10. Activate Warehouse
- **Endpoint:** PATCH /api/v1/warehouses/{warehouse_id}/activate
- **Purpose:** Reactivate warehouse

### 11. Deactivate Warehouse
- **Endpoint:** PATCH /api/v1/warehouses/{warehouse_id}/deactivate
- **Purpose:** Temporarily disable warehouse

### Additional Integration:
- **Get Inventory by Warehouse:** GET /api/v1/inventory/warehouse/{warehouse_id}
- **Get Transactions by Warehouse:** GET /api/v1/transactions/warehouse/{warehouse_id}

---

## Validation Rules

### Warehouse Code Validation
- **Required:** Yes
- **Length:** 1-50 characters
- **Format:** Alphanumeric, hyphens allowed
- **Uniqueness:** Must be unique
- **Recommended Format:** WH-{CITY_CODE}-{NUMBER}
- **Error Messages:**
  - Empty: "Warehouse code is required"
  - Too long: "Code cannot exceed 50 characters"
  - Invalid format: "Use alphanumeric characters and hyphens only"
  - Duplicate: "This warehouse code already exists"

### Warehouse Name Validation
- **Required:** Yes
- **Length:** 1-200 characters
- **Error Messages:**
  - Empty: "Warehouse name is required"
  - Too long: "Name cannot exceed 200 characters"

### City Validation
- **Required:** Yes
- **Length:** 1-100 characters
- **Error Message:** "City is required"

### Capacity Validation
- **Required:** No
- **Type:** Integer
- **Minimum:** >= 0
- **Error Messages:**
  - Negative: "Capacity must be a positive number"
  - Invalid: "Capacity must be a valid number"

### Contact Phone Validation
- **Required:** No
- **Length:** 1-20 characters
- **Format:** Valid phone format (Indian preferred)
- **Pattern:** Accepts + prefix, digits, spaces, hyphens
- **Error Message:** "Invalid phone number format"

### Contact Email Validation
- **Required:** No
- **Format:** Valid email pattern
- **Error Message:** "Invalid email address"

### Contact Person Validation
- **Required:** No
- **Length:** 1-100 characters
- **Error Message:** "Contact person name too long"

---

## User Workflows

### Workflow 1: View All Warehouses

**Steps:**
1. User clicks Warehouses in sidebar
2. Navigate to warehouses list page
3. Show loading skeletons
4. Fetch warehouses from API
5. Display in grid or table format
6. Show summary statistics
7. User can filter by city, search, or view details

### Workflow 2: Filter Warehouses by City

**Steps:**
1. User on warehouses list page
2. User clicks city filter button (e.g., "Bangalore")
3. Call API: GET /warehouses/city/Bangalore
4. Update display with filtered warehouses
5. Highlight active city filter
6. Show warehouse count for city
7. User can clear filter to view all

### Workflow 3: Create New Warehouse

**Steps:**
1. User clicks "Add New Warehouse" button
2. Navigate to create warehouse form
3. Display empty form
4. User fills warehouse code (check availability)
5. User fills name, city, address
6. User optionally fills capacity and contact info
7. User clicks Create button
8. Validate form fields
9. Submit to API
10. Show loading state
11. On success:
    - Display success toast
    - Redirect to warehouse details
12. On error:
    - Show error toast
    - Display field-specific errors
    - User can correct and retry

### Workflow 4: View Warehouse Details

**Steps:**
1. User clicks warehouse card or code
2. Navigate to warehouse details page
3. Fetch warehouse data by ID
4. Fetch inventory summary
5. Fetch recent transactions
6. Display all information in tabs
7. User can edit, manage status, or perform actions

### Workflow 5: Edit Warehouse Information

**Steps:**
1. User on warehouse details page
2. User clicks Edit button
3. Navigate to edit form
4. Pre-populate form with current data
5. User modifies fields (code disabled)
6. User clicks Update button
7. Validate changes
8. Submit partial update (PATCH)
9. On success:
    - Show success toast
    - Update details view
10. On error:
    - Show error toast
    - User can retry

### Workflow 6: Deactivate Warehouse

**Steps:**
1. User clicks Deactivate button
2. Show confirmation modal
3. Display warning about active inventory (if any)
4. User confirms deactivation
5. Call deactivate API
6. On success:
    - Update status badge to INACTIVE
    - Show success toast
    - Change action button to Activate
7. On error:
    - Show error toast with reason

### Workflow 7: View Warehouse Inventory

**Steps:**
1. User on warehouse details page
2. User clicks Inventory tab
3. Fetch inventory for warehouse
4. Display products table with stock levels
5. Show utilization metrics
6. User can click product to view details
7. User can adjust stock or transfer items

---

## Testing Checklist

### Warehouses List Testing
- [ ] List page loads successfully
- [ ] Warehouses display in grid/table
- [ ] All warehouse information visible
- [ ] Status badges correct colors
- [ ] Summary statistics accurate
- [ ] City filter functional
- [ ] All cities option works
- [ ] Empty state displays correctly
- [ ] Loading skeletons show
- [ ] Error handling for API failures

### City Filter Testing
- [ ] City filter buttons/dropdown populated
- [ ] Clicking city filters warehouses
- [ ] Warehouse count per city correct
- [ ] Active filter highlighted
- [ ] Clear filter returns to all warehouses
- [ ] Filter persists during session
- [ ] No warehouses message for empty cities

### Create Warehouse Testing
- [ ] Form displays all fields
- [ ] Required fields marked
- [ ] Code validation works (required, unique, format)
- [ ] Name validation works
- [ ] City dropdown populated
- [ ] Capacity validation (>= 0)
- [ ] Phone validation (format check)
- [ ] Email validation (format check)
- [ ] Form submission works
- [ ] Success toast displays
- [ ] Redirects correctly after creation
- [ ] Error handling for duplicate code
- [ ] Cancel button works

### Warehouse Details Testing
- [ ] Details page loads
- [ ] All information displays
- [ ] Status badge correct
- [ ] Tabs functional
- [ ] Inventory summary loads
- [ ] Transaction history loads
- [ ] Utilization metrics display
- [ ] Edit button navigates to edit
- [ ] Action buttons functional
- [ ] 404 for invalid warehouse ID

### Edit Warehouse Testing
- [ ] Form pre-populated correctly
- [ ] Code field disabled
- [ ] Validation works on changes
- [ ] Partial update sends only changed fields
- [ ] Success toast on update
- [ ] Details refresh with new data
- [ ] Error handling works
- [ ] Cancel preserves data

### Status Management Testing
- [ ] Deactivate works for ACTIVE warehouses
- [ ] Activate works for INACTIVE/ARCHIVED
- [ ] Archive confirmation displayed
- [ ] Status API calls succeed
- [ ] Status badge updates
- [ ] Success toasts display
- [ ] Button states update
- [ ] Warnings shown for warehouses with inventory

### Utilization Testing
- [ ] Capacity gauge displays correctly
- [ ] Percentage calculated accurately
- [ ] Color zones correct (green/yellow/red)
- [ ] Inventory distribution chart shows
- [ ] Charts responsive

### Responsive Testing
- [ ] Grid adjusts for mobile (1 column)
- [ ] Cards readable on small screens
- [ ] Forms usable on mobile
- [ ] All features accessible on tablet
- [ ] Touch interactions work

### Performance Testing
- [ ] List loads quickly
- [ ] City filter responsive
- [ ] No lag with many warehouses
- [ ] Charts render smoothly

---

## Success Criteria

- Complete warehouse CRUD operations functional
- All Warehouses API endpoints integrated
- City-based filtering working
- Warehouse details comprehensive
- Status management operational
- Utilization metrics displayed
- Form validations robust
- Responsive design implemented
- Error handling comprehensive
- Ready for Phase 5 implementation

---

## Notes for Implementation

- Use card layout for better visual organization
- Implement capacity warnings prominently
- Cache cities list to reduce API calls
- Validate phone numbers with Indian format
- Show address on map if possible (Google Maps integration)
- Make warehouse code prominent (large font, copyable)
- Use consistent color coding for utilization levels
- Implement proper empty states with helpful messages
- Consider adding warehouse photos/images in future
- Document code format conventions
- Test with warehouses at various capacity levels
- Ensure city names consistent with backend
- Add tooltips for capacity and utilization explanations

---

**Previous Phase:** [Phase 3: Products Management](./phase-03-products-management.md)  
**Next Phase:** [Phase 5: Inventory Management](./phase-05-inventory-management.md)
