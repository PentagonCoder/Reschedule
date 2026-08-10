"use client";

import { useState } from "react";
import { Session, RescheduleReason, RescheduleRequest, RescheduleResponse } from "../types/session";
import { httpsCallable } from "firebase/functions";
import { functions } from "../lib/firebase";

export function SessionCard({ session }: { session: Session }) {
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [newSlot, setNewSlot] = useState("");
  const [reason, setReason] = useState<RescheduleReason>("Conflict");

  function handleReschedule(): RescheduleResponse {

    if (!newSlot) {
      console.log("New slot is required");
      return { success: false, error: "New slot is required" };
    }

    const selectedSlot = new Date(newSlot);
    if (Number.isNaN(selectedSlot.getTime())) {
      console.log("Invalid date");
      return { success: false, error: "Invalid date" };
    }

    const now = new Date();
    const minimumAllowedTime = new Date(
      now.getTime() + 2 * 60 * 60 * 1000
    );
    if (selectedSlot < minimumAllowedTime) {
      console.log(
        "Reschedule must be at least 2 hours in advance"
      );
      return { success: false, error: "Reschedule must be at least 2 hours in advance" };
    }

    const request: RescheduleRequest = {
      sessionId: session.id,
      newSlot: selectedSlot.toISOString(),
      reason,
    };
    console.log("Reschedule Request:", request);
    console.log("Submitting...");
    return { success: true };
  }

  return (
    <div>
      <h2>{session.subject}</h2>
      <p>Teacher: {session.teacherName}</p>
      <p>Date & Time: {new Date(session.datetime).toLocaleString()}</p>
      <p>Status: {session.status}</p>
    
      <button onClick={() => setIsRescheduleOpen(true)}>Request Reschedule</button>
      {
        isRescheduleOpen && (
          <div>
            <h3>Reschedule Session</h3>
            {<label>New Date & Time:
              <input
                type="datetime-local"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
              />
            </label>}
            
            {<label>Reason for Reschedule:
              <select
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value as RescheduleReason)
                }
              >
                <option value="Conflict">Conflict</option>
                <option value="Illness">Illness</option>
                <option value="Time zone">Time zone</option>
                <option value="Other">Other</option>
              </select>
            </label>
            }
            <button onClick={() => handleReschedule()}>
              Submit Reschedule
            </button>
            <button onClick={() => setIsRescheduleOpen(false)}>Close</button> 
          </div>
        )
      }

    </div>
    
  );
}