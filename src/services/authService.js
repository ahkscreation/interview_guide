const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || '';

export const authService = {
  async login(email, password) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin credentials are not configured in .env');
    }
    if (
      email.trim().toLowerCase() !== ADMIN_EMAIL.trim().toLowerCase() ||
      password !== ADMIN_PASSWORD
    ) {
      throw new Error('Invalid email or password');
    }
    return {
      access_token: 'local-admin-session',
      token_type: 'bearer',
      admin: { id: 1, email: ADMIN_EMAIL, full_name: 'Platform Admin' },
    };
  },

  async me() {
    return { id: 1, email: ADMIN_EMAIL, full_name: 'Platform Admin' };
  },

  async logout() {
    return { ok: true };
  },
};
