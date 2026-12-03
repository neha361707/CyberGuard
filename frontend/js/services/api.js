/**
 * CyberGuard REST API Client
 */
const API_BASE = '/api';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('cyberguard_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('cyberguard_token', token);
    } else {
      localStorage.removeItem('cyberguard_token');
    }
  }

  getToken() {
    return this.token;
  }

  logout() {
    this.setToken(null);
    localStorage.removeItem('cyberguard_user');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 && !endpoint.includes('/auth/login')) {
          this.logout();
          window.dispatchEvent(new CustomEvent('auth:expired'));
        }
        const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
        throw new Error(errorMsg);
      }

      return data;
    } catch (err) {
      console.error(`API Error on ${endpoint}:`, err);
      throw err;
    }
  }

  // Auth
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async register(name, email, password, confirm_password) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirm_password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updatePassword(current_password, new_password, confirm_new_password) {
    return this.request('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, new_password, confirm_new_password })
    });
  }

  // Dashboard
  async getDashboard() {
    return this.request('/dashboard');
  }

  // Assessment
  async getAssessmentQuestions() {
    return this.request('/assessment/questions');
  }

  async submitAssessment(answers) {
    return this.request('/assessment/submit', {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
  }

  async getAssessmentHistory() {
    return this.request('/assessment/history');
  }

  async getAssessmentDetail(id) {
    return this.request(`/assessment/${id}`);
  }

  // Checklist
  async getChecklist() {
    return this.request('/checklist');
  }

  async toggleChecklistItem(id, completed = undefined) {
    return this.request(`/checklist/${id}`, {
      method: 'PUT',
      body: JSON.stringify(completed !== undefined ? { completed } : {})
    });
  }

  async resetChecklist() {
    return this.request('/checklist/reset', {
      method: 'POST'
    });
  }

  // Quiz
  async getQuizQuestions() {
    return this.request('/quiz/questions');
  }

  async submitQuiz(answers) {
    return this.request('/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
  }

  async getQuizHistory() {
    return this.request('/quiz/history');
  }

  // Recommendations
  async getRecommendations() {
    return this.request('/recommendations');
  }

  // Profile
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(name) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify({ name })
    });
  }
}

window.apiClient = new ApiService();
