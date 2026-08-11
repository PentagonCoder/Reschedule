# Submission notes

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
