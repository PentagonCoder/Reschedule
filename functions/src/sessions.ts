import { Session } from "./types";

export async function findSession(
  sessionId: string
): Promise<Session> {
  return {
    id: sessionId,
    userId: "user123",
    datetime: "2026-08-20T10:00:00Z"
  };
}