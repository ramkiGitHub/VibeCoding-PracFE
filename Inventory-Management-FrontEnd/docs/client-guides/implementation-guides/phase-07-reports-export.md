# Phase 7: Reports & Export Features

## Overview

This phase implements comprehensive reporting and analytics features with multiple export formats (JSON, Excel, PDF). Users can generate detailed reports on stock levels, inventory movements, warehouse utilization, and product performance with flexible filtering and export options.

**Estimated Duration:** 10-12 hours

---

## Objectives

- Create reports hub/dashboard page
- Implement Stock Levels Report with export
- Build Inventory Movements Report
- Create Warehouse Utilization Report
- Implement Product Performance Report
- Add export functionality (Excel, PDF, JSON)
- Integrate all Reports API endpoints
- Handle large report generation and downloads
- Implement report scheduling (optional)

---

## Features to Implement

### 1. Reports Hub Page

**Purpose:** Central location for accessing all reports and analytics.

**Page Layout:**
- Page title: "Reports & Analytics"
- Quick access cards for each report type
- Recently generated reports section
- Scheduled reports section (optional)

**Report Type Cards:**

**Stock Levels Report Card:**
- Icon: Inventory/boxes icon
- Title: "Stock Levels Report"
- Description: "Current stock snapshot across all warehouses"
- Quick Stats: Total products, Total quantity
- Generate button
- Last generated timestamp

**Inventory Movements Report Card:**
- Icon: Activity/movement icon
- Title: "Inventory Movements Report"
- Description: "Transaction history and stock flow analysis"
- Quick Stats: Transactions this month
- Generate button
- Date range selector

**Warehouse Utilization Report Card:**
- Icon: Building/warehouse icon
- Title: "Warehouse Utilization Report"
- Description: "Capacity and efficiency metrics"
- Quick Stats: Average utilization
- Generate button

**Product Performance Report Card:**
- Icon: Chart/trending icon
- Title: "Product Performance Report"
- Description: "Product-level analytics and metrics"
- Quick Stats: Top performers count
- Generate button

**Recently Generated Reports:**
- List of last 10 generated reports
- Report name, date generated, format
- Quick download link
- Delete option (clear from history)

### 2. Stock Levels Report

**Purpose:** Snapshot of current inventory across all products and warehouses.

**Report Configuration Panel:**

**Filters:**
- Product Filter:
  - Multi-select products
  - Category filter
  - Manufacturer filter
  - Select All / Clear All
- Warehouse Filter:
  - Multi-select warehouses
  - City filter
  - Select All / Clear All
- Status Filter:
  - Low Stock Only
  - Normal Stock
  - Overstocked
  - All Status
- Sort Options:
  - By Product Name
  - By Quantity (Low to High / High to Low)
  - By Warehouse
  - By Value

**Export Format Options:**
- JSON (structured data)
- Excel (formatted spreadsheet)
- PDF (print-ready report)
- Format selector with icons

**Generate Button:**
- Primary action button
- Shows loading state
- Triggers report generation

**Report Display:**

**Summary Section:**
- Total Products count
- Total Warehouses count
- Total Stock Quantity
- Total Inventory Value
- Low Stock Alerts count
- Average Stock Level

**Data Table:**

**Columns:**
- Product Name
- SKU
- Category
- Warehouse Location
- Quantity
- Reserved Quantity
- Available Quantity
- Minimum Level
- Maximum Level
- Stock Value (Quantity × Price)
- Status (Low/Normal/High)

**Table Features:**
- Sortable columns
- Color-coded status
- Grouped by warehouse (optional)
- Expandable rows for details
- Summary totals row

**Excel Export Features:**
- Formatted headers (bold, colored)
- Multiple sheets:
  - Summary sheet
  - Detailed data sheet
  - Charts sheet (optional)
- Auto-width columns
- Freeze header row
- Filter dropdowns enabled
- Conditional formatting for low stock
- Filename: stock_levels_report_YYYYMMDD.xlsx

**PDF Export Features:**
- Company header/logo
- Report title and date
- Summary section
- Formatted table with pagination
- Page numbers
- Footer with generation date
- Landscape orientation for wide tables
- Filename: stock_levels_report_YYYYMMDD.pdf

### 3. Inventory Movements Report

**Purpose:** Analyze stock flow and transaction history over time.

**Report Configuration:**

**Date Range (Required):**
- Start Date picker
- End Date picker
- Quick presets:
  - Last 7 Days
  - Last 30 Days
  - This Month
  - Last Month
  - This Quarter
  - Custom Range
- Validation: End >= Start

**Filters:**
- Product Filter: Multi-select
- Warehouse Filter: Multi-select
- Transaction Type Filter:
  - All Types
  - Inbound (PURCHASE, TRANSFER_IN, RETURN)
  - Outbound (SALE, TRANSFER_OUT, DAMAGE)
  - Adjustments only
  - Transfers only

**Export Formats:**
- JSON
- Excel (no PDF for this report per spec)

**Report Display:**

**Summary Section:**
- Date Range: Start to End
- Total Transactions count
- Total Quantity In (additions)
- Total Quantity Out (removals)
- Net Stock Change
- Breakdown by Transaction Type:
  - PURCHASE: Count and Quantity
  - SALE: Count and Quantity
  - TRANSFER_IN: Count and Quantity
  - TRANSFER_OUT: Count and Quantity
  - ADJUSTMENT: Count and Quantity
  - RETURN: Count and Quantity
  - DAMAGE: Count and Quantity

**Movement Table:**

**Columns:**
- Date & Time
- Transaction ID
- Type (badge)
- Product Name
- SKU
- Warehouse
- Destination (for transfers)
- Quantity (+/-)
- Reference
- Performed By

**Additional Analysis:**
- Daily movement chart (line graph)
- Movement by type (pie chart)
- Top products by movement
- Most active warehouses
- Peak movement times

**Excel Export Features:**
- Summary sheet
- Detailed movements sheet
- Charts sheet (movement trends)
- Pivot table (optional)
- Filename: inventory_movements_YYYYMMDD_YYYYMMDD.xlsx

### 4. Warehouse Utilization Report

**Purpose:** Analyze warehouse capacity, efficiency, and performance.

**Report Configuration:**

**Filters:**
- Warehouse Filter: Multi-select
- City Filter: All cities or specific
- Include Inactive: Checkbox

**Export Formats:**
- JSON
- Excel
- PDF

**Report Display:**

**Overall Summary:**
- Total Warehouses count
- Total Capacity (sq ft)
- Total Used Capacity
- Average Utilization percentage
- Underutilized count (< 50%)
- Near Capacity count (> 90%)

**Per-Warehouse Data Table:**

**Columns:**
- Warehouse Name
- Code
- City
- Total Capacity (sq ft)
- Current Stock Quantity
- Number of Products (SKU diversity)
- Inventory Value
- Utilization Percentage
- Low Stock Items count
- Status

**Utilization Metrics:**
- Calculated utilization percentage
- Color coding:
  - Green: 0-70% (good)
  - Yellow: 70-90% (approaching limit)
  - Red: 90-100% (critical)
- Gauge visualization for each warehouse

**Analysis Charts:**
- Bar chart: Capacity vs Used by warehouse
- Pie chart: Distribution of inventory value across warehouses
- Comparison table: Side-by-side warehouse metrics

**Recommendations Section:**
- Underutilized warehouses (suggest consolidation)
- Overcrowded warehouses (suggest expansion or transfer)
- Balance suggestions

**Excel Export Features:**
- Summary sheet
- Warehouse details sheet
- Utilization charts sheet
- Recommendations sheet
- Filename: warehouse_utilization_report_YYYYMMDD.xlsx

**PDF Export Features:**
- Executive summary page
- Detailed warehouse pages
- Charts and visualizations
- Recommendations section
- Filename: warehouse_utilization_report_YYYYMMDD.pdf

### 5. Product Performance Report

**Purpose:** Analyze product-level metrics, movement, and value.

**Report Configuration:**

**Filters:**
- Category Filter: Multi-select
- Manufacturer Filter: Multi-select
- Performance Period: Last 30/60/90 days
- Sort By:
  - Total Quantity
  - Total Value
  - Movement Frequency
  - Stock Turnover Rate

**Export Formats:**
- JSON
- Excel
- PDF

**Report Display:**

**Overall Summary:**
- Total Products analyzed
- Total Inventory Value
- Total Quantity
- Average Movement Frequency
- Fast Movers count (high turnover)
- Slow Movers count (low turnover)

**Product Performance Table:**

**Columns:**
- Product Name
- SKU
- Category
- Manufacturer
- Total Quantity (across warehouses)
- Total Value (Quantity × Price)
- Warehouses Count (stored in)
- Movement Frequency (last 30 days)
- Last Transaction Date
- Stock Turnover Rate
- Performance Rating (Fast/Normal/Slow)

**Performance Metrics:**
- **Stock Turnover Rate:** 
  - Calculated as: (Movements / Average Stock) over 30 days
  - High (> 2): Fast mover
  - Medium (0.5-2): Normal
  - Low (< 0.5): Slow mover
- **Movement Frequency:** Count of transactions in period

**Top Performers:**
- Top 10 by Quantity
- Top 10 by Value
- Top 10 by Movement Frequency
- Displayed in separate tables or cards

**Warehouse Distribution:**
- For each product, show distribution across warehouses
- Visual map/chart showing where product is stored
- Identify products concentrated in single warehouse

**Analysis:**
- Fast-moving products (recommend maintaining stock)
- Slow-moving products (recommend review or discount)
- High-value products (security and tracking focus)
- Out-of-stock products (reorder priorities)

**Excel Export Features:**
- Summary sheet
- All products sheet
- Top performers sheet
- Slow movers sheet
- Distribution analysis sheet
- Charts sheet
- Filename: product_performance_report_YYYYMMDD.xlsx

**PDF Export Features:**
- Executive summary
- Top performers section
- Detailed product listings
- Charts and visualizations
- Recommendations
- Filename: product_performance_report_YYYYMMDD.pdf

### 6. Export Handler Implementation

**Purpose:** Manage file downloads and format conversions.

**Export Process:**

**JSON Export:**
- Direct API response
- Download as .json file
- Formatted and pretty-printed
- Immediate download

**Excel Export:**
- API returns binary stream or pre-generated file
- Browser triggers download
- Handle MIME type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
- Content-Disposition header: attachment
- Progress indicator for large files

**PDF Export:**
- API returns binary stream
- Browser triggers download
- Handle MIME type: application/pdf
- Content-Disposition header: attachment
- Preview option before download (optional)
- Print option

**Download Management:**

**Client-Side Handling:**
- Create blob from response
- Generate download link dynamically
- Trigger click event to download
- Clean up blob URL after download
- Show download progress (if supported)

**File Naming Convention:**
- Format: {report_type}_{YYYYMMDD}_{HHMMSS}.{extension}
- Examples:
  - stock_levels_report_20251224_143052.xlsx
  - inventory_movements_20251224.pdf
  - warehouse_utilization_20251224.json

**Error Handling:**
- Timeout for large reports (show warning)
- Failed download: retry option
- Corrupted file: error message
- Unsupported browser: fallback method

**Success Feedback:**
- Toast: "Report exported successfully"
- Show file size
- Option to generate another report
- Save to recent reports history

### 7. Report Preview (Optional)

**Purpose:** View report data before exporting.

**Preview Modal:**
- Show first 50-100 rows of report
- Display summary statistics
- Preview charts (if applicable)
- Pagination for long reports
- Export button within preview
- Close preview button

**Benefits:**
- Verify filters applied correctly
- Check data accuracy
- Adjust parameters if needed
- Faster feedback than full export

### 8. Scheduled Reports (Optional Enhancement)

**Purpose:** Automate regular report generation.

**Schedule Configuration:**
- Report Type selector
- Frequency: Daily, Weekly, Monthly
- Day/Time selection
- Recipients: Email addresses
- Format: Excel or PDF
- Filters: Saved filter configuration
- Active/Inactive toggle

**Scheduled Reports List:**
- All configured schedules
- Last run date
- Next run date
- Edit button
- Delete button
- Run Now button (manual trigger)

**Delivery:**
- Email with report attachment
- Dashboard notification
- Download link (expires after X days)

---

## API Endpoints Integration

### 1. Stock Levels Report
- **Endpoint:** GET /api/v1/reports/stock-levels
- **Query Params:** 
  - product_ids (array)
  - warehouse_ids (array)
  - category
  - manufacturer
  - status (low/normal/overstocked/all)
  - format (json/excel/pdf)
- **Response:** Report data or file download

### 2. Inventory Movements Report
- **Endpoint:** GET /api/v1/reports/inventory-movements
- **Query Params:**
  - start_date (required)
  - end_date (required)
  - product_ids (array)
  - warehouse_ids (array)
  - transaction_type
  - format (json/excel)
- **Response:** Report data or file download

### 3. Warehouse Utilization Report
- **Endpoint:** GET /api/v1/reports/warehouse-utilization
- **Query Params:**
  - warehouse_ids (array)
  - city
  - include_inactive
  - format (json/excel/pdf)
- **Response:** Report data or file download

### 4. Product Performance Report
- **Endpoint:** GET /api/v1/reports/product-performance
- **Query Params:**
  - category
  - manufacturer
  - period (30/60/90 days)
  - sort_by (quantity/value/movement)
  - format (json/excel/pdf)
- **Response:** Report data or file download

### 5. Analytics Dashboard
- **Endpoint:** GET /api/v1/reports/analytics/dashboard
- **Purpose:** Summary data for dashboard (already implemented in Phase 2)

### 6. Quick Stats
- **Endpoint:** GET /api/v1/reports/quick-stats
- **Purpose:** Lightweight metrics (already implemented in Phase 2)

---

## Validation Rules

### Date Range Validation
- **Start Date:** Required for Inventory Movements Report
- **End Date:** Required for Inventory Movements Report
- **Rule:** End date >= Start date
- **Maximum Range:** Recommend limit (e.g., 1 year) for performance
- **Errors:**
  - "Start date is required"
  - "End date is required"
  - "End date must be after or equal to start date"
  - "Date range exceeds maximum allowed (365 days)"

### Report Generation Validation
- At least one filter selected (or default to all)
- Valid export format selected
- Required parameters provided
- Check user permissions (if applicable)

### File Download Validation
- Check file size before download
- Warn if very large (> 10MB)
- Timeout handling for slow generation
- Verify download completed successfully

---

## User Workflows

### Workflow 1: Generate Stock Levels Report (Excel)

**Steps:**
1. User navigates to Reports Hub
2. User clicks "Generate" on Stock Levels Report card
3. Report configuration panel opens
4. User selects filters (optional):
   - Select specific products or categories
   - Select specific warehouses
   - Select status filter
5. User selects export format: Excel
6. User clicks "Generate Report" button
7. Show loading indicator
8. API processes request and generates Excel file
9. Browser triggers file download
10. Success toast: "Report generated successfully"
11. File downloads to user's computer
12. User can open Excel file and view formatted report

### Workflow 2: Generate Inventory Movements Report (JSON)

**Steps:**
1. User on Reports Hub
2. User clicks Inventory Movements Report
3. Configuration panel opens
4. User selects date range (required):
   - Start Date: 2025-12-01
   - End Date: 2025-12-24
5. User selects transaction type filter: All
6. User selects format: JSON
7. User clicks Generate
8. Show loading state
9. API returns JSON data
10. Browser downloads .json file
11. Success notification
12. User can open JSON in editor or import to another system

### Workflow 3: View Warehouse Utilization Report (PDF)

**Steps:**
1. User clicks Warehouse Utilization Report
2. Configuration opens
3. User selects warehouses: All
4. User selects format: PDF
5. User clicks Generate
6. Loading indicator shows
7. API generates PDF report
8. PDF file downloads
9. Success toast displayed
10. User opens PDF to view:
    - Summary page
    - Warehouse details
    - Charts and visualizations
    - Recommendations

### Workflow 4: Product Performance Analysis

**Steps:**
1. User clicks Product Performance Report
2. Configuration panel opens
3. User filters by category: Laptops
4. User selects period: Last 30 days
5. User selects sort by: Movement Frequency
6. User selects format: Excel
7. User clicks Generate
8. Report generates with:
   - Summary statistics
   - All laptop products
   - Top performers
   - Slow movers
   - Distribution analysis
9. Excel downloads
10. User analyzes data:
    - Identifies fast-moving laptops
    - Reviews slow-moving items
    - Makes stocking decisions

### Workflow 5: Schedule Weekly Stock Report (Optional)

**Steps:**
1. User navigates to Reports Hub
2. User clicks "Schedule Report"
3. Schedule configuration opens
4. User selects Report Type: Stock Levels
5. User sets Frequency: Weekly (Every Monday)
6. User sets Time: 9:00 AM
7. User enters email recipients
8. User selects format: Excel
9. User saves schedule
10. System confirms: "Report scheduled successfully"
11. Every Monday at 9 AM:
    - System generates report
    - Emails report to recipients
    - Saves to recent reports

### Workflow 6: Download from Recent Reports

**Steps:**
1. User on Reports Hub
2. User views "Recently Generated Reports" section
3. List shows last 10 reports with dates
4. User clicks download icon on desired report
5. File downloads immediately (cached)
6. No API call needed (already generated)
7. User can delete old reports from history

---

## Testing Checklist

### Reports Hub Testing
- [ ] Reports hub page loads
- [ ] All report cards display
- [ ] Quick stats on cards accurate
- [ ] Generate buttons functional
- [ ] Recently generated reports list populates
- [ ] Links to report generators work

### Stock Levels Report Testing
- [ ] Configuration panel opens
- [ ] Product filter works
- [ ] Warehouse filter works
- [ ] Status filter applies correctly
- [ ] JSON export downloads
- [ ] Excel export downloads and opens correctly
- [ ] PDF export downloads and displays correctly
- [ ] Report data accurate
- [ ] Summary section correct
- [ ] Low stock items highlighted
- [ ] File naming convention correct

### Inventory Movements Report Testing
- [ ] Date range selector works
- [ ] Date validation works (end >= start)
- [ ] Quick date presets work
- [ ] Transaction type filter applies
- [ ] JSON export downloads
- [ ] Excel export downloads
- [ ] Summary section accurate
- [ ] Breakdown by type correct
- [ ] Movement table displays all data
- [ ] Charts render (if included)

### Warehouse Utilization Report Testing
- [ ] Warehouse filter works
- [ ] City filter applies
- [ ] Utilization calculations correct
- [ ] Color coding appropriate (green/yellow/red)
- [ ] JSON export downloads
- [ ] Excel export downloads
- [ ] PDF export downloads
- [ ] Gauge visualizations display
- [ ] Recommendations section shows
- [ ] Comparison charts render

### Product Performance Report Testing
- [ ] Category filter works
- [ ] Manufacturer filter works
- [ ] Period selection applies
- [ ] Sort by options work
- [ ] JSON export downloads
- [ ] Excel export downloads
- [ ] PDF export downloads
- [ ] Performance metrics calculated correctly
- [ ] Stock turnover rate accurate
- [ ] Top performers identified
- [ ] Slow movers identified

### Export Functionality Testing
- [ ] JSON downloads as valid JSON
- [ ] Excel opens without errors
- [ ] Excel formatting correct (headers, colors)
- [ ] Excel formulas work (if any)
- [ ] PDF displays correctly
- [ ] PDF printable
- [ ] File names follow convention
- [ ] Large files download successfully
- [ ] Progress indicator shows for large files
- [ ] Timeout handled gracefully

### Error Handling Testing
- [ ] Invalid date range shows error
- [ ] Missing required params shows error
- [ ] API failure displays user-friendly message
- [ ] Download failure offers retry
- [ ] Timeout shows appropriate message
- [ ] Unsupported format error (if applicable)

### Preview Testing (Optional)
- [ ] Preview modal opens
- [ ] First rows display correctly
- [ ] Summary statistics accurate
- [ ] Pagination works in preview
- [ ] Export from preview works
- [ ] Close preview works

### Performance Testing
- [ ] Small reports generate quickly (< 2s)
- [ ] Medium reports reasonable time (< 10s)
- [ ] Large reports complete (< 30s) or show progress
- [ ] Multiple simultaneous exports handled
- [ ] Browser doesn't freeze during generation
- [ ] Memory usage acceptable

### Responsive Testing
- [ ] Report configuration usable on mobile
- [ ] Filter dropdowns work on touch devices
- [ ] Date pickers mobile-friendly
- [ ] Export buttons accessible
- [ ] Downloaded files open on mobile devices

---

## Success Criteria

- All four main reports functional
- Multiple export formats working (JSON, Excel, PDF)
- File downloads trigger correctly
- Reports contain accurate data
- Filtering and configuration working
- File naming convention consistent
- Error handling robust
- Performance acceptable for typical report sizes
- Responsive design for all devices
- Ready for Phase 8 final polish

---

## Notes for Implementation

- Test Excel files in Microsoft Excel and Google Sheets
- Test PDF rendering in different PDF viewers
- Implement streaming for very large reports
- Cache generated reports for quick re-download
- Add report generation queue for heavy load (optional)
- Consider pagination for JSON reports (huge datasets)
- Implement report templates for consistency
- Use charts library that exports to Excel/PDF (Chart.js with plugins)
- Compress large files before download (zip)
- Add watermark or branding to PDF reports
- Implement report expiration (delete old cached reports)
- Log report generation for analytics
- Add estimated generation time indicator
- Implement cancellation for long-running reports
- Test with maximum data scenarios
- Ensure MIME types correct for all formats
- Handle browser compatibility for downloads
- Add print stylesheet for PDF generation
- Consider server-side PDF generation (better quality)
- Document report calculation formulas for transparency

---

**Previous Phase:** [Phase 6: Transactions Management](./phase-06-transactions-management.md)  
**Next Phase:** [Phase 8: Final Polish & Testing](./phase-08-final-polish-testing.md)
