import {
  userApi,
  type BloodRequest,
  type DonorEligibility,
  type DonorInboxHistory,
  type DonorInboxPing,
  type DonorProfile,
  type DonorSummary,
  type MedicalCenter,
  type MedicalCenterListResponse,
  type RequestAction,
  type RequestComment,
} from "./user";

export type {
  BloodRequest,
  DonorEligibility,
  DonorInboxHistory,
  DonorInboxPing,
  DonorProfile,
  DonorSummary,
  MedicalCenter,
  MedicalCenterListResponse,
  RequestAction,
  RequestComment,
};

// Backward-compatible alias for donor-centric screens while keeping endpoint logic in one place.
export const donorApi = {
  getDonorProfile: userApi.getDonorProfile,
  upsertDonorProfile: userApi.upsertDonorProfile,
  getDonorEligibility: userApi.getDonorEligibility,
  getDonorSummary: userApi.getDonorSummary,
  getDonorFeed: userApi.getDonorFeed,
  getRequests: userApi.getRequests,
  getRequestById: userApi.getRequestById,
  getRequestActions: userApi.getRequestActions,
  updateRequestStatus: userApi.updateRequestStatus,
  createRequest: userApi.createRequest,
  createRequestAction: userApi.createRequestAction,
  getRequestComments: userApi.getRequestComments,
  createRequestComment: userApi.createRequestComment,
  deleteRequestComment: userApi.deleteRequestComment,
  getDonorInbox: userApi.getDonorInbox,
  getDonorInboxHistory: userApi.getDonorInboxHistory,
  getDonorInboxPingDetail: userApi.getDonorInboxPingDetail,
  respondDonorPing: userApi.respondDonorPing,
  getMedicalCenters: userApi.getMedicalCenters,
};
