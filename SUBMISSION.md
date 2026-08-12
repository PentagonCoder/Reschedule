# Submission notes

# Submission

## Part 1 — GitHub Portfolio Walkthrough

### GitHub Profile

https://github.com/PentagonCoder


## Repository 1 — Backend Starter Pack

### Repository
[\[link to repo\]](https://github.com/PentagonCoder/Starter-Pack)

### What problem does it solve?

 I built this as a reusable backend foundation that I can use whenever I start a new project. It contains the common backend setup that I otherwise would have to build again for every project, especially authentication, error handling, API responses, middleware, and the overall project structure.

The main goal was to create a clean starting point where I can focus on the actual business logic for my new project instead of rebuilding the same backend every time.

### What I specifically built

This is the flow I designed for the backend:

```text
Route
  ↓
Middleware
  ↓
Controller
  ↓
Service
  ↓
Mongoose / Database
```

I separated the responsibilities of each layer so that the controllers do not contain the main business logic.

I also built the authentication foundation so that features such as user registration, login, JWT-based authentication, protected routes, and role-based authorization can be reused in projects built on top of this starter pack.

I designed it this way so that when I start a new project, I can reuse the foundation and spend more time implementing the actual product-specific business logic.
...


### Design decision I would change today
One thing I would change is to separate database access from the service layer.

Currently, the services can directly work with Mongoose models. I would introduce a repository/data-access layer between the services and the database:

This would make the application less dependent on MongoDB/Mongoose. If I wanted to move from MongoDB to PostgreSQL in the future, most of the business logic in the service layer could remain unchanged, and the main database-specific changes would be isolated inside the repository/data-access layer.

I would also improve the authentication foundation by making external authentication providers such as Google OAuth As well.

...

## Repository 2 — Assignment Management System

### Repository
[\[link to repo\]](https://github.com/PentagonCoder/education-system)

### What problem does it solve?

This is a full-stack assignment management system designed for teachers and students.

Teachers can create and manage classrooms and assignments, while students can join classrooms, view assignments, and submit their work. The system also handles authentication, role-based access, assignment ownership, classroom membership, and submission tracking.

I built it to practice building a complete backend application where multiple resources are connected and different users have different permissions.

### What I specifically built

I implemented the backend using a layered architecture:

I used my authentication for My Starter-Pack system

One part I particularly worked on was the AI assistant. I built a tool-calling setup where the AI can understand a user's request and call backend tools to perform actions such as creating a classroom or creating assignments.

Instead of allowing the AI to directly interact with the database, I kept the actual application operations inside backend functions/services. The AI decides which tool should be used, while the backend controls what that tool is allowed to do.

This helped me understand how AI features can be integrated into a normal backend application without putting the business logic inside the AI layer.
...

### Design decision I would change today
Currently, the AI assistant uses a tool-calling approach where the model can select and execute the available tools. If I were extending the project today, I would move this toward a more scalable architecture using RAG where the assistant needs to retrieve relevant application data before making decisions.

For more complex workflows, I would also consider introducing multiple specialized agents instead of putting all responsibilities into one assistant. For example, separate agents could handle classroom management, assignment management, and student-related tasks.
...

---

## Part 2 — Debugging Round
```text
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
```

## Part 3 — Build Task: "Session Reschedule Widget"

## Q1. API security
- How authentication works. and How you know the caller is logged in. How you identify the logged-in user.

first firebase auth will provide the is that user is logged in or not and this way we will know calller is logged in. If the request has no request.auth, we reject it."
if(!request.auth) {
  return { success: false, error: "User not authenticated" };
}

```
Only when those IDs match does the function allow the reschedule operation to continue. This prevents a signed-in user from rescheduling another student's session simply by changing the sessionId sent from the browser.

```text
Authentication → request.auth → request.auth.uid → session.userId → authorization
```

- How you prevent one student from modifying another student's session.
for this we are finding the session and checking it this way 
```text 
  const session = await findSession(sessionId);
  if(!session) {
    return {
      success: false,
      error: "Session not found"
    };
  }
  // HERE IS OUr Authorization happens here
  if (session.userId !== request.auth.uid) {
    return {
      success: false,
      error: "Not authorized to reschedule this session"
    };
  }
```

## Q2. Datetime handling

- Why UTC is useful.
- Why you convert it using Date.
Server stores the datetime in UTC because it represents one timezone-independent instant. Users can be anywhere in the world, so UTC gives us one source of truth.

- What happens to the value from datetime-local.
- Why you use toLocalString().
using it to display the date in the user's local timezone.
Users should see it in their own local timezone; This avoids changing the actual appointment time when users, devices, or teachers are in different timezones.

- How you display the time back to the user.
The browser's `datetime-local` input returns the time the user selected without a timezone suffix. The client converts that value to a JavaScript Date, then sends `Date#toISOString()` to the callable function. The backend convert and validates the value, and stores `selectedSlot.toISOString()` in Firestore.

```text
datetime-local → JavaScript Date → toISOString() → UTC
```

## Q3. Validation
- What validation you added.
- Why validation happens on the client.
```text
  // this is vailadation of date
    const selectedSlot = new Date(newSlot);
    if(Number.isNaN(selectedSlot.getTime())){
      return {
        success: false,
        error: "Invalid date"
      }
    }

  // and this vailadate the 2 hour condition 
  if(selectedSlot<minimumAllowedTime){
    return{
      success: false,
      error: "Reschedule must be at least 2 hours in advance"
    }
  }
```
The application requires the requested time to be at least two hours in the future. The client checks this early to give immediate feedback, but the Cloud Function performs the same check before writing to Firestore.

- Why you also need validation on the backend.

Backend validation is essential because client code is not trusted: a user can modify browser JavaScript, call the endpoint directly, or submit an old page. The backend also validates authentication, required fields, types, the allowed reschedule reasons, a valid date, the session's existence, and ownership before it updates the document.

## Q4. Race conditions

A separate availability check followed by a booking write is not safe under concurrency:

```text
Student A checks availability → empty
Student B checks availability → empty
Student A writes booking
Student B writes booking  ✗ double booking
```

The check and write should be performed in a Firestore transaction (or another atomic, server-enforced reservation mechanism). A transaction reads the availability record and creates the booking in one atomic operation; Firestore retries it if the data changes before commit. If another student has claimed the slot, the transaction sees that state and rejects the second booking. For a real shared-slot scheduling flow, I would use this transaction pattern rather than separate `get` and `add` calls.


