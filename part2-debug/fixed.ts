import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();
// CHANGE:
// Removed studentId
// WHY:
// because These values should be controlled by the backend rather than being trusted from the client.
interface BookingRequest {
  // studentId: string;
  teacherId: string;
  slot: string; // ISO datetime string
  subject: string;
}

interface BookingResponse {
  success: boolean;
  message?: string;
}

export const bookSession = functions.https.onCall(

  async (data: BookingRequest, context: functions.https.CallableContext): Promise<BookingResponse> => {
    // CHANGE:
    // Added an authentication check before processing the booking.
    //
    // WHY:
    // The original function allowed the booking request to proceed
    // without verifying whether the caller was authenticated.
    if (!context.auth || !context.auth.uid) {
      return { 
        success: false, 
        message: "User not authenticated" 
      };
    }
    // CHANGE:
    // Use the authenticated user's UID instead of accepting studentId
    // from the client.
    //
    // WHY:
    // The client should not be trusted to identify which student is
    // making the booking. Using context.auth.uid prevents a user from
    // submitting another student's ID.
    const booking = {
      studentId: context.auth.uid,
      teacherId: data.teacherId,
      slot: data.slot,
      subject: data.subject,
      status: "confirmed",
      createdAt: new Date(),
    };

    const teacherRef = db.collection("teachers").doc(data.teacherId);

    // CHANGE:
    // Await the Firestore query before checking its result.
    //
    // WHY:
    // Firestore's get() operation is asynchronous and returns a Promise.
    // Without await, we would be trying to access the query result before
    // Firestore has finished returning it.
    const existing = await teacherRef
      .collection("bookings")
      .where("slot", "==", data.slot)
      .get();

    // CHANGE:
    // Prevent booking an already occupied slot.
    //
    // WHY:
    // A teacher should not have multiple bookings for the
    // same time slot.
    if (!existing.empty) {
      return {
        success: false,
        message: "Slot already booked",
      };
    }

    // CHANGE:
    // same await the firestore before returning success.
    //
    // WHY:
    // The client should only receive a successful response after
    // Firestore has completed the booking write.
    await db.collection("bookings").add(booking);

    return {
      success: true,
      message: "Session booked successfully",
    };
  },
);
