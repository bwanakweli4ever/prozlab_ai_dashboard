// User types
export interface User {
  id: string
  email: string | null
  first_name: string | null
  last_name: string | null
  is_active: boolean | null
  is_superuser: boolean | null
  is_verified?: boolean | null
  created_at?: string | null
  is_flagged?: boolean | null
  is_banned?: boolean | null
  fraud_score?: number | null
}

export interface FraudSignal {
  code: string
  severity: "low" | "medium" | "high" | "critical"
  message: string
  score: number
}

export interface FraudCandidate {
  user_id: string
  email: string
  first_name?: string | null
  last_name?: string | null
  is_active: boolean
  is_flagged: boolean
  is_banned: boolean
  fraud_score: number
  fraud_signals: FraudSignal[]
  ban_reason?: string | null
  fraud_notes?: string | null
  flagged_at?: string | null
  banned_at?: string | null
  fraud_scanned_at?: string | null
  profile_id?: string | null
  profile_verification_status?: string | null
  skill_verification_status?: string | null
  risk_level: string
}

export interface UserCreate {
  email: string
  password: string
  first_name?: string | null
  last_name?: string | null
  is_active?: boolean | null
  is_superuser?: boolean | null
}

export interface UserLogin {
  email: string
  password: string
  remember_me?: boolean
}

// Professional profile types
export interface ProzProfileResponse {
  id: string
  user_id?: string
  first_name: string
  last_name: string
  email: string
  phone_number?: string
  profile_image_url?: string
  /** Original file name of the CV saved on this profile (the file itself is private). */
  resume_filename?: string | null
  resume_uploaded_at?: string | null
  bio?: string
  location?: string
  years_experience?: number
  hourly_rate?: number
  availability?: string
  education?: string
  certifications?: string
  website?: string
  linkedin?: string
  preferred_contact_method?: string
  verification_status: "pending" | "verified" | "rejected"
  is_featured: boolean
  rating: number
  review_count: number
  email_verified: boolean
  specialties?: string[]
  skills?: string[]
  portfolio_links?: string[]
  skill_verification_status?: string
  experience_level?: string
  predicted_success_score?: number
  created_at: string
  updated_at?: string
  // Analytics fields
  profile_views?: number
  message_count?: number
  unread_message_count?: number
  inquiry_count?: number
  response_rate?: number
}

export interface ProzProfileUpdate {
  first_name?: string
  last_name?: string
  phone_number?: string
  profile_image_url?: string
  bio?: string
  location?: string
  years_experience?: number
  hourly_rate?: number
  availability?: string
  education?: string
  certifications?: string
  website?: string
  linkedin?: string
  preferred_contact_method?: string
  verification_status?: "pending" | "verified" | "rejected"
  is_featured?: boolean
  specialties?: string[]
}

export interface ProzProfileCreate {
  first_name: string
  last_name: string
  email: string
  phone_number?: string
  bio: string
  location: string
  years_experience: number
  hourly_rate: number
  availability: string
  education: string
  certifications?: string
  website?: string
  linkedin?: string
  preferred_contact_method: string
  skills?: string[]
  work_types?: string[]
  experience_level?: string
  portfolio_links?: string[]
  onboarding_completed?: boolean
}

export interface ProzProfileUpdate {
  first_name?: string
  last_name?: string
  phone_number?: string
  bio?: string
  location?: string
  years_experience?: number
  hourly_rate?: number
  availability?: string
  education?: string
  certifications?: string
  website?: string
  linkedin?: string
  preferred_contact_method?: string
}

// Public profile types
export interface PublicProzProfileCard {
  id: string
  first_name: string
  last_name: string
  profile_image_url?: string
  bio?: string
  location?: string
  years_experience?: number
  hourly_rate?: number
  availability?: string
  verification_status: string
  is_featured: boolean
  rating: number
  review_count: number
  specialties: string[]
}

export interface PublicProzProfileWithReviews extends PublicProzProfileCard {
  education?: string
  certifications?: string
  website?: string
  linkedin?: string
  created_at: string
  reviews: PublicReviewResponse[]
}

export interface PublicReviewResponse {
  id: string
  client_name: string
  rating: number
  review_text?: string
  created_at: string
}

// Admin types
export interface AdminDashboardResponse {
  stats: VerificationStatsAdmin
  recent_submissions: AdminProfileListItem[]
  pending_reviews: AdminProfileListItem[]
  recent_verifications: VerificationHistoryItem[]
}

export interface AdminProfileListItem {
  id: string
  first_name: string
  last_name: string
  email: string
  profile_image_url?: string
  location?: string
  years_experience?: number
  verification_status: string
  is_featured: boolean
  rating: number
  review_count: number
  created_at: string
  updated_at: string
}

export interface VerificationStatsAdmin {
  total_profiles: number
  pending_verification: number
  verified_profiles: number
  rejected_profiles: number
  profiles_this_week: number
  verifications_this_week: number
  avg_verification_time_hours?: number | null
  pending_oldest_date?: string
  pending_skill_reviews?: number
  verified_skills?: number
  rejected_skills?: number
}

export interface SkillVerificationListItem {
  id: string
  first_name: string
  last_name: string
  email: string
  profile_image_url?: string
  location?: string
  years_experience?: number
  verification_status: string
  skill_verification_status: string
  verification_score: number
  evidence_count: number
  identity_items: number
  work_experience_items: number
  submitted_at?: string
  created_at: string
  updated_at: string
}

export interface SkillVerificationDetail {
  profile: SkillVerificationListItem
  evidences: Array<{
    id: string
    type: string
    title: string
    url?: string
    description?: string
    referrer_name?: string
    referrer_email?: string
    referrer_relationship?: string
    referrer_message?: string
    status: string
    admin_notes?: string
    metadata?: Record<string, unknown>
    created_at: string
  }>
  requirements_met: Record<string, boolean>
  admin_notes?: string
  reviewed_at?: string
  reviewed_by?: string
}

export interface VerificationHistoryItem {
  id: string
  profile_id: string
  old_status: string
  new_status: string
  admin_user_id?: string
  admin_notes?: string
  rejection_reason?: string
  created_at: string
}

// Task Management types
export interface ServiceRequestCreate {
  company_name?: string
  client_name?: string
  client_email?: string
  client_phone?: string
  service_title?: string
  service_description: string
  service_category?: string
  required_skills?: string
  budget_min?: number
  budget_max?: number
  expected_duration?: string
  deadline?: string
  location_preference?: string
  remote_work_allowed?: boolean
  priority?: "low" | "medium" | "high" | "urgent"
  /** Hidden form field; only bots fill it in */
  contact_fax?: string
}

export interface ServiceRequestResponse extends ServiceRequestCreate {
  id: string
  status: TaskStatusEnum
  priority: TaskPriorityEnum
  admin_notes?: string
  created_at: string
  updated_at: string
  assignments_count: number
}

export interface CompanyInput {
  name: string
  address?: string | null
  contact_name?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  notes?: string | null
  is_active: boolean
}

export interface Company extends CompanyInput {
  id: string
  assignments_count: number
}

/** What a professional needs to know to do a job */
export interface AssignmentDetails {
  brief?: string | null
  tools_needed?: string[] | null
  is_remote?: boolean | null
  site_address?: string | null
  contact_name?: string | null
  contact_phone?: string | null
  contact_email?: string | null
  /** Clock time at the job, with no offset. time_zone says where. */
  starts_at?: string | null
  ends_at?: string | null
  time_zone?: string | null
}

export interface TaskAssignmentCreate extends AssignmentDetails {
  service_request_id?: string
  company_id?: string
  /** Adds this company with the address and contact given here */
  new_company_name?: string
  service_title?: string
  proz_id: string
  assignment_notes?: string
  estimated_hours?: number
  proposed_rate?: number
  due_date?: string
}

export type DeliveryStatus = "sent" | "failed" | "not_connected" | "not_in_slack"

export interface TaskAssignmentResponse extends TaskAssignmentCreate {
  id: string
  service_request_id: string
  assigned_by_user_id?: string
  status: TaskStatusEnum
  proz_response?: string
  proz_response_at?: string
  assigned_at: string
  completed_at?: string
  service_request: ServiceRequestResponse
  professional_name: string
  professional_email: string
  schedule_text?: string | null
  /** Empty while the message is being sent */
  email_status?: DeliveryStatus | null
  slack_status?: DeliveryStatus | null
}

export interface ProfessionalTaskResponse extends AssignmentDetails {
  assignment_id: string
  service_title: string
  company_name: string
  client_name: string
  service_description: string
  service_category: string
  budget_range?: string
  estimated_hours?: number
  proposed_rate?: number
  status: TaskStatusEnum
  priority: TaskPriorityEnum
  assignment_notes?: string
  assigned_at: string
  due_date?: string
  deadline?: string
  is_remote: boolean
  schedule_text?: string | null
}

export interface DashboardStatsResponse {
  total_assignments: number
  pending_assignments: number
  active_assignments: number
  completed_assignments: number
  unread_notifications: number
  this_week_earnings: number
  this_month_earnings: number
  average_rating: number
}

export interface NotificationResponse {
  id: string
  title: string
  message: string
  notification_type: string
  is_read: boolean
  created_at: string
  task_assignment_id?: string
}

// Enums
export type TaskStatusEnum =
  | "pending"
  | "assigned"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected"
export type TaskPriorityEnum = "low" | "medium" | "high" | "urgent"
export type VerificationStatus = "pending" | "verified" | "rejected"

// OTP and Email Verification types
export interface OTPSendRequest {
  phone_number: string
}

export interface OTPVerifyRequest {
  phone_number: string
  otp_code: string
}

export interface OTPResponse {
  success: boolean
  message: string
  expires_in_minutes?: number
}

export interface OTPVerificationResponse {
  success: boolean
  message: string
  phone_verified: boolean
}

export interface EmailVerificationRequest {
  email: string
}

export interface EmailVerificationResponse {
  success: boolean
  message: string
  expires_in_hours?: number
}

// File Upload types
export interface FileUploadResponse {
  success: boolean
  message: string
  file_url?: string
  file_name?: string
  file_size?: number
}

export interface ProfileImageUpdateRequest {
  image_url: string
}

export interface ProfileImageResponse {
  success: boolean
  message: string
  profile_image_url?: string
}

// Search and Filter types
export interface ProfileSearchRequest {
  query?: string
  location?: string
  specialty?: string
  min_rating?: number
  max_hourly_rate?: number
  min_experience?: number
  availability?: string
  is_featured?: boolean
  verification_status?: string
  show_unverified?: boolean
}

export interface ProfileSearchResponse {
  profiles: PublicProzProfileCard[]
  total_count: number
  page: number
  page_size: number
  total_pages: number
  filters_applied: ProfileSearchRequest
}

export interface ProfileCategoriesResponse {
  specialties: string[]
  locations: string[]
  availability_options: string[]
  experience_ranges: object[]
  rating_ranges: object[]
}

export interface ProfileStatsResponse {
  total_profiles: number
  verified_profiles: number
  pending_profiles: number
  rejected_profiles: number
  featured_profiles: number
  specialties_count: number
  average_rating: number
  locations_count: number
}

export interface SpecialtyAdmin {
  id: string
  name: string
  description?: string | null
  profiles_count: number
  created_at?: string
  updated_at?: string
}

export interface ProposalLineItem {
  description: string
  quantity: number
  unit_price: number
  days?: number
}

export interface ServiceRequestMessage {
  id: string
  service_request_id: string
  author_type: string
  author_name: string
  author_email?: string | null
  message_type: string
  subject?: string | null
  body: string
  requested_budget_min?: number | null
  requested_budget_max?: number | null
  requested_days?: number | null
  email_sent: boolean
  created_at: string
}

export interface ServiceRequestProposal {
  id: string
  service_request_id: string
  proposal_type: "dynamic" | "uploaded" | string
  title: string
  introduction?: string | null
  line_items?: ProposalLineItem[] | null
  subtotal?: number | null
  tax_rate?: number | null
  tax_amount?: number | null
  total?: number | null
  estimated_days?: number | null
  budget_amount?: number | null
  currency: string
  status: string
  public_token: string
  document_url?: string | null
  notes?: string | null
  sent_at?: string | null
  valid_until?: string | null
  public_url?: string | null
  created_at: string
  updated_at?: string | null
}

export interface ServiceRequestAdminDetail {
  request: ServiceRequestResponse
  assignments: TaskAssignmentResponse[]
  messages: ServiceRequestMessage[]
  proposals: ServiceRequestProposal[]
}

export interface ServiceRequestProposalCreatePayload {
  proposal_type?: "dynamic" | "uploaded"
  title: string
  introduction?: string
  line_items?: ProposalLineItem[]
  tax_rate?: number
  estimated_days?: number
  budget_amount?: number
  currency?: string
  notes?: string
  valid_until?: string
  document_url?: string
}
