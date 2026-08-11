import { getFirestore } from "firebase-admin/firestore";
import { Session } from "./types";

const db = getFirestore();

export async function findSession(
  sessionId: string
): Promise<Session | null> {
  const doc = await db
    .collection("sessions")
    .doc(sessionId)
    .get();

  if (!doc.exists) {
    return null;
  }

  return {
    id: doc.id,
    ...(doc.data() as Omit<Session, "id">),
  };
}