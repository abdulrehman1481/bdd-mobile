import { apiClient, buildApiErrorMessage } from "./client";

export type UserRole = "DONOR" | "HOSPITAL" | "ADMIN";

export interface BloodRequest {
  id: number;
  requester: number;
  patient_name: string;
  description?: string;
  patient_age: number | null;
  blood_group_needed: string;
  units_required: number;
  units_fulfilled: number;
  urgency: "STANDARD" | "URGENT" | "CRITICAL";
  status: "ACTIVE" | "PARTIAL" | "FULFILLED" | "CLOSED";
  required_by_datetime: string;
  hospital_name: string;
  location: { lat: number; lng: number };
  created_at: string;
  updated_at?: string;
  actions_count?: number;
}

export interface DonorProfile {
  id: number;
  user?: number;
  blood_group: string;
  date_of_birth?: string;
  weight_kg?: number;
  gender?: "M" | "F" | "O";
  is_available: boolean;
  is_eligible_to_donate?: boolean;
  last_donation_date: string | null;
  location: { lat: number; lng: number };
  location_updated_at?: string;
}

export interface HospitalProfile {
  id: number;
  user: number;
  facility_name: string;
  license_number: string;
  is_verified_by_admin: boolean;
  nodal_officer_name: string;
  emergency_phone: string;
  location: { lat: number; lng: number };
}

export interface DonorEligibility {
  is_eligible: boolean;
  eligible_on: string;
  days_remaining: number;
}

export interface DonorSummary {
  nearby_open_requests: number;
  total_donations: number;
  lives_impacted: number;
  days_until_eligible: number;
  is_eligible: boolean;
  next_eligible_on: string;
}

export interface RequestAction {
  id: number;
  blood_request: number;
  actor: number;
  actor_email: string;
  actor_role: UserRole;
  action_type: "VOLUNTEER" | "FLAG" | "SUPPORT";
  note: string;
  created_at: string;
}

export interface RequestComment {
  id: number;
  blood_request: number;
  author: number;
  author_email: string;
  author_first_name: string;
  author_role: UserRole;
  message: string;
  created_at: string;
}

export interface DonorInboxPing {
  id: number;
  pinged_at: string;
  response_status: "PENDING" | "ACCEPTED" | "DECLINED";
  response_note: string;
  responded_at: string | null;
  hospital_name: string;
  request_id: number;
  patient_name: string;
  description: string;
  blood_group_needed: string;
  urgency: "STANDARD" | "URGENT" | "CRITICAL";
  request_status: "ACTIVE" | "PARTIAL" | "FULFILLED" | "CLOSED";
  can_open_request_detail: boolean;
  required_by_datetime: string;
}

export interface DonorInboxHistory {
  user_id: number;
  total_count: number;
  items: DonorInboxPing[];
}

export interface HospitalSummary {
  critical_open: number;
  active_requests: number;
  fulfilled_requests: number;
  expiring_within_6h: number;
}

export interface RadarDonor {
  id: number;
  donor_user_id: number;
  donor_email: string;
  blood_group: string;
  is_available: boolean;
  is_eligible_to_donate: boolean;
  display_name: string;
  distance_km: number;
}

export interface HospitalPingStatus {
  id: number;
  donor_id: number;
  donor_name: string;
  blood_group: string;
  response_status: "PENDING" | "ACCEPTED" | "DECLINED";
  response_note: string;
  pinged_at: string;
  responded_at: string | null;
}

export interface HospitalSentPing {
  id: number;
  donor_id: number;
  donor_name: string;
  donor_blood_group: string;
  response_status: "PENDING" | "ACCEPTED" | "DECLINED";
  response_note: string;
  pinged_at: string;
  responded_at: string | null;
  request_id: number;
  patient_name: string;
  blood_group_needed: string;
  urgency: "STANDARD" | "URGENT" | "CRITICAL";
  request_status: "ACTIVE" | "PARTIAL" | "FULFILLED" | "CLOSED";
}

export interface MedicalCenter {
  id: number;
  name: string;
  city: string;
  area: string;
  center_type: "HOSPITAL" | "LAB" | "CLINIC" | "BLOOD_BANK";
  location: { lat: number; lng: number };
  contact?: string;
}

export interface MedicalCenterListResponse {
  city: string;
  count: number;
  items: MedicalCenter[];
}

export interface CreateRequestPayload {
  patient_name: string;
  description?: string;
  patient_age?: number;
  blood_group_needed: string;
  units_required: number;
  urgency: "STANDARD" | "URGENT" | "CRITICAL";
  required_by_datetime: string;
  hospital_name: string;
  location: { lat: number; lng: number };
}

export interface UpdateRequestStatusPayload {
  status?: "ACTIVE" | "PARTIAL" | "FULFILLED" | "CLOSED";
  units_fulfilled?: number;
}

export interface MedicalCenterQuery {
  q?: string;
  city?: string;
  center_type?: "HOSPITAL" | "LAB" | "CLINIC" | "BLOOD_BANK";
  lat?: number;
  lng?: number;
  compact?: boolean;
  limit?: number;
}

function withSuffix(path: string, query?: URLSearchParams): string {
  if (!query || !query.toString()) {
    return path;
  }
  return `${path}?${query.toString()}`;
}

export const userApi = {
  async getRequests(includeHistory: boolean = true): Promise<BloodRequest[]> {
    try {
      const suffix = includeHistory ? "?include_history=1" : "";
      const response = await apiClient.get<BloodRequest[]>(`/requests/${suffix}`);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(`Failed to fetch requests: ${msg}`);
    }
  },

  async getRequestById(requestId: number): Promise<BloodRequest> {
    const response = await apiClient.get<BloodRequest>(`/requests/${requestId}/`);
    return response.data;
  },

  async createRequest(payload: CreateRequestPayload): Promise<BloodRequest> {
    const response = await apiClient.post<BloodRequest>("/requests/create/", payload);
    return response.data;
  },

  async updateRequestStatus(requestId: number, payload: UpdateRequestStatusPayload): Promise<BloodRequest> {
    const response = await apiClient.patch<BloodRequest>(`/requests/${requestId}/status/`, payload);
    return response.data;
  },

  async getRequestActions(requestId: number): Promise<RequestAction[]> {
    const response = await apiClient.get<RequestAction[]>(`/requests/${requestId}/actions/`);
    return response.data;
  },

  async createRequestAction(
    requestId: number,
    payload: { action_type: "VOLUNTEER" | "FLAG" | "SUPPORT"; note?: string }
  ): Promise<{ id: number }> {
    const response = await apiClient.post<{ id: number }>(`/requests/${requestId}/actions/`, payload);
    return response.data;
  },

  async getRequestComments(requestId: number): Promise<RequestComment[]> {
    const response = await apiClient.get<RequestComment[]>(`/requests/${requestId}/comments/`);
    return response.data;
  },

  async createRequestComment(requestId: number, message: string): Promise<RequestComment> {
    const response = await apiClient.post<RequestComment>(`/requests/${requestId}/comments/`, { message });
    return response.data;
  },

  async deleteRequestComment(commentId: number): Promise<{ detail: string }> {
    const response = await apiClient.delete<{ detail: string }>(`/requests/comments/${commentId}/`);
    return response.data;
  },

  async getDonorProfile(): Promise<DonorProfile> {
    try {
      const response = await apiClient.get<DonorProfile>("/profiles/donor/");
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(`Failed to fetch donor profile: ${msg}`);
    }
  },

  async upsertDonorProfile(payload: Partial<DonorProfile>): Promise<DonorProfile> {
    try {
      const response = await apiClient.patch<DonorProfile>("/profiles/donor/", payload);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(`Failed to update donor profile: ${msg}`);
    }
  },

  async getHospitalProfile(): Promise<HospitalProfile> {
    const response = await apiClient.get<HospitalProfile>("/profiles/hospital/");
    return response.data;
  },

  async upsertHospitalProfile(payload: Partial<HospitalProfile>): Promise<HospitalProfile> {
    const response = await apiClient.patch<HospitalProfile>("/profiles/hospital/", payload);
    return response.data;
  },

  async getDonorEligibility(): Promise<DonorEligibility> {
    const response = await apiClient.get<DonorEligibility>("/dashboard/donor/eligibility/");
    return response.data;
  },

  async getDonorSummary(radiusKm: number = 10): Promise<DonorSummary> {
    try {
      const response = await apiClient.get<DonorSummary>(`/dashboard/donor/summary/?radius_km=${radiusKm}`);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(`Failed to fetch donor summary: ${msg}`);
    }
  },

  async getDonorFeed(radiusKm: number = 10): Promise<BloodRequest[]> {
    try {
      const response = await apiClient.get<BloodRequest[]>(`/dashboard/donor/feed/?radius_km=${radiusKm}`);
      return response.data;
    } catch (error) {
      const msg = await buildApiErrorMessage(error);
      throw new Error(`Failed to fetch donor feed: ${msg}`);
    }
  },

  async getDonorInbox(): Promise<DonorInboxPing[]> {
    const response = await apiClient.get<DonorInboxPing[]>("/dashboard/donor/inbox/");
    return response.data;
  },

  async getDonorInboxHistory(): Promise<DonorInboxHistory> {
    const response = await apiClient.get<DonorInboxHistory>("/dashboard/donor/inbox/history/");
    return response.data;
  },

  async getDonorInboxPingDetail(pingId: number): Promise<DonorInboxPing> {
    const response = await apiClient.get<DonorInboxPing>(`/dashboard/donor/inbox/${pingId}/`);
    return response.data;
  },

  async respondDonorPing(
    pingId: number,
    payload: { response_status: "ACCEPTED" | "DECLINED"; response_note?: string }
  ): Promise<{ detail: string }> {
    const response = await apiClient.post<{ detail: string }>(`/dashboard/donor/inbox/${pingId}/respond/`, payload);
    return response.data;
  },

  async getHospitalSummary(): Promise<HospitalSummary> {
    const response = await apiClient.get<HospitalSummary>("/dashboard/hospital/summary/");
    return response.data;
  },

  async triggerMatching(requestId: number): Promise<{ detail: string }> {
    const response = await apiClient.post<{ detail: string }>(`/requests/${requestId}/trigger-matching/`);
    return response.data;
  },

  async getRadarDonors(params: {
    blood_group: string;
    radius_km: number;
    lat: number;
    lon: number;
  }): Promise<RadarDonor[]> {
    const query = new URLSearchParams({
      blood_group: params.blood_group,
      radius_km: String(params.radius_km),
      lat: String(params.lat),
      lon: String(params.lon),
    });
    const response = await apiClient.get<RadarDonor[]>(withSuffix("/donors/radar/", query));
    return response.data;
  },

  async pingDonor(donorId: number, requestId: number): Promise<{ detail: string; ping_id: number }> {
    const response = await apiClient.post<{ detail: string; ping_id: number }>(`/donors/${donorId}/ping/`, {
      request_id: requestId,
    });
    return response.data;
  },

  async getRequestPings(requestId: number): Promise<HospitalPingStatus[]> {
    const response = await apiClient.get<HospitalPingStatus[]>(`/requests/${requestId}/pings/`);
    return response.data;
  },

  async getHospitalSentPings(): Promise<HospitalSentPing[]> {
    const response = await apiClient.get<HospitalSentPing[]>("/dashboard/hospital/pings/");
    return response.data;
  },

  async deleteHospitalSentPing(pingId: number): Promise<{ detail: string }> {
    const response = await apiClient.delete<{ detail: string }>(`/dashboard/hospital/pings/${pingId}/`);
    return response.data;
  },

  async getMedicalCenters(params?: MedicalCenterQuery): Promise<MedicalCenterListResponse> {
    const query = new URLSearchParams();
    if (params?.q) query.set("q", params.q);
    if (params?.city) query.set("city", params.city);
    if (params?.center_type) query.set("center_type", params.center_type);
    if (typeof params?.lat === "number") query.set("lat", String(params.lat));
    if (typeof params?.lng === "number") query.set("lng", String(params.lng));
    if (params?.compact !== false) query.set("compact", "1");
    if (typeof params?.limit === "number") query.set("limit", String(params.limit));

    const response = await apiClient.get<MedicalCenterListResponse>(withSuffix("/directory/medical-centers/", query));
    return response.data;
  },
};
