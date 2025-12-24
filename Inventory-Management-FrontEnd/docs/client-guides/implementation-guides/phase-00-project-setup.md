# Phase 0: Project Setup & Infrastructure

## Overview

This phase establishes the foundational structure for the Inventory Management Frontend application. It includes Node.js Express server setup, Tabler Admin template integration, Docker containerization, configuration management, and project documentation.

**Estimated Duration:** 4-6 hours

---

## Objectives

- Initialize Node.js v22 Express application
- Integrate Tabler Admin template (free tier)
- Configure Docker with multi-stage build
- Set up environment-based configuration
- Create project documentation
- Implement professional dark blue and white color theme

---

## Features to Implement

### 1. Node.js Express Server Setup

**Purpose:** Create the foundation Express server to serve HTML pages and static assets.

**Requirements:**
- Express server running on port 9000 (configurable via .env)
- Static file serving for CSS, JavaScript, and assets
- View engine setup for HTML rendering (or static HTML serving)
- CORS configuration for backend API communication
- Request logging middleware
- Error handling middleware
- Graceful shutdown handling

### 2. Tabler Admin Template Integration

**Purpose:** Integrate professional admin template for consistent UI/UX.

**Requirements:**
- Download Tabler Admin free template (latest version)
- Extract and organize template assets (CSS, JS, icons, fonts)
- Customize color scheme to dark blue and white professional theme
- Configure template variables for branding
- Preserve template structure for maintainability
- Set up proper asset organization in public folder

**Color Theme:**
- Primary: Professional dark blue (#1e3a8a or similar)
- Secondary: White (#ffffff)
- Accent: Light blue for highlights
- Text: Dark gray on white backgrounds, white on dark backgrounds
- Success: Green, Warning: Orange, Danger: Red, Info: Light blue

### 3. Project Structure

**Directory Organization:**

- Root level: server.js, package.json, Dockerfile, docker-compose.yml
- /public: Static assets (CSS, JS, images, fonts, icons)
- /views: HTML pages or templates
- /routes: Express route handlers
- /middleware: Custom middleware functions
- /config: Configuration loaders
- /utils: Utility functions (API client, validators, helpers)
- /docs: All documentation files
- /logs: Application logs (git-ignored)

### 4. Configuration Files

**Environment Files:**

**.env** - Development configuration
- NODE_ENV=development
- PORT=9000
- API_BASE_URL=http://localhost:8000/api/v1
- LOG_LEVEL=debug
- SESSION_SECRET (randomly generated)

**.env.example** - Template for developers
- Contains all configuration keys with placeholder values
- Includes comments explaining each setting

**.env.docker** - Docker-specific configuration
- API_BASE_URL=http://backend:8000/api/v1
- Container-specific settings
- Network configuration

**.gitignore**
- node_modules, logs, .env files
- OS-specific files
- IDE configuration
- Docker volumes
- Temporary files

**.dockerignore**
- node_modules, .git, logs
- Documentation files
- Development-only files
- Test files

### 5. Docker Configuration

**Dockerfile Requirements:**
- Base image: node:22-alpine
- Multi-stage build (builder + production)
- Builder stage: Install dependencies, copy source
- Production stage: Copy only necessary files
- Non-root user for security
- Health check configuration
- Optimized layer caching

**docker-compose.yml Requirements:**
- Service: inventory-frontend
- Port mapping: 9000:9000
- Environment file reference: .env.docker
- Volume mounts for development (optional)
- Network configuration for backend communication
- Restart policy
- Health check
- No version specification (modern Docker Compose format)

### 6. Package Dependencies

**Production Dependencies:**
- express: Web server framework
- dotenv: Environment variable management
- cors: Cross-origin resource sharing
- helmet: Security headers
- compression: Response compression
- morgan: HTTP request logging
- express-session: Session management (for future auth)

**Development Dependencies:**
- nodemon: Auto-restart during development
- eslint: Code linting (optional but recommended)
- prettier: Code formatting (optional)

### 7. Project Documentation

**README.md:**
- Project title and description
- Features overview
- Technology stack
- Prerequisites (Node.js v22, Docker)
- Installation instructions (local and Docker)
- Configuration guide
- Usage instructions
- Project structure overview
- Contributing guidelines reference
- License information
- Contact/support information

**CONTRIBUTING.md:**
- Code of conduct
- How to contribute
- Development setup
- Coding standards
- Branch naming conventions
- Commit message format
- Pull request process
- Testing requirements
- Documentation requirements

**CHANGELOG.md:**
- Version format (semantic versioning)
- Current version: 1.0.0
- Initial release notes
- Date: December 24, 2025
- Features in initial release
- Template for future updates

**LICENSE (MIT):**
- Standard MIT License text
- Copyright year: 2025
- Copyright holder: Your organization/name

### 8. Favicon and Icons

**Requirements:**
- Professional favicon (inventory/warehouse themed)
- Multiple sizes: 16x16, 32x32, 48x48, 64x64
- PNG and ICO formats
- Apple touch icon (180x180)
- Android chrome icons (192x192, 512x512)
- Manifest.json for PWA support (optional)

**Icon Sources:**
- Tabler Icons (included with template)
- Use for buttons, navigation, actions
- Consistent icon style throughout application

---

## File Structure Description

**Root Directory:**
- server.js or app.js: Main application entry point
- package.json: Project dependencies and scripts
- Dockerfile: Container build instructions
- docker-compose.yml: Multi-container configuration
- .gitignore: Git ignore rules
- .dockerignore: Docker ignore rules
- .env: Local environment variables (git-ignored)
- .env.example: Environment template
- .env.docker: Docker environment variables
- README.md: Project documentation
- CONTRIBUTING.md: Contribution guidelines
- CHANGELOG.md: Version history
- LICENSE: MIT license file

**Public Directory Structure:**
- /public/css: Compiled CSS from Tabler + custom styles
- /public/js: JavaScript files (Tabler + custom)
- /public/img: Images, logos, icons
- /public/fonts: Web fonts
- /public/favicon: Favicon files

**Views Directory:**
- HTML files for each page (to be created in later phases)
- Organized by feature (products, warehouses, inventory, etc.)

---

## Configuration Settings

### Server Configuration

**Port:** 9000 (configurable)
**Host:** 0.0.0.0 (for Docker compatibility)
**Trust Proxy:** Enable if behind reverse proxy

### API Configuration

**Base URL:** Backend API URL with /api/v1 path
**Timeout:** 30 seconds for API requests
**Retry Logic:** Optional retry on network failures

### Session Configuration

**Secret:** Random secure string (generate using crypto)
**Cookie Settings:**
- httpOnly: true
- secure: true (production only)
- sameSite: 'lax'
- maxAge: 24 hours

### Security Headers

**Helmet Configuration:**
- Content Security Policy
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: no-referrer

### Logging

**Development:** Detailed logs to console
**Production:** Log to file with rotation
**Format:** Combined (Apache-style) or JSON

---

## NPM Scripts

**Required Scripts:**

- start: Production server start
- dev: Development with nodemon
- docker:build: Build Docker image
- docker:up: Start docker-compose
- docker:down: Stop docker-compose
- lint: Run ESLint (if configured)
- format: Run Prettier (if configured)

---

## Testing Checklist

### Local Development Testing

- [ ] Server starts successfully on port 9000
- [ ] Environment variables load correctly from .env
- [ ] Static files serve properly
- [ ] Tabler template loads with custom theme
- [ ] Favicon displays correctly in browser
- [ ] No console errors on page load
- [ ] CORS configured for API communication
- [ ] Graceful shutdown on SIGTERM/SIGINT

### Docker Testing

- [ ] Docker image builds successfully
- [ ] Multi-stage build reduces image size
- [ ] Container starts and runs healthy
- [ ] Port 9000 accessible from host
- [ ] Environment variables load from .env.docker
- [ ] Health check passes
- [ ] Container restarts on failure
- [ ] Logs accessible via docker logs

### Documentation Testing

- [ ] README instructions accurate
- [ ] All links in documentation work
- [ ] Installation steps verified
- [ ] Configuration examples tested
- [ ] License file present
- [ ] Changelog initialized

### Template Integration Testing

- [ ] Tabler CSS loads without errors
- [ ] Tabler JavaScript functions properly
- [ ] Icons display correctly
- [ ] Color theme applied consistently
- [ ] Responsive design works on mobile
- [ ] Dark blue and white theme visible

---

## Validation Rules

N/A for this phase (infrastructure only)

---

## User Workflows

N/A for this phase (no user-facing features yet)

---

## API Endpoints Integration

### Health Check (Optional)

**Purpose:** Verify backend connectivity

**Endpoint:** GET /health
**Usage:** Display backend status on frontend health page

---

## Success Criteria

- Express server running on port 9000
- Tabler template integrated with custom theme
- Docker builds and runs successfully
- All configuration files created
- Documentation complete and accurate
- Project structure organized and scalable
- Ready for Phase 1 development

---

## Notes for Implementation

- Keep Tabler template files organized separately from custom code
- Use CSS variables for theme customization (maintainable)
- Implement environment variable validation on startup
- Add graceful error handling for missing configuration
- Document any Tabler template customizations
- Use semantic versioning from start
- Ensure Docker image is production-ready (security, optimization)

---

**Next Phase:** [Phase 1: Authentication & Layout](./phase-01-authentication-layout.md)
