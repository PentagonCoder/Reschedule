"use client";

import { useState } from "react";
import { Session, RescheduleReason, RescheduleRequest, RescheduleResponse } from "../types/session";
import { httpsCallable } from "firebase/functions";
import { functions } from "../lib/firebase";

// import { signInWithEmailAndPassword } from "firebase/auth";
// import { auth } from "../lib/firebase";

export function SessionCard({ session }: { session: Session }) {
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [newSlot, setNewSlot] = useState("");
  const [reason, setReason] = useState<RescheduleReason>("Conflict");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

async function handleReschedule(): Promise<RescheduleResponse> {
  setMessage("");
  setIsSubmitting(true);
  try{
    if (!newSlot) {
      setMessage("New slot is required");
      return { success: false, error: "New slot is required" };
    }

    const selectedSlot = new Date(newSlot);
    if (Number.isNaN(selectedSlot.getTime())) {
      setMessage("Invalid date");
      return { success: false, error: "Invalid date" };
    }

    const existingSlot = new Date(session.datetime);

    if (selectedSlot.getTime() === existingSlot.getTime()) {
      setMessage("New slot must be different from the current session time");
      return {
        success: false,
        error: "New slot must be different from the current session time",
      };
    }

    const now = new Date();
    const minimumAllowedTime = new Date(
      now.getTime() + 2 * 60 * 60 * 1000
    );
    if (selectedSlot < minimumAllowedTime) {
      setMessage("Reschedule must be at least 2 hours in advance");
      return { success: false, error: "Reschedule must be at least 2 hours in advance" };
    }
    
    const request: RescheduleRequest = {
      sessionId: session.id,
      newSlot: selectedSlot.toISOString(),
      reason,
    };
    const callable = httpsCallable<
    RescheduleRequest,
    RescheduleResponse
    >(functions, "requestReschedule");
    console.log("Reschedule Request:", request);
    const response = await callable(request);
    
    if (!response.data.success) {
      const errorMessage =
        response.data.error ?? "Reschedule request failed";

      setMessage(errorMessage);

      return {
        success: false,
        error: errorMessage,
      };
    }

    setMessage("Reschedule request submitted successfully");
    setIsRescheduleOpen(false);
    return response.data;
    
  }catch (error) {
    console.error(error);

    setMessage("Something went wrong. Please try again.");

    return {
      success: false,
      error: "Something went wrong. Please try again.",
    };

  }
  finally {
    setIsSubmitting(false);
  }
}

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Lesson</p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">{session.subject}</h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            session.status === "Confirmed"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {session.status}
        </span>
      </div>

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex items-center gap-3 text-slate-600">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">◷</span>
          <div>
            <dt className="sr-only">Time</dt>
            <dd className="font-medium text-slate-800">{new Date(session.datetime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3 text-slate-600">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">◉</span>
          <div>
            <dt className="sr-only">Teacher</dt>
            <dd>{session.teacherName}</dd>
          </div>
        </div>
      </dl>

      <div className="mt-6 border-t border-slate-100 pt-4">
        {message && (
          <p role="status" className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            {message}
          </p>
        )}
        <button
          onClick={() => setIsRescheduleOpen((open) => !open)}
          aria-expanded={isRescheduleOpen}
          className="w-full rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          {isRescheduleOpen ? "Cancel request" : "Request reschedule"}
        </button>
      </div>

      {isRescheduleOpen && (
        <form
          className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void handleReschedule();
          }}
        >
          <div>
            <label htmlFor={`slot-${session.id}`} className="mb-1.5 block text-sm font-medium text-slate-700">New date & time</label>
            <input
              id={`slot-${session.id}`}
              type="datetime-local"
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>
          <div>
            <label htmlFor={`reason-${session.id}`} className="mb-1.5 block text-sm font-medium text-slate-700">Reason</label>
            <select
              id={`reason-${session.id}`}
              value={reason}
              onChange={(e) => setReason(e.target.value as RescheduleReason)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="Conflict">Schedule conflict</option>
              <option value="Illness">Illness</option>
              <option value="Time zone">Time zone</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {isSubmitting ? "Submitting..." : "Submit request"}
          </button>
        </form>
      )}
    </article>
  );
}
