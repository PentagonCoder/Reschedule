/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
// import {onRequest} from "firebase-functions/https";
// import * as logger from "firebase-functions/logger";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { onCall } from "firebase-functions/v2/https";
initializeApp();
const db = getFirestore();
import {
  RescheduleRequest,
  RescheduleResponse
} from "./types";

import { findSession } from "./sessions";

export const requestReschedule = onCall(
    async (request): Promise<RescheduleResponse> => {
  
      if(!request.auth) {
        return { success: false, error: "User not authenticated" };
      }
      
      const { sessionId, newSlot, reason } = request.data as RescheduleRequest;
      if (!sessionId || !newSlot || !reason) {
        return { success: false, error: "Missing required fields" };
      }
      if (
        typeof sessionId !== "string" ||
        typeof newSlot !== "string" ||
        typeof reason !== "string"
      ) {
        return {
          success: false,
          error: "Invalid request data"
        };
      }
      const validReasons = [
        "Conflict",
        "Illness",
        "Time zone",
        "Other"
      ];

      if (!validReasons.includes(reason)) {
        return {
          success: false,
          error: "Invalid reschedule reason"
        };
      }
      try{
        const session = await findSession(sessionId);
        if(!session) {
          return {
            success: false,
            error: "Session not found"
          };
        }

        if (session.userId !== request.auth.uid) {
          return {
            success: false,
            error: "Not authorized to reschedule this session"
          };
        }

      }catch (error) {
        return { success: false, error: "Error processing request" };
      }

      // this is vailadation of date
      const selectedSlot = new Date(newSlot);
      if(Number.isNaN(selectedSlot.getTime())){
        return {
          success: false,
          error: "Invalid date"
        }
      }

      const now = new Date();
      const minimumAllowedTime = new Date(now.getTime() +2*60*60*1000)
      if(selectedSlot<minimumAllowedTime){
        return{
          success: false,
          error: "Reschedule must be at least 2 hours in advance"
        }
      }

      // ACTUALLY UPDATE FIRESTORE
        await db
          .collection("sessions")
          .doc(sessionId)
          .update({
            datetime: selectedSlot.toISOString(),
            rescheduleReason: reason,
            updatedAt: new Date().toISOString(),
          });

      return {
        success: true
      }
    }
);