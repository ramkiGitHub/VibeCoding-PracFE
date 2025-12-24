# Phase 2: Dashboard & Analytics

## Overview

This phase implements the main dashboard and analytics page displaying key performance indicators (KPIs), statistics, charts, and quick access to critical inventory information. This serves as the landing page after login.

**Estimated Duration:** 8-10 hours

---

## Objectives

- Create comprehensive dashboard with KPIs
- Integrate backend analytics and quick stats endpoints
- Display real-time inventory metrics
- Implement data visualization (charts)
- Show low stock alerts
- Provide quick action buttons
- Display recent transactions summary
- Implement auto-refresh functionality

---

## Features to Implement

### 1. Dashboard Layout

**Purpose:** Provide at-a-glance view of inventory health and operations.

**Page Structure:**
- Page title: "Dashboard" with welcome message
- Date/time display (current date and last updated)
- Refresh button for manual data reload
- Auto-refresh toggle
- Grid layout for cards and sections

**Layout Sections:**

**A. KPI Cards Row (Top Section):**
- 4-6 metric cards in responsive grid
- Large number display
- Icon representation
- Trend indicator (up/down arrow, percentage change)
- Color coding (green for good, red for warnings)

**B. Charts Section (Middle):**
- Two column layout (desktop)
- Stacked single column (mobile/tablet)
- Chart cards with titles and legends

**C. Alerts Section:**
- Low stock items table
- Warning indicators
- Quick action buttons

**D. Recent Activity Section (Bottom):**
- Recent transactions list
- Transaction type indicators
- Timestamps

### 2. Key Performance Indicators (KPIs)

**Purpose:** Display critical business metrics from analytics dashboard endpoint.

**KPI Cards:**

**Total Products:**
- Display: Total count of active products
- Icon: Package/box icon
- Color: Dark blue
- Trend: Comparison with last week/month (if available)

**Total Warehouses:**
- Display: Total count of active warehouses
- Icon: Building/warehouse icon
- Color: Purple
- Additional: Capacity utilization percentage

**Total Inventory Value:**
- Display: Sum of all inventory values
- Format: Currency (INR)
- Icon: Money/rupee icon
- Color: Green
- Tooltip: Breakdown by warehouse

**Low Stock Alerts:**
- Display: Count of items below minimum level
- Icon: Alert/warning icon
- Color: Red/Orange (if count > 0)
- Clickable: Navigate to low stock items list

**Total Stock Quantity:**
- Display: Sum of all product quantities
- Icon: Boxes stacked icon
- Color: Blue
- Breakdown: By warehouse or category

**Recent Transactions:**
- Display: Transaction count (last 24 hours)
- Icon: Activity/list icon
- Color: Teal
- Clickable: Navigate to transactions page

**Card Hover Effects:**
- Subtle shadow increase
- Border highlight
- Scale slightly
- Cursor pointer if clickable

### 3. Data Visualization

**Purpose:** Visual representation of inventory data for trend analysis.

**Chart Types:**

**A. Inventory Distribution by Warehouse:**
- Chart Type: Horizontal bar chart or pie chart
- Data: Stock quantity per warehouse
- Colors: Different color per warehouse
- Legend: Warehouse names
- Tooltip: Quantity and percentage
- Clickable: Navigate to warehouse details

**B. Stock by Category:**
- Chart Type: Donut chart or vertical bar chart
- Data: Product count or stock quantity by category
- Colors: Distinct colors per category
- Legend: Category names
- Tooltip: Count and total value

**C. Top 5 Products by Quantity:**
- Chart Type: Horizontal bar chart
- Data: Products with highest stock levels
- Display: Product name, SKU, quantity
- Color: Gradient from dark to light blue
- Clickable: Navigate to product details

**D. Top 5 Products by Value:**
- Chart Type: Horizontal bar chart
- Data: Products with highest total value (quantity × price)
- Display: Product name, total value
- Color: Green gradient
- Clickable: Navigate to product details

**E. Transaction Activity (Last 7 Days):**
- Chart Type: Line chart or area chart
- X-axis: Days
- Y-axis: Transaction count
- Multiple lines: Different transaction types
- Legend: Transaction type colors
- Tooltip: Date, type, count

**Chart Libraries:**
- Use Chart.js (lightweight, no external dependencies preferred)
- Or use vanilla JavaScript with SVG for custom charts
- Ensure responsive and mobile-friendly
- Smooth animations on load
- Export to image option (optional)

### 4. Low Stock Alerts Section

**Purpose:** Highlight products requiring immediate attention.

**Display:**
- Section title: "Low Stock Alerts" with warning icon
- Card/table layout
- Color: Orange/red border or background
- Show count badge

**Alert Table Columns:**
- Product Name
- SKU
- Category
- Current Quantity
- Minimum Level
- Warehouse Location
- Action Button (Reorder/Adjust Stock)

**Table Features:**
- Sortable columns
- Client-side pagination (5-10 items per page)
- Search/filter within alerts
- Color-coded severity (red if critically low)
- Hover effects
- Click row to view product details

**Empty State:**
- Display when no low stock items
- Green checkmark icon
- Message: "All products are adequately stocked"

**Action Buttons:**
- Quick Adjust: Open adjust stock modal
- View Details: Navigate to inventory details
- Reorder: Navigate to create purchase transaction (future)

### 5. Recent Transactions Summary

**Purpose:** Show latest inventory movements for quick oversight.

**Display:**
- Section title: "Recent Transactions"
- Card with table or timeline layout
- View All button to navigate to full transactions page

**Transaction List Items:**
- Transaction type icon and color badge
- Product name
- Warehouse location
- Quantity (with +/- indicator)
- Timestamp (relative: "2 hours ago")
- Performed by (username)
- Reference number (if available)

**Transaction Type Color Coding:**
- PURCHASE: Green
- SALE: Red
- ADJUSTMENT: Orange
- TRANSFER_IN: Blue
- TRANSFER_OUT: Purple
- RETURN: Yellow
- DAMAGE: Dark red

**Features:**
- Show last 10-20 transactions
- Click to view transaction details
- Grouped by date (Today, Yesterday, This Week)
- Smooth scroll if long list
- Refresh indicator during data load

### 6. Quick Actions Section (Optional)

**Purpose:** Provide shortcuts to common tasks.

**Action Buttons:**
- Add New Product
- Create Transfer
- Adjust Stock
- Generate Report
- View Low Stock Items

**Button Design:**
- Icon + label
- Large, prominent buttons
- Grouped in grid (2-3 per row)
- Hover effects with color change
- Navigate to respective pages

### 7. Data Loading and Refresh

**Purpose:** Keep dashboard data current and provide refresh capabilities.

**Loading States:**
- Show skeleton loaders for each section during initial load
- Spinner overlay for manual refresh
- Progress indicator in header

**Auto-Refresh:**
- Toggle switch to enable/disable auto-refresh
- Interval: 30 seconds or 1 minute (configurable)
- Visual indicator showing next refresh countdown
- Pause auto-refresh when user is interacting
- Resume after inactivity

**Manual Refresh:**
- Refresh button in page header
- Tooltip: "Last updated: {timestamp}"
- Refresh icon animation during reload
- Success toast after refresh complete

**Error Handling:**
- Display error toast if API fails
- Retry mechanism (3 attempts)
- Show cached data with warning indicator
- Option to manually retry

---

## API Endpoints Integration

### 1. Analytics Dashboard

**Endpoint:** GET /api/v1/reports/analytics/dashboard

**Purpose:** Fetch comprehensive KPIs and summary data

**Response Data Used:**
- total_products
- total_warehouses
- total_inventory_value
- low_stock_count
- total_quantity
- recent_transactions_count (last 24 hours)
- top_products_by_quantity (array of top 5)
- top_products_by_value (array of top 5)
- inventory_by_warehouse (array)
- inventory_by_category (array)

**Error Handling:**
- 500: Show error toast, display cached data if available
- Network error: Show "Unable to connect" message
- Timeout: Retry with exponential backoff

### 2. Quick Stats

**Endpoint:** GET /api/v1/reports/quick-stats

**Purpose:** Fetch simplified metrics for lightweight updates

**Response Data Used:**
- total_products
- total_warehouses
- total_inventory_value
- active_inventory_count
- low_stock_count

**Usage:** Use for auto-refresh to reduce server load

### 3. Low Stock Items

**Endpoint:** GET /api/v1/inventory/low-stock

**Query Parameters:**
- skip: 0
- limit: 10 (for dashboard preview)

**Response Data Used:**
- items array (inventory records with product details)
- total (for badge count)

**Display:** Show in Low Stock Alerts section

### 4. Recent Transactions

**Endpoint:** GET /api/v1/transactions

**Query Parameters:**
- skip: 0
- limit: 20
- Sort: By created_at DESC (newest first)

**Response Data Used:**
- items array (transaction records)
- Display last 10-20 transactions in Recent Activity

---

## Validation Rules

N/A (Dashboard is read-only, no form inputs)

---

## User Workflows

### Workflow 1: View Dashboard on Login

**Steps:**
1. User logs in successfully
2. Application redirects to dashboard
3. Show page loading skeleton
4. Fetch analytics dashboard data
5. Fetch low stock items data
6. Fetch recent transactions data
7. Render KPI cards with animation
8. Render charts with smooth transitions
9. Display low stock alerts if any
10. Show recent transactions list
11. Enable auto-refresh if toggled on

**Loading Sequence:**
- KPIs load first (quick stats)
- Charts load next with stagger effect
- Tables load last

### Workflow 2: Manual Refresh Dashboard

**Steps:**
1. User clicks Refresh button in header
2. Show loading spinner on button
3. Disable refresh button temporarily
4. Fetch fresh data from all endpoints
5. Update all sections with new data
6. Animate value changes (number count-up)
7. Display "Dashboard refreshed" success toast
8. Re-enable refresh button
9. Update "Last updated" timestamp

### Workflow 3: Enable Auto-Refresh

**Steps:**
1. User toggles auto-refresh switch to ON
2. Save preference to localStorage
3. Display countdown timer (30 seconds)
4. When countdown reaches 0, fetch new data
5. Update dashboard sections
6. Restart countdown
7. Repeat until toggled OFF or user navigates away

**Pause Conditions:**
- User hovers over chart (viewing details)
- User interacts with tables (sorting, clicking)
- User opens modal or dropdown
- Resume after 10 seconds of no interaction

### Workflow 4: Navigate to Low Stock Item

**Steps:**
1. User clicks on a low stock item row
2. Navigate to inventory details page
3. Highlight the specific product-warehouse combination
4. Show adjust stock action button prominently

### Workflow 5: View Transaction Details

**Steps:**
1. User clicks on a transaction in Recent Activity
2. Navigate to transaction details page
3. Display full transaction information
4. Show related product and warehouse details

### Workflow 6: Access Quick Actions

**Steps:**
1. User clicks Quick Action button (e.g., "Add New Product")
2. Navigate to respective page (Products Create page)
3. Maintain breadcrumb trail for easy return

---

## Testing Checklist

### Dashboard Display Testing

- [ ] Dashboard loads successfully after login
- [ ] Page title and header display correctly
- [ ] All KPI cards render with proper data
- [ ] Icons display correctly in KPI cards
- [ ] Currency formatting correct (INR)
- [ ] Number formatting with commas
- [ ] Trend indicators visible (if applicable)
- [ ] KPI cards responsive on mobile

### Charts Testing

- [ ] All charts render without errors
- [ ] Chart data matches API response
- [ ] Chart legends display correctly
- [ ] Tooltips show on hover
- [ ] Charts resize on window resize
- [ ] Colors consistent with theme
- [ ] Chart animations smooth
- [ ] Charts responsive on mobile
- [ ] Click interactions work (if applicable)

### Low Stock Alerts Testing

- [ ] Low stock section displays when items exist
- [ ] Empty state shows when no low stock items
- [ ] Table columns formatted correctly
- [ ] Sort functionality works
- [ ] Pagination works (if more than page size)
- [ ] Color coding for severity levels
- [ ] Action buttons functional
- [ ] Click row navigates to details

### Recent Transactions Testing

- [ ] Transaction list displays correctly
- [ ] Transaction type icons and colors correct
- [ ] Timestamps formatted (relative time)
- [ ] Grouping by date works
- [ ] Click transaction navigates to details
- [ ] View All button navigates to transactions page
- [ ] Scroll works for long lists

### Data Refresh Testing

- [ ] Manual refresh updates all data
- [ ] Loading indicators show during refresh
- [ ] Success toast displays after refresh
- [ ] Last updated timestamp updates
- [ ] Auto-refresh toggle saves preference
- [ ] Auto-refresh countdown displays
- [ ] Auto-refresh pauses on interaction
- [ ] Auto-refresh fetches new data correctly
- [ ] Refresh button disabled during loading

### Error Handling Testing

- [ ] API failure shows error toast
- [ ] Network error displays appropriate message
- [ ] Cached data shown with warning (if available)
- [ ] Retry mechanism works (3 attempts)
- [ ] Timeout handled gracefully
- [ ] 500 error displays user-friendly message
- [ ] Partial data loads (some APIs succeed, others fail)

### Performance Testing

- [ ] Dashboard loads in under 2 seconds
- [ ] Charts render in under 1 second
- [ ] No JavaScript errors in console
- [ ] No memory leaks with auto-refresh
- [ ] Smooth scrolling on long pages
- [ ] Efficient DOM updates (no full re-render)

### Responsive Testing

- [ ] Desktop layout (3-4 columns for KPIs)
- [ ] Tablet layout (2 columns for KPIs)
- [ ] Mobile layout (1 column, stacked)
- [ ] Charts responsive and readable on mobile
- [ ] Tables scroll horizontally on mobile
- [ ] Text readable at all sizes

---

## Success Criteria

- Dashboard displays all KPIs from analytics endpoint
- Charts visualize data accurately and attractively
- Low stock alerts prominently displayed
- Recent transactions summary functional
- Auto-refresh working smoothly
- All navigation and interactions working
- Responsive design across devices
- Error handling robust
- Performance optimized
- Ready for Phase 3 feature implementation

---

## Notes for Implementation

- Use lazy loading for charts (load library only on dashboard)
- Cache dashboard data in memory for quick re-display
- Debounce auto-refresh to prevent rapid calls
- Use requestAnimationFrame for smooth animations
- Optimize API calls (consider combining endpoints if slow)
- Implement proper loading skeletons matching actual layout
- Use CSS Grid for KPI cards layout (responsive)
- Keep chart configurations in separate file for maintainability
- Document chart customization options
- Test with various data scenarios (empty, partial, full)
- Consider adding export dashboard to PDF feature (future)
- Implement proper number abbreviation (1.2K, 1.5M) for large numbers

---

**Previous Phase:** [Phase 1: Authentication & Layout](./phase-01-authentication-layout.md)  
**Next Phase:** [Phase 3: Products Management](./phase-03-products-management.md)
