const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_URL;
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('agrigrow_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('agrigrow_token');
        localStorage.removeItem('agrigrow_user');
        window.location.href = '/auth/login';
      }
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || 'Request failed');
    }

    if (response.status === 204) return undefined as T;
    return response.json();
  }

  async get<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Auth
  async register(data: any) { return this.post('/auth/register', data); }
  async login(data: any) { return this.post('/auth/login', data); }
  async getMe() { return this.get('/auth/me'); }
  async getProfile() { return this.get('/auth/profile'); }
  async updateProfile(data: any) { return this.put('/auth/profile', data); }

  // Fields
  async listFields() { return this.get('/fields/'); }
  async createField(data: any) { return this.post('/fields/', data); }
  async getField(id: number) { return this.get(`/fields/${id}`); }
  async updateField(id: number, data: any) { return this.put(`/fields/${id}`, data); }
  async deleteField(id: number) { return this.delete(`/fields/${id}`); }

  // Soil
  async listSoilRecords() { return this.get('/soil/'); }
  async createSoilRecord(data: any) { return this.post('/soil/', data); }
  async analyzeSoil(data: any) { return this.post('/soil/analyze', data); }
  async getSoilRecord(id: number) { return this.get(`/soil/${id}`); }

  // Crops
  async listCrops(params?: { search?: string; season?: string; soil_type?: string }) {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.season) query.set('season', params.season);
    if (params?.soil_type) query.set('soil_type', params.soil_type);
    const qs = query.toString();
    return this.get(`/crops/${qs ? '?' + qs : ''}`);
  }
  async getCrop(slug: string) { return this.get(`/crops/${slug}`); }

  // Recommendations
  async createRecommendation(data: any) { return this.post('/recommendations/', data); }
  async listRecommendations() { return this.get('/recommendations/'); }
  async getRecommendation(id: number) { return this.get(`/recommendations/${id}`); }

  // Farm
  async listFarmRecords() { return this.get('/farm/records'); }
  async createFarmRecord(data: any) { return this.post('/farm/records', data); }
  async listExpenses() { return this.get('/farm/expenses'); }
  async createExpense(data: any) { return this.post('/farm/expenses', data); }
  async getExpenseSummary() { return this.get('/farm/expenses/summary'); }
  async listHarvests() { return this.get('/farm/harvest'); }
  async createHarvest(data: any) { return this.post('/farm/harvest', data); }
  async getHarvestSummary() { return this.get('/farm/harvest/summary'); }

  // Weather
  async getWeather(lat: number, lon: number) {
    return this.get(`/weather/?lat=${lat}&lon=${lon}`);
  }

  // Assistant
  async chatWithAssistant(message: string, context?: any) {
    return this.post('/assistant/', { message, context });
  }

  // Notifications
  async listNotifications() { return this.get('/misc/notifications'); }
  async markNotificationRead(id: number) { return this.put(`/misc/notifications/${id}/read`); }

  // Saved
  async listSavedItems(type?: string) {
    const qs = type ? `?item_type=${type}` : '';
    return this.get(`/misc/saved${qs}`);
  }
  async createSavedItem(data: any) { return this.post('/misc/saved', data); }
  async deleteSavedItem(id: number) { return this.delete(`/misc/saved/${id}`); }

  // Schemes
  async listSchemes(state?: string) {
    const qs = state ? `?state=${state}` : '';
    return this.get(`/misc/schemes${qs}`);
  }

  // News
  async listNews(state?: string, category?: string) {
    const query = new URLSearchParams();
    if (state) query.set('state', state);
    if (category) query.set('category', category);
    const qs = query.toString();
    return this.get(`/misc/news${qs ? '?' + qs : ''}`);
  }

  // Admin
  async getAdminDashboard() { return this.get('/admin/dashboard'); }
  async listAdminUsers() { return this.get('/admin/users'); }
  async listAdminCrops() { return this.get('/admin/crops'); }
}

export const api = new ApiClient();
