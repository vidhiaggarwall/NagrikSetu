import { apiRequest } from './api';
import type { Complaint, ComplaintStatus, PaginatedComplaints, PriorityLevel } from '../types/complaint';

export interface DepartmentItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  contact_email: string | null;
  is_active: boolean;
}

export interface DepartmentPerformance {
  id: number;
  name: string;
  total: number;
  resolved: number;
  open: number;
}

export interface AdminOverview {
  total_complaints: number;
  pending_complaints: number;
  in_progress_complaints: number;
  resolved_complaints: number;
  high_priority_complaints: number;
  average_resolution_hours: number | null;
  department_performance: DepartmentPerformance[];
}

export interface CitizenDirectoryItem {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  complaint_count: number;
}

export const adminService = {
  getOverview(): Promise<AdminOverview> {
    return apiRequest<AdminOverview>('/admin/overview');
  },

  getComplaints(params: {
    status?: string;
    category?: string;
    priority?: string;
    department_id?: string;
    search?: string;
    sort_by?: string;
    sort_dir?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedComplaints> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return apiRequest<PaginatedComplaints>(`/admin/complaints${qs ? `?${qs}` : ''}`);
  },

  assignDepartment(complaintId: number, departmentId: number, notes?: string): Promise<Complaint> {
    return apiRequest<Complaint>(`/admin/complaints/${complaintId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ department_id: departmentId, notes: notes || null }),
    });
  },

  updateStatus(
    complaintId: number,
    payload: { status: ComplaintStatus; message: string; resolution_notes?: string }
  ): Promise<Complaint> {
    return apiRequest<Complaint>(`/admin/complaints/${complaintId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  overridePriority(
    complaintId: number,
    payload: { priority: PriorityLevel; reason: string }
  ): Promise<Complaint> {
    return apiRequest<Complaint>(`/admin/complaints/${complaintId}/priority-override`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getDepartments(): Promise<DepartmentItem[]> {
    return apiRequest<DepartmentItem[]>('/admin/departments');
  },

  createDepartment(payload: {
    name: string;
    description?: string;
    contact_email?: string;
  }): Promise<DepartmentItem> {
    return apiRequest<DepartmentItem>('/admin/departments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getUsers(): Promise<CitizenDirectoryItem[]> {
    return apiRequest<CitizenDirectoryItem[]>('/admin/users');
  },
};
