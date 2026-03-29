import {
  userApi,
  type BloodRequest,
  type HospitalPingStatus,
  type HospitalProfile,
  type HospitalSentPing,
  type HospitalSummary,
  type RadarDonor,
} from "./user";

export type {
  BloodRequest,
  HospitalPingStatus,
  HospitalProfile,
  HospitalSentPing,
  HospitalSummary,
  RadarDonor,
};

// Backward-compatible alias for hospital-centric screens while keeping endpoint logic in one place.
export const hospitalApi = {
  getSummary: userApi.getHospitalSummary,
  getProfile: userApi.getHospitalProfile,
  upsertProfile: userApi.upsertHospitalProfile,
  getRequests: userApi.getRequests,
  createRequest: userApi.createRequest,
  triggerMatching: userApi.triggerMatching,
  getRadarDonors: userApi.getRadarDonors,
  pingDonor: userApi.pingDonor,
  getRequestPings: userApi.getRequestPings,
  getSentPings: userApi.getHospitalSentPings,
  deleteSentPing: userApi.deleteHospitalSentPing,
};
