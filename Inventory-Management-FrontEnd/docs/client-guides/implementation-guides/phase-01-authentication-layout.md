# Phase 1: Authentication & Layout

## Overview

This phase implements the mock authentication system and core application layout structure. It includes a login page, main navigation sidebar, header, and the overall page template that will be used across all application pages.

**Estimated Duration:** 6-8 hours

---

## Objectives

- Create mock authentication UI with login page
- Implement session management placeholder
- Build responsive sidebar navigation
- Create reusable header component
- Establish page layout template
- Implement toast notification system
- Set up client-side routing structure

---

## Features to Implement

### 1. Login Page

**Purpose:** Mock authentication interface for future implementation.

**Page Layout:**
- Centered login form on professional background
- Company/application logo
- Username/email input field
- Password input field
- Remember me checkbox
- Login button with loading state
- Forgot password link (placeholder)
- Footer with version and links

**Functionality:**
- Form validation (required fields, email format)
- Mock authentication (accept any credentials for now)
- Store mock session token in sessionStorage
- Redirect to dashboard after successful login
- Display error toast for empty fields
- Disable form during submission
- Enter key submits form

**Mock Authentication Logic:**
- Accept any username/password combination
- Generate fake JWT-like token
- Store token in sessionStorage
- Store user info (name, role) in sessionStorage
- Set expiry time (24 hours from login)

**Validation Rules:**
- Username/Email: Required, minimum 3 characters
- Password: Required, minimum 6 characters
- Display field-specific errors below inputs
- Clear errors on input change

**Design Elements:**
- Dark blue gradient background
- White login card with shadow
- Professional typography
- Smooth animations on focus/hover
- Icon prefixes for input fields
- Responsive design (mobile-friendly)

### 2. Main Layout Structure

**Purpose:** Reusable layout template for all authenticated pages.

**Layout Components:**

**A. Sidebar Navigation:**
- Fixed left sidebar (collapsible on mobile)
- Application logo/brand at top
- User profile section
- Navigation menu items with icons
- Active state highlighting
- Collapse/expand toggle button
- Responsive hamburger menu for mobile

**Navigation Menu Items:**
- Dashboard (home icon)
- Products (package icon)
- Warehouses (building icon)
- Inventory (boxes icon)
- Transactions (list icon)
- Reports (chart icon)
- Settings (gear icon - placeholder)
- Logout (sign-out icon)

**B. Header/Top Bar:**
- Fixed top header
- Hamburger menu toggle (mobile)
- Breadcrumb navigation
- Quick search bar (placeholder)
- Notification bell icon (placeholder)
- User profile dropdown
  - User name and role display
  - Profile link (placeholder)
  - Settings link (placeholder)
  - Logout button

**C. Main Content Area:**
- Scrollable content region
- Proper padding and margins
- Responsive grid system
- Page title section
- Action button area
- Content body

**D. Footer (Optional):**
- Copyright information
- Version number
- Quick links

**Layout Behavior:**
- Sidebar collapses on tablet/mobile
- Header adjusts for mobile view
- Content area resizes based on sidebar state
- Smooth transitions for sidebar toggle
- Maintains state across page navigation

### 3. Session Management

**Purpose:** Handle mock authentication state and routing protection.

**Session Storage:**
- Token: Mock JWT string
- User: { id, name, email, role }
- Login timestamp
- Expiry timestamp

**Session Validation:**
- Check token existence on protected pages
- Validate expiry time
- Redirect to login if invalid/expired
- Refresh session on user activity

**Logout Functionality:**
- Clear all session data
- Clear sessionStorage
- Redirect to login page
- Display success toast

### 4. Route Protection

**Purpose:** Prevent unauthorized access to application pages.

**Protected Routes:**
- All pages except login require authentication
- Check session on page load
- Redirect to login if not authenticated
- Preserve intended destination for redirect after login

**Public Routes:**
- /login
- / (redirect to login or dashboard based on auth state)

### 5. Toast Notification System

**Purpose:** Display user feedback messages consistently.

**Toast Types:**
- Success (green with checkmark icon)
- Error (red with X icon)
- Warning (orange with exclamation icon)
- Info (blue with info icon)

**Toast Features:**
- Auto-dismiss after 3-5 seconds (configurable)
- Manual dismiss with X button
- Stack multiple toasts vertically
- Slide-in animation from top-right
- Progress bar showing time remaining
- Icon based on message type
- Responsive positioning

**Toast Positioning:**
- Desktop: Top-right corner
- Mobile: Top center, full width

**Usage Scenarios:**
- Login success/failure
- Form submission success/failure
- API errors
- Validation errors (summary)
- Session expiry warning
- Action confirmations

### 6. Client-Side Routing

**Purpose:** Navigate between pages without full page reload (optional SPA behavior).

**Implementation Options:**
- Full page navigation (simpler)
- OR Single Page Application approach (load content dynamically)
- Update URL with History API
- Handle browser back/forward buttons
- Maintain scroll position

**Route Definitions:**
- /login → Login page
- /dashboard → Dashboard page
- /products → Products list
- /products/create → Create product
- /products/:id → Product details
- /warehouses → Warehouses list
- /inventory → Inventory list
- /transactions → Transactions list
- /reports → Reports page

### 7. Loading States

**Purpose:** Provide feedback during page/data loading.

**Components:**
- Full-page loader (overlay with spinner)
- Inline content loaders (skeleton screens)
- Button loading states (spinner + disabled)
- Progress bars for long operations

**Design:**
- Consistent spinner style (dark blue)
- Smooth fade-in/fade-out
- Prevent user interaction during loading
- Accessible (screen reader announcements)

---

## File Structure Description

**HTML Pages:**
- login.html: Login page
- layout-template.html: Main layout template for other pages
- 404.html: Not found page
- 500.html: Server error page

**JavaScript Files:**
- auth.js: Authentication logic and session management
- navigation.js: Sidebar and routing logic
- toast.js: Toast notification system
- utils.js: Helper functions (API client, storage helpers)

**CSS Files:**
- Custom styles extending Tabler theme
- layout.css: Layout-specific styles
- auth.css: Login page styles
- components.css: Reusable components (toasts, modals)

**Route Handlers (Express):**
- Route definitions for serving HTML pages
- Middleware for checking authentication (server-side optional)
- API proxy routes if needed

---

## Configuration Settings

### Session Configuration

**Session Duration:** 24 hours
**Token Prefix:** ims_token_
**Storage:** sessionStorage (client-side)
**Auto-logout:** On session expiry or inactivity

### Toast Configuration

**Duration:** 4000ms (4 seconds)
**Position:** top-right
**Max Visible:** 3 toasts
**Animation Duration:** 300ms

### Navigation Configuration

**Sidebar Width:** 260px expanded, 60px collapsed
**Mobile Breakpoint:** 768px
**Transition Duration:** 300ms

---

## Validation Rules

### Login Form Validation

**Username/Email:**
- Required: Cannot be empty
- Minimum Length: 3 characters
- Format: Valid characters (alphanumeric, dots, underscores, @ for email)
- Error Message: "Username/Email is required and must be at least 3 characters"

**Password:**
- Required: Cannot be empty
- Minimum Length: 6 characters
- Error Message: "Password is required and must be at least 6 characters"

**Validation Timing:**
- On Blur: Validate individual field
- On Submit: Validate all fields
- On Input: Clear previous errors

---

## User Workflows

### Workflow 1: User Login

**Steps:**
1. User navigates to application URL
2. Application checks for existing session
3. If no session, redirect to login page
4. User enters username and password
5. User clicks Login button
6. Form validates inputs
7. If validation fails, display error toasts
8. If validation passes, show loading state
9. Mock authentication succeeds
10. Store session data
11. Display success toast
12. Redirect to dashboard
13. Show main application layout

**Error Paths:**
- Empty fields: Show validation errors
- Invalid format: Show format errors
- No fields selected: Prevent submission

### Workflow 2: Navigation Between Pages

**Steps:**
1. User clicks menu item in sidebar
2. Highlight active menu item
3. Update breadcrumb in header
4. Load requested page content
5. Update browser URL
6. Maintain sidebar state (open/closed)

### Workflow 3: User Logout

**Steps:**
1. User clicks Logout in sidebar or profile dropdown
2. Show confirmation modal (optional)
3. Clear session data from storage
4. Display "Logged out successfully" toast
5. Redirect to login page
6. Reset application state

### Workflow 4: Session Expiry

**Steps:**
1. User is inactive for 24 hours
2. Session expiry detected on next interaction
3. Display "Session expired, please login again" toast
4. Clear session data
5. Redirect to login page
6. Preserve intended destination

### Workflow 5: Responsive Navigation (Mobile)

**Steps:**
1. User opens application on mobile device
2. Sidebar is collapsed by default
3. User taps hamburger menu icon
4. Sidebar slides in from left
5. Overlay appears on main content
6. User selects menu item
7. Sidebar auto-closes
8. Content loads

---

## API Endpoints Integration

### Mock Authentication (Future Endpoint)

**Login (Placeholder):**
- Method: POST
- Endpoint: /api/v1/auth/login (future)
- Request Body: { username, password }
- Response: { token, user: { id, name, email, role } }
- Status: 200 OK or 401 Unauthorized

**Logout (Placeholder):**
- Method: POST
- Endpoint: /api/v1/auth/logout (future)
- Headers: Authorization: Bearer {token}
- Response: { message: "Logged out successfully" }
- Status: 200 OK

**Session Validation (Placeholder):**
- Method: GET
- Endpoint: /api/v1/auth/validate (future)
- Headers: Authorization: Bearer {token}
- Response: { valid: true, user: {...} }
- Status: 200 OK or 401 Unauthorized

---

## Testing Checklist

### Login Page Testing

- [ ] Login page loads without errors
- [ ] Form validation works for empty fields
- [ ] Form validation checks minimum lengths
- [ ] Error messages display correctly
- [ ] Mock authentication succeeds with any credentials
- [ ] Session data stored correctly
- [ ] Success toast displays after login
- [ ] Redirects to dashboard after login
- [ ] Remember me checkbox present (functional later)
- [ ] Enter key submits form
- [ ] Mobile responsive layout

### Layout Testing

- [ ] Sidebar displays correctly
- [ ] All navigation menu items present with icons
- [ ] Active menu item highlighted
- [ ] Sidebar collapse/expand works
- [ ] Header displays correctly
- [ ] Breadcrumb navigation shows current page
- [ ] User profile dropdown works
- [ ] Main content area responsive
- [ ] Footer displays (if included)
- [ ] Mobile hamburger menu functions

### Session Management Testing

- [ ] Session persists across page navigation
- [ ] Protected pages redirect to login when not authenticated
- [ ] Logout clears session and redirects to login
- [ ] Session expiry detection works
- [ ] Multiple tabs share session (same sessionStorage)
- [ ] Browser refresh maintains session

### Toast Notification Testing

- [ ] Success toast displays with green style
- [ ] Error toast displays with red style
- [ ] Warning toast displays with orange style
- [ ] Info toast displays with blue style
- [ ] Toasts auto-dismiss after timeout
- [ ] Manual dismiss works with X button
- [ ] Multiple toasts stack properly
- [ ] Toasts responsive on mobile
- [ ] Icons display correctly

### Responsive Testing

- [ ] Desktop layout (1920x1080)
- [ ] Laptop layout (1366x768)
- [ ] Tablet layout (768x1024)
- [ ] Mobile layout (375x667)
- [ ] Sidebar behavior on different screen sizes
- [ ] Header adjusts for mobile
- [ ] Content area scales appropriately

### Browser Testing

- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)

---

## Success Criteria

- Mock login page fully functional
- Session management working
- Main layout renders correctly
- Navigation menu operational
- Toast notifications displaying properly
- Responsive design across devices
- Route protection preventing unauthorized access
- Logout functionality working
- Ready to build feature pages in Phase 2

---

## Notes for Implementation

- Keep authentication logic modular for future real implementation
- Use CSS classes consistently with Tabler naming conventions
- Store session in sessionStorage (not localStorage) for security
- Implement proper HTML5 semantic elements
- Ensure accessibility (ARIA labels, keyboard navigation)
- Use smooth CSS transitions for better UX
- Validate all user inputs on client-side before submission
- Mock authentication should simulate realistic delays
- Document any custom CSS classes added
- Keep toast notification logic reusable across all pages

---

**Previous Phase:** [Phase 0: Project Setup](./phase-00-project-setup.md)  
**Next Phase:** [Phase 2: Dashboard & Analytics](./phase-02-dashboard-analytics.md)
