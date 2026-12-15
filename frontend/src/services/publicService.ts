import { apiRequest } from './api';

export interface PublicMapComplaint {
  id: number;
  reference_code: string;
  title: string;
  category: string;
  status: string;
  priority: string;
  area_label: string;
  latitude: number;
  longitude: number;
  department_name: string | null;
  created_at: string;
}

export interface PublicPlatformStats {
  total_complaints: number;
  resolved_complaints: number;
  active_complaints: number;
  departments_count: number;
}

export interface PublicTrackedComplaint {
  reference_code: string;
  title: string;
  category: string;
  status: string;
  priority: string;
  priority_score: number;
  area_label: string;
  department_name: string | null;
  created_at: string;
  updated_at: string;
  updates: Array<{
    status: string;
    message: string;
    department_name: string | null;
    created_at: string;
  }>;
}

export const publicService = {
  getStats(): Promise<PublicPlatformStats> {
    return apiRequest<PublicPlatformStats>('/public/stats', { auth: false });
  },

  trackByReference(referenceCode: string): Promise<PublicTrackedComplaint> {
    return apiRequest<PublicTrackedComplaint>(
      `/public/complaints/track/${encodeURIComponent(referenceCode.trim().toUpperCase())}`,
      { auth: false }
    );
  },

  getMapComplaints(params: {
    category?: string;
    status?: string;
    priority?: string;
    days?: string;
    search?: string;
  }): Promise<PublicMapComplaint[]> {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.status) query.set('status', params.status);
    if (params.priority) query.set('priority', params.priority);
    if (params.days) query.set('days', params.days);
    if (params.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<PublicMapComplaint[]>(`/public/complaints/map${qs ? `?${qs}` : ''}`, {
      auth: false,
    });
  },
};
