export type Role = 'admin' | 'user'

export interface Profile {
  id: string
  full_name: string | null
  role: Role
  created_at: string
}

export interface Mill {
  id: string
  company_code: string | null
  trader_name: string | null
  group_name: string | null
  company_name: string | null
  mill_name: string
  uml_id: string | null
  province: string | null
  supplier_level: string | null
  supplier_status: string | null
  buyer_no_buy_list: string | null
  total_score: number | null
  certification: string | null
  recommendation_level: string | null
  created_at: string
}

export interface Grievance {
  id: string
  grievance_id: string | null
  date_received: string | null
  complainant: string | null
  grievance_category: string | null
  subject: string | null
  grievance_subject_group: string | null
  risk_classification: string | null
  grievance_status: string | null
  date_closed: string | null
  created_at: string
}

export interface PaginatedResult<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}
