export type Status = "Confirmed" | "Pending" | "Cancelled";
export type RescheduleReason =
  | "Conflict"
  | "Illness"
  | "Time zone"
  | "Other";

export interface Session {
  id: string;
  subject: string;
  teacherName: string;
  datetime: string;
  status: Status;
}

export interface RescheduleRequest {
  sessionId: string;
  newSlot: string;
  reason: RescheduleReason;
}

export interface RescheduleResponse {
  success: boolean;
  error?: string;
}
