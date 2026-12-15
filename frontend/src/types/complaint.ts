export const COMPLAINT_CATEGORIES = [
  'Road damage and potholes',
  'Garbage and sanitation',
  'Water leakage',
  'Streetlight problems',
  'Drainage and waterlogging',
  'Public safety',
  'Other',
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export type ComplaintStatus =
  | 'submitted'
  | 'under_review'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface DepartmentBrief {
  id: number;
  name: string;
  slug: string;
}

export interface ComplaintUpdateItem {
  id: number;
  status: ComplaintStatus;
  message: string;
  department_name: string | null;
  created_at: string;
}

export interface PriorityHistoryItem {
  id: number;
  previous_priority: PriorityLevel | null;
  new_priority: PriorityLevel;
  score: number;
  factors: Record<string, unknown> | null;
  is_override: boolean;
  override_reason: string | null;
  created_at: string;
}

export interface Complaint {
  id: number;
  reference_code: string;
  citizen_id: number;
  department_id: number | null;
  department: DepartmentBrief | null;
  title: string;
  description: string;
  category: string;
  status: ComplaintStatus;
  severity_reported: PriorityLevel;
  priority: PriorityLevel;
  priority_score: number;
  priority_factors: Record<string, unknown> | null;
  address: string;
  latitude: number | null;
  longitude: number | null;
  additional_details: string | null;
  image_path: string | null;
  ai_suggested_category: string | null;
  ai_confidence: number | null;
  ai_status: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  updates: ComplaintUpdateItem[];
  priority_history: PriorityHistoryItem[];
}

export interface PaginatedComplaints {
  items: Complaint[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CitizenDashboardSummary {
  total_complaints: number;
  pending_complaints: number;
  in_progress_complaints: number;
  resolved_complaints: number;
  rejected_complaints: number;
  unread_notifications: number;
  status_distribution: Array<{ name: string; value: number }>;
  recent_complaints: Complaint[];
  recent_activity: ComplaintUpdateItem[];
}
