/**
 * StockFlow - Authentication Module
 * Mock authentication system (JWT-ready)
 */

class AuthManager {
    constructor() {
        this.sessionKey = CONFIG.SESSION.KEY;
        this.sessionTimeout = CONFIG.SESSION.TIMEOUT;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const session = this.getSession();
        if (!session) return false;

        // Check if session has expired
        const now = Date.now();
        if (now > session.expiresAt) {
            this.logout();
            return false;
        }

        return true;
    }

    /**
     * Get current session
     */
    getSession() {
        const sessionData = localStorage.getItem(this.sessionKey);
        if (!sessionData) return null;

        try {
            return JSON.parse(sessionData);
        } catch (error) {
            console.error('Invalid session data:', error);
            this.logout();
            return null;
        }
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        const session = this.getSession();
        return session ? session.user : null;
    }

    /**
     * Login (Mock implementation)
     */
    async login(username, password, rememberMe = false) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Mock authentication (accept any non-empty credentials for now)
        if (!username || !password) {
            throw new Error('Username and password are required');
        }

        // Validate minimum length
        if (username.length < 3 || password.length < 3) {
            throw new Error('Username and password must be at least 3 characters');
        }

        // Create mock user session
        const user = {
            id: 1,
            username: username,
            email: `${username}@stockflow.com`,
            fullName: username.charAt(0).toUpperCase() + username.slice(1),
            role: username === 'admin' ? 'admin' : username === 'manager' ? 'manager' : 'user',
            avatar: null,
        };

        // Adjust session timeout based on remember me
        const sessionTimeout = rememberMe ? (30 * 24 * 60 * 60 * 1000) : this.sessionTimeout; // 30 days vs 24 hours

        const session = {
            user: user,
            token: this.generateMockToken(),
            createdAt: Date.now(),
            expiresAt: Date.now() + sessionTimeout,
            rememberMe: rememberMe,
        };

        // Save session
        localStorage.setItem(this.sessionKey, JSON.stringify(session));

        return user;
    }

    /**
     * Logout
     */
    logout() {
        localStorage.removeItem(this.sessionKey);
        // Redirect to login page
        window.location.href = '/';
    }

    /**
     * Generate mock JWT token
     */
    generateMockToken() {
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            sub: '1',
            exp: Date.now() + this.sessionTimeout,
            iat: Date.now(),
        }));
        const signature = btoa('mock-signature');
        return `${header}.${payload}.${signature}`;
    }

    /**
     * Extend session
     */
    extendSession() {
        const session = this.getSession();
        if (session) {
            session.expiresAt = Date.now() + this.sessionTimeout;
            localStorage.setItem(this.sessionKey, JSON.stringify(session));
        }
    }

    /**
     * Update user profile
     */
    updateUserProfile(updates) {
        const session = this.getSession();
        if (session) {
            session.user = { ...session.user, ...updates };
            localStorage.setItem(this.sessionKey, JSON.stringify(session));
        }
    }
}

// Create global auth instance
const auth = new AuthManager();
