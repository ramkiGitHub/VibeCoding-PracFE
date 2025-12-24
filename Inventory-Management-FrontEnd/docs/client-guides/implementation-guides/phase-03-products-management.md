# Phase 3: Products Management

## Overview

This phase implements complete product catalog management functionality including listing products with search/filter, creating new products, viewing product details, editing products, and managing product status (activate, deactivate, archive).

**Estimated Duration:** 10-12 hours

---

## Objectives

- Create products listing page with pagination
- Implement advanced search and filtering
- Build product creation form with validation
- Create product details/view page
- Implement product editing functionality
- Add status management (activate, deactivate, archive)
- Integrate all Products API endpoints
- Implement client and server-side pagination
- Add sorting capabilities

---

## Features to Implement

### 1. Products List Page

**Purpose:** Display all products in a paginated, searchable, sortable table.

**Page Layout:**
- Page title: "Products Management"
- Action buttons area (top-right):
  - Add New Product button (primary, prominent)
  - Export to Excel button (secondary)
  - Refresh button
- Search and filter section (collapsible)
- Products table
- Pagination controls (bottom)

**Search and Filter Section:**

**Search Bar:**
- Real-time search input
- Placeholder: "Search by name, SKU, or description"
- Search icon prefix
- Clear button (X) when text entered
- Debounced API call (300ms delay)

**Filter Options:**
- Category dropdown (populated from GET /categories)
- Manufacturer dropdown (populated from GET /manufacturers)
- Status filter (Active, Inactive, Archived, All)
- Price range sliders (min-max)
- Apply Filters button
- Clear All Filters button

**Filter Behavior:**
- Filters collapsible (show/hide with toggle)
- Filters persist during session
- Display active filter count badge
- Smooth transitions

**Products Table:**

**Columns:**
- Checkbox (for bulk actions - future)
- Product Image/Icon (placeholder)
- SKU (sortable, clickable)
- Product Name (sortable, clickable)
- Category (sortable, filterable)
- Manufacturer (filterable)
- Price (INR) (sortable, right-aligned)
- Status (badge with color)
- Actions (dropdown or icons)

**Table Features:**
- Responsive design (horizontal scroll on mobile)
- Row hover effects
- Sortable columns (ascending/descending indicators)
- Status badges: 
  - ACTIVE: Green badge
  - INACTIVE: Orange badge
  - ARCHIVED: Gray badge
- Empty state when no products
- Loading skeleton during fetch

**Actions Column:**
- View Details icon/button
- Edit icon/button
- Dropdown menu:
  - View Details
  - Edit
  - Deactivate/Activate (based on current status)
  - Archive (confirmation required)
  - Delete (disabled with tooltip explaining no deletion)

**Pagination:**

**Server-Side Pagination:**
- Page size selector: 10, 25, 50, 100 per page
- Current page indicator
- Total records count
- Page navigation: First, Previous, Page Numbers, Next, Last
- Jump to page input
- Show: "Showing 1-25 of 150 products"

**Client-Side Enhancements:**
- Remember page size preference (localStorage)
- Smooth transitions between pages
- Maintain scroll position or scroll to top
- Disable pagination during loading

**Empty States:**
- No products found: "No products found. Create your first product!"
- No search results: "No products match your search. Try different keywords."
- API error: "Unable to load products. Please try again."

### 2. Create Product Page/Modal

**Purpose:** Form to add new products to catalog.

**Layout Options:**
- Full page form (recommended)
- OR Slide-in drawer from right
- OR Modal dialog (for quick add)

**Form Structure:**

**Basic Information Section:**
- SKU (required, unique)
  - Input: Text
  - Validation: 1-50 characters, alphanumeric with dashes
  - Auto-generate button (optional)
  - Check availability indicator
- Product Name (required)
  - Input: Text
  - Validation: 1-200 characters
- Category (required)
  - Input: Dropdown or combobox (searchable)
  - Options: Load from GET /categories endpoint
  - Allow custom entry (add new category)
- Subcategory (optional)
  - Input: Text
  - Validation: Max 100 characters

**Pricing Section:**
- Price (required)
  - Input: Number with currency prefix (₹)
  - Validation: Greater than 0
  - Format: Two decimal places
  - Helper text: "Enter price in INR"

**Product Details Section:**
- Description (optional)
  - Input: Textarea (3-5 rows)
  - Validation: Max 1000 characters
  - Character counter
- Manufacturer (optional)
  - Input: Dropdown or combobox
  - Options: Load from GET /manufacturers endpoint
  - Allow custom entry
- Model Number (optional)
  - Input: Text
  - Validation: Max 100 characters

**Technical Specifications Section:**
- Specifications (optional)
  - Input: Textarea or JSON editor
  - Format: JSON or plain text
  - Placeholder: Example JSON format shown
  - Validation: Valid JSON if JSON format selected
- Weight (optional)
  - Input: Number with unit (kg)
  - Validation: >= 0
- Dimensions (optional)
  - Input: Text (format: L x W x H)
  - Validation: Max 100 characters
  - Placeholder: "32 x 21 x 1.8 (in cm)"

**Form Actions:**
- Save button (primary)
- Save & Add Another button (secondary)
- Cancel button
- Reset form button

**Form Behavior:**
- Real-time validation (on blur)
- Show validation errors below fields
- Disable save during submission
- Show loading spinner on save button
- Clear errors on input change
- Unsaved changes warning (on navigate away)

**Success Actions:**
- Display success toast: "Product created successfully"
- Option 1: Redirect to products list
- Option 2: Redirect to product details page
- Option 3: Stay on form and reset (Save & Add Another)

### 3. Product Details Page

**Purpose:** View complete information about a single product.

**Page Layout:**
- Breadcrumb: Products > Product Details > {Product Name}
- Page title: Product name
- Action buttons (top-right):
  - Edit button
  - Activate/Deactivate button (based on status)
  - Archive button (with confirmation)
  - Back to List button

**Information Display:**

**Product Card/Section:**
- Product image placeholder
- Status badge (prominent)
- SKU (with copy button)
- Created date
- Last updated date
- Archived date (if applicable)

**Details Sections (Tabs or Accordions):**

**Tab 1: Overview**
- Product Name
- Category
- Subcategory
- Manufacturer
- Model Number
- Price (formatted with currency)
- Description (formatted text)

**Tab 2: Specifications**
- Weight
- Dimensions
- Technical Specifications (formatted JSON or text)
- Display as key-value pairs if JSON

**Tab 3: Inventory Summary**
- Table showing inventory across warehouses:
  - Warehouse Name
  - Quantity
  - Reserved Quantity
  - Available Quantity
  - Status
- Total quantity across all warehouses
- Link to full inventory details

**Tab 4: Transaction History**
- Recent transactions for this product (last 20)
- Transaction type, quantity, warehouse, date
- View All Transactions button (navigate to transactions page filtered by product)

**Tab 5: Audit Trail**
- Created by, Created at
- Updated by, Updated at
- Archived by, Archived at (if applicable)
- Change history (future enhancement)

**Product Actions:**
- Quick actions within details page
- Add to Warehouse (create inventory)
- Adjust Stock (for existing inventory)
- Create Transaction
- Generate Product Report

### 4. Edit Product Page/Modal

**Purpose:** Update existing product information.

**Layout:**
- Similar to Create Product form
- Pre-populated with existing data
- Cannot edit SKU (disabled field with tooltip)
- Status displayed but changed via action buttons

**Form Sections:**
- Same sections as Create Product
- All fields pre-filled
- Validation on changes

**Partial Update Support:**
- Only changed fields sent to API (PATCH method)
- Track dirty fields
- Highlight changed fields

**Form Actions:**
- Update button (primary)
- Cancel button
- Discard Changes button (if unsaved changes)

**Success Action:**
- Display success toast: "Product updated successfully"
- Refresh product details
- Option to stay on edit page or return to details

### 5. Product Status Management

**Purpose:** Change product status (activate, deactivate, archive).

**Status Transitions:**

**Activate Product:**
- Button: Available when status is INACTIVE or ARCHIVED
- Action: PATCH /products/{id}/activate
- Confirmation: Optional (for archived products)
- Success: "Product activated successfully"
- Effect: Status changes to ACTIVE

**Deactivate Product:**
- Button: Available when status is ACTIVE
- Action: PATCH /products/{id}/deactivate
- Confirmation: "Are you sure you want to deactivate this product?"
- Success: "Product deactivated successfully"
- Effect: Status changes to INACTIVE
- Note: Product still visible but flagged as inactive

**Archive Product:**
- Button: Available when status is ACTIVE or INACTIVE
- Action: PATCH /products/{id}/archive
- Confirmation: "Are you sure you want to archive this product? This is a soft delete and can be reversed."
- Warning: Show if product has active inventory
- Success: "Product archived successfully"
- Effect: Status changes to ARCHIVED, removed from default views
- Option to view archived products (filter)

**Status Change Modals:**
- Clear confirmation message
- Explain consequences
- Yes/No buttons
- Loading state during API call
- Error handling with retry option

### 6. Bulk Actions (Optional)

**Purpose:** Perform actions on multiple products simultaneously.

**Features:**
- Select all checkbox in table header
- Individual row checkboxes
- Bulk actions dropdown (when items selected):
  - Bulk Activate
  - Bulk Deactivate
  - Bulk Archive
  - Bulk Export
- Selected count indicator: "5 products selected"
- Clear selection button

**Confirmation:**
- Modal confirming bulk action
- List of affected products
- Progress indicator during execution
- Results summary (success/failed counts)

### 7. Product Search

**Purpose:** Find products quickly using search API endpoint.

**Search Endpoint:** GET /products/search

**Search Features:**
- Real-time search (debounced)
- Search across: Name, SKU, Description
- Highlight search terms in results
- Search result count
- Clear search button
- Search history (localStorage) - optional

**Search Filters:**
- Category filter
- Manufacturer filter
- Combined with search query

**Search Results:**
- Display in same table format
- Show "Search results for: {query}" header
- Back to all products button
- Export search results

---

## API Endpoints Integration

### 1. List Products
- **Endpoint:** GET /api/v1/products
- **Query Params:** skip, limit, include_inactive
- **Purpose:** Main products list with pagination

### 2. Search Products
- **Endpoint:** GET /api/v1/products/search
- **Query Params:** q (query), category, manufacturer, skip, limit
- **Purpose:** Search functionality

### 3. Get Categories
- **Endpoint:** GET /api/v1/products/categories
- **Purpose:** Populate category dropdown/filter

### 4. Get Manufacturers
- **Endpoint:** GET /api/v1/products/manufacturers
- **Purpose:** Populate manufacturer dropdown/filter

### 5. Get Product by ID
- **Endpoint:** GET /api/v1/products/{product_id}
- **Purpose:** Product details page

### 6. Get Product by SKU
- **Endpoint:** GET /api/v1/products/sku/{sku}
- **Purpose:** Check SKU availability, quick lookup

### 7. Create Product
- **Endpoint:** POST /api/v1/products
- **Body:** ProductCreate schema
- **Purpose:** Create new product

### 8. Update Product (Full)
- **Endpoint:** PUT /api/v1/products/{product_id}
- **Body:** ProductUpdate schema
- **Purpose:** Full product update

### 9. Update Product (Partial)
- **Endpoint:** PATCH /api/v1/products/{product_id}
- **Body:** Partial ProductUpdate schema
- **Purpose:** Update specific fields

### 10. Archive Product
- **Endpoint:** PATCH /api/v1/products/{product_id}/archive
- **Purpose:** Soft delete product

### 11. Activate Product
- **Endpoint:** PATCH /api/v1/products/{product_id}/activate
- **Purpose:** Activate inactive/archived product

### 12. Deactivate Product
- **Endpoint:** PATCH /api/v1/products/{product_id}/deactivate
- **Purpose:** Deactivate active product

---

## Validation Rules

### SKU Validation
- **Required:** Yes
- **Length:** 1-50 characters
- **Format:** Alphanumeric, hyphens, underscores allowed
- **Uniqueness:** Must be unique (check via API)
- **Error Messages:**
  - Empty: "SKU is required"
  - Too short: "SKU must be at least 1 character"
  - Too long: "SKU cannot exceed 50 characters"
  - Invalid format: "SKU can only contain letters, numbers, hyphens, and underscores"
  - Duplicate: "This SKU already exists. Please use a different SKU."

### Product Name Validation
- **Required:** Yes
- **Length:** 1-200 characters
- **Error Messages:**
  - Empty: "Product name is required"
  - Too long: "Product name cannot exceed 200 characters"

### Category Validation
- **Required:** Yes
- **Length:** 1-100 characters
- **Error Message:** "Category is required"

### Price Validation
- **Required:** Yes
- **Type:** Number (decimal)
- **Minimum:** Greater than 0
- **Format:** Two decimal places
- **Error Messages:**
  - Empty: "Price is required"
  - Invalid: "Price must be a valid number"
  - Too low: "Price must be greater than 0"
  - Invalid format: "Price must have at most 2 decimal places"

### Optional Field Validations
- **Subcategory:** Max 100 characters
- **Manufacturer:** Max 100 characters
- **Model Number:** Max 100 characters
- **Description:** Max 1000 characters (or as per API)
- **Weight:** Must be >= 0
- **Dimensions:** Max 100 characters
- **Specifications:** Valid JSON if using JSON format

### Form-Level Validation
- At least one field must be changed for updates
- All required fields must be filled before submission
- Validation runs on blur and on submit
- Clear field errors when user starts typing

---

## User Workflows

### Workflow 1: View Products List

**Steps:**
1. User clicks Products in sidebar navigation
2. Navigate to products list page
3. Show loading skeleton
4. Fetch products from API (skip=0, limit=25)
5. Render products table with data
6. Display pagination controls
7. User can sort, search, filter, paginate

### Workflow 2: Search for Product

**Steps:**
1. User on products list page
2. User types search query in search bar
3. Wait for debounce delay (300ms)
4. Call search API with query
5. Display search results in table
6. Show "Search results for: {query}" header
7. User can clear search to return to full list

### Workflow 3: Filter Products

**Steps:**
1. User clicks Filters toggle
2. Filter section expands
3. User selects category from dropdown
4. User selects manufacturer from dropdown
5. User clicks Apply Filters
6. Fetch filtered products from API
7. Update table with filtered results
8. Display active filter badges
9. User can clear specific filter or all filters

### Workflow 4: Create New Product

**Steps:**
1. User clicks "Add New Product" button
2. Navigate to create product page/modal
3. Display empty form
4. User fills in required fields (SKU, Name, Category, Price)
5. User optionally fills other fields
6. User clicks Save button
7. Validate form on client-side
8. If validation passes, submit to API
9. Show loading spinner on button
10. If API succeeds:
    - Display success toast
    - Redirect to product details or list
11. If API fails:
    - Display error toast
    - Show field-specific errors (e.g., duplicate SKU)
    - User can correct and retry

### Workflow 5: View Product Details

**Steps:**
1. User clicks product name or SKU in table
2. Navigate to product details page
3. Fetch product data by ID
4. Display product information in tabs/sections
5. Fetch inventory summary for product
6. Fetch recent transactions for product
7. User can navigate to edit or perform actions

### Workflow 6: Edit Product

**Steps:**
1. User on product details page clicks Edit button
2. Navigate to edit product page/modal
3. Fetch and pre-populate form with current data
4. User modifies fields
5. Mark changed fields as dirty
6. User clicks Update button
7. Validate changes
8. Submit partial update (PATCH) with only changed fields
9. If success:
    - Display success toast
    - Update product details view
10. If failure:
    - Display error toast with details
    - User can retry

### Workflow 7: Deactivate Product

**Steps:**
1. User on product details or list page
2. User clicks Deactivate action
3. Display confirmation modal
4. User confirms deactivation
5. Call deactivate API endpoint
6. If success:
    - Update product status badge to INACTIVE
    - Display success toast
    - Change Deactivate button to Activate button
7. If failure:
    - Display error toast

### Workflow 8: Archive Product

**Steps:**
1. User clicks Archive action
2. Display confirmation modal with warning
3. User confirms archive
4. Call archive API endpoint
5. If success:
    - Display success toast
    - Remove product from list (if not showing archived)
    - OR update status badge to ARCHIVED
6. If failure:
    - Display error toast with reason

### Workflow 9: Activate Archived Product

**Steps:**
1. User views archived products (filter set to include archived)
2. User clicks Activate action on archived product
3. Optional confirmation (for important products)
4. Call activate API endpoint
5. If success:
    - Update status to ACTIVE
    - Display success toast
6. If failure:
    - Display error toast

### Workflow 10: Pagination

**Steps:**
1. User viewing products list (page 1)
2. User clicks Next page button
3. Calculate new skip value (skip = page * limit)
4. Fetch products with new skip value
5. Update URL with page parameter
6. Display new page of products
7. Update pagination controls (active page indicator)
8. User can jump to specific page via input

---

## Testing Checklist

### Products List Testing
- [ ] List page loads successfully
- [ ] Products display in table correctly
- [ ] All table columns render properly
- [ ] Status badges show correct colors
- [ ] Pagination controls functional
- [ ] Server-side pagination works (skip/limit)
- [ ] Page size selector changes results
- [ ] Total count displays correctly
- [ ] Empty state displays when no products
- [ ] Loading skeleton shows during fetch
- [ ] Error state displays on API failure

### Search and Filter Testing
- [ ] Search bar accepts input
- [ ] Search debounce works (not calling on every keystroke)
- [ ] Search API returns correct results
- [ ] Search results display in table
- [ ] Clear search button works
- [ ] Category filter populates from API
- [ ] Manufacturer filter populates from API
- [ ] Status filter works (Active/Inactive/Archived/All)
- [ ] Apply filters updates table
- [ ] Clear filters resets to original list
- [ ] Active filter badges display
- [ ] Filter collapse/expand works

### Sorting Testing
- [ ] Clicking column header sorts ascending
- [ ] Clicking again sorts descending
- [ ] Sort indicator shows direction (arrow icon)
- [ ] Sort works on: SKU, Name, Category, Price
- [ ] Sort persists during pagination

### Create Product Testing
- [ ] Create form displays correctly
- [ ] All required fields marked with asterisk
- [ ] SKU validation works (required, length, format)
- [ ] Name validation works
- [ ] Category dropdown populated
- [ ] Price validation works (required, > 0, decimal)
- [ ] Optional fields validate correctly
- [ ] Form submission calls API correctly
- [ ] Success toast displays on success
- [ ] Redirects to correct page after creation
- [ ] Error toast displays on failure
- [ ] Field-specific errors show (duplicate SKU)
- [ ] Save & Add Another clears form
- [ ] Cancel button navigates back
- [ ] Unsaved changes warning works

### Product Details Testing
- [ ] Details page loads for valid product ID
- [ ] All product information displays
- [ ] Status badge correct
- [ ] Tabs/sections functional
- [ ] Inventory summary displays
- [ ] Transaction history displays
- [ ] Edit button navigates to edit page
- [ ] Action buttons functional
- [ ] 404 error for invalid product ID

### Edit Product Testing
- [ ] Edit form pre-populates with current data
- [ ] SKU field disabled
- [ ] Validation works on changed fields
- [ ] Partial update (PATCH) sends only changed fields
- [ ] Success toast displays on update
- [ ] Details view refreshes with new data
- [ ] Error handling works
- [ ] Cancel preserves original data

### Status Management Testing
- [ ] Deactivate button available for ACTIVE products
- [ ] Activate button available for INACTIVE/ARCHIVED
- [ ] Archive button available for ACTIVE/INACTIVE
- [ ] Confirmation modals display
- [ ] Status change API calls succeed
- [ ] Status badge updates after change
- [ ] Success toasts display
- [ ] Button states update (Activate <-> Deactivate)
- [ ] Error handling for failed status changes

### Responsive Testing
- [ ] Table scrolls horizontally on mobile
- [ ] Search and filters usable on mobile
- [ ] Forms responsive on tablet/mobile
- [ ] Buttons appropriately sized for touch
- [ ] Modals fit mobile screens
- [ ] All features accessible on small screens

### Performance Testing
- [ ] List loads in under 2 seconds
- [ ] Search responds quickly (under 500ms)
- [ ] No UI blocking during API calls
- [ ] Large lists paginate efficiently
- [ ] No memory leaks on page navigation

---

## Success Criteria

- Complete CRUD operations functional
- All Products API endpoints integrated
- Search and filter working efficiently
- Pagination (client and server-side) operational
- Sorting functional on key columns
- Form validations robust
- Status management working
- Responsive design across devices
- Error handling comprehensive
- User experience smooth and intuitive
- Ready for Phase 4 implementation

---

## Notes for Implementation

- Implement optimistic UI updates where appropriate
- Cache categories and manufacturers to reduce API calls
- Use debounce for search (300-500ms)
- Implement proper error boundaries
- Provide clear user feedback for all actions
- Make status badges visually distinct
- Use loading skeletons instead of spinners for better UX
- Implement keyboard shortcuts for power users (e.g., Ctrl+N for new product)
- Consider implementing batch operations for efficiency
- Log all API errors for debugging
- Test with large datasets (100+ products)
- Ensure accessibility (keyboard navigation, screen readers)
- Document any custom validation logic
- Keep forms mobile-friendly with appropriate input types

---

**Previous Phase:** [Phase 2: Dashboard & Analytics](./phase-02-dashboard-analytics.md)  
**Next Phase:** [Phase 4: Warehouses Management](./phase-04-warehouses-management.md)
