import { apiRequest } from './api';
import type {
  CitizenDashboardSummary,
  Complaint,
  PaginatedComplaints,
} from '../types/complaint';

export const complaintService = {
  submitComplaint(formData: FormData): Promise<Complaint> {
    return apiRequest<Complaint>('/complaints', {
      method: 'POST',
      body: formData,
    });
  },

  getMySummary(): Promise<CitizenDashboardSummary> {
    return apiRequest<CitizenDashboardSummary>('/complaints/my/summary');
  },

  getMyComplaints(params: {
    status?: string;
    category?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedComplaints> {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.category) query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.page_size) query.set('page_size', String(params.page_size));
    const qs = query.toString();
    return apiRequest<PaginatedComplaints>(`/complaints/my${qs ? `?${qs}` : ''}`);
  },

  getComplaintById(id: number): Promise<Complaint> {
    return apiRequest<Complaint>(`/complaints/${id}`);
  },
};
