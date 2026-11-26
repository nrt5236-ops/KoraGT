const crypto = require('crypto');

class AuthBuffer {
    constructor() {
        this.adminUsername = process.env.ADMIN_USERNAME || 'admin';
        this.passwordHash = process.env.ADMIN_PASSWORD_HASH || '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';

        this.activeSessions = new Map();
        this.sessionTtlMs = 30 * 60 * 1000; // 30-minute token TTL
    }

    verifyPassword(plainPassword) {
        const hash = crypto.createHash('sha256').update(plainPassword).digest('hex');
        return hash === this.passwordHash;
    }

    createSession() {
        const token = 'kgt_sess_' + crypto.randomBytes(32).toString('hex');
        const expiresAt = Date.now() + this.sessionTtlMs;
        this.activeSessions.set(token, { expiresAt });
        return { token, expiresInSeconds: this.sessionTtlMs / 1000 };
    }

    validateSession(authHeader) {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return { valid: false, reason: 'Missing or malformed authorization bearer token.' };
        }

        const token = authHeader.split(' ')[1];
        const session = this.activeSessions.get(token);

        if (!session) {
            return { valid: false, reason: 'Invalid or unrecognized session token.' };
        }

        if (Date.now() > session.expiresAt) {
            this.activeSessions.delete(token);
            return { valid: false, reason: 'Session token expired. Re-authentication required.' };
        }

        return { valid: true };
    }

    revokeSession(authHeader) {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return false;
        }
        const token = authHeader.split(' ')[1];
        return this.activeSessions.delete(token);
    }
}

module.exports = AuthBuffer;