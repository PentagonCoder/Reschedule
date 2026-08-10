export type RescheduleReason =
  | "Conflict"
  | "Illness"
  | "Time zone"
  | "Other";

export interface RescheduleRequest {
  sessionId: string;
  newSlot: string;
  reason: RescheduleReason;
}

export interface RescheduleResponse {
  success: boolean;
  error?: string;
}

export interface Session {
  id: string;
  userId: string;
  datetime: string;
}