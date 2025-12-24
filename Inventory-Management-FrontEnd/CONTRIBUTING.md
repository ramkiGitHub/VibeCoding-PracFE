# Contributing to StockFlow

Thank you for your interest in contributing to StockFlow! This document provides guidelines and instructions for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

## 🤝 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for everyone. Please be respectful and professional in all interactions.

### Expected Behavior

- Use welcoming and inclusive language
- Respect differing viewpoints and experiences
- Accept constructive criticism gracefully
- Focus on what's best for the community
- Show empathy towards others

## 🚀 Getting Started

### Prerequisites

1. Node.js >= 22.0.0
2. npm >= 10.0.0
3. Git
4. Code editor (VS Code recommended)

### Setup Development Environment

```bash
# Fork and clone the repository
git clone https://github.com/your-username/stockflow-frontend.git
cd stockflow-frontend

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Start development server
npm run dev
```

### Project Structure Understanding

Review the project structure in `README.md` to understand how the codebase is organized.

## 💻 Development Process

### Branch Strategy

1. **main** - Production-ready code
2. **develop** - Integration branch for features
3. **feature/*** - New features
4. **bugfix/*** - Bug fixes
5. **hotfix/*** - Urgent production fixes

### Creating a Feature Branch

```bash
# Update your local repository
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/your-feature-name
```

### Working on Your Feature

1. Make small, focused commits
2. Write clear commit messages
3. Test your changes thoroughly
4. Update documentation as needed
5. Follow coding standards

## 🔄 Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] Documentation is updated
- [ ] Commit messages are clear
- [ ] Branch is up to date with develop

### Submitting a Pull Request

1. **Push your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create Pull Request**
   - Go to repository on GitHub
   - Click "New Pull Request"
   - Select your branch
   - Fill in PR template

3. **PR Description Should Include**
   - What changes were made
   - Why the changes were necessary
   - How to test the changes
   - Screenshots (if UI changes)
   - Related issue numbers

### Code Review Process

- At least one approval required
- Address all review comments
- Make requested changes promptly
- Update tests if needed

## 📏 Coding Standards

### JavaScript Style Guide

```javascript
// Use ES6+ features
const apiUrl = process.env.API_BASE_URL;

// Arrow functions for callbacks
fetchData().then(data => processData(data));

// Async/await for asynchronous operations
async function getData() {
    try {
        const response = await fetch(apiUrl);
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
    }
}

// Descriptive variable names
const userAuthentication = true;
const productInventoryCount = 150;

// Constants in UPPER_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_TIMEOUT = 30000;
```

### HTML Standards

```html
<!-- Semantic HTML5 -->
<header>
    <nav>...</nav>
</header>
<main>
    <section>...</section>
</main>

<!-- Accessibility attributes -->
<button aria-label="Close" role="button">
    <span aria-hidden="true">&times;</span>
</button>

<!-- Data attributes for JS hooks -->
<div data-action="delete" data-id="123">
```

### CSS Guidelines

```css
/* Use CSS custom properties */
:root {
    --primary-color: #1e3a8a;
    --text-color: #333;
}

/* BEM naming convention */
.card { }
.card__header { }
.card__body { }
.card--featured { }

/* Mobile-first approach */
.container {
    width: 100%;
}

@media (min-width: 768px) {
    .container {
        width: 750px;
    }
}
```

### File Naming

- Use kebab-case for files: `product-list.js`
- Be descriptive: `warehouse-inventory-chart.js`
- Group related files in directories

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks

### Examples

```
feat(products): add bulk delete functionality

Implemented bulk delete feature allowing users to select
multiple products and delete them in a single operation.

Closes #123
```

```
fix(api): handle network timeout errors

Added proper error handling for API timeout scenarios
and display user-friendly error messages.

Fixes #456
```

## 🧪 Testing Guidelines

### Manual Testing Checklist

- [ ] Feature works as expected
- [ ] Error cases handled properly
- [ ] UI is responsive on all screen sizes
- [ ] No console errors
- [ ] Accessibility requirements met
- [ ] Performance is acceptable

### Browser Testing

Test on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### API Testing

```javascript
// Test API integration
async function testAPI() {
    try {
        const response = await fetch('/api/v1/products');
        console.assert(response.ok, 'API should return 200');
        const data = await response.json();
        console.assert(Array.isArray(data.data), 'Data should be array');
    } catch (error) {
        console.error('API test failed:', error);
    }
}
```

## 📚 Documentation

### Code Comments

```javascript
/**
 * Fetches product data from the API
 * @param {string} productId - The product ID
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Product data
 */
async function getProduct(productId, options = {}) {
    // Implementation
}
```

### Documentation Updates

When adding new features:
1. Update README.md if needed
2. Add/update JSDoc comments
3. Update relevant guides in `docs/`
4. Add entry to CHANGELOG.md

## 🐛 Reporting Bugs

### Bug Report Should Include

1. **Description**: Clear description of the bug
2. **Steps to Reproduce**: Detailed steps
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Screenshots**: If applicable
6. **Environment**: Browser, OS, Node version
7. **Logs**: Console errors or server logs

### Bug Report Template

```markdown
**Description**
A clear description of the bug.

**To Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What you expected to happen.

**Screenshots**
Add screenshots if applicable.

**Environment:**
 - OS: [e.g. Windows 11]
 - Browser: [e.g. Chrome 120]
 - Node Version: [e.g. 22.0.0]
```

## 💡 Feature Requests

### Feature Request Should Include

1. **Problem Statement**: What problem does this solve?
2. **Proposed Solution**: Your suggested implementation
3. **Alternatives**: Other solutions considered
4. **Additional Context**: Any other relevant information

## 📞 Getting Help

- Open an issue for bugs or features
- Check existing issues before creating new ones
- Be patient and respectful

## 🎯 Development Tips

1. **Keep PRs Small**: Smaller PRs are easier to review
2. **Test Thoroughly**: Test before submitting
3. **Document Changes**: Update docs with code
4. **Ask Questions**: Don't hesitate to ask for clarification
5. **Stay Updated**: Keep your fork synchronized

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to StockFlow! 🚀
