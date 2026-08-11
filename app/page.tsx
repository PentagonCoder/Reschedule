import { SessionCard } from "./components/SessionCard";
import { Session } from "./types/session";
import { LoginButton } from "./components/LoginButton";

export default function Home() {
  const sessions : Session[] = [
  {
    id: "s1",
    subject: "Mathematics",
    teacherName: "Mr. Sharma",
    datetime: "2026-08-15T17:00:00Z",
    status: "Confirmed",
  },
  {
    id: "s2",
    subject: "Physics",
    teacherName: "Mrs. Singh",
    datetime: "2026-08-16T15:00:00Z",
    status: "Confirmed",
  },
  {
    id: "s3",
    subject: "Chemistry",
    teacherName: "Mr. Kumar",
    datetime: "2026-08-17T18:00:00Z",
    status: "Pending",
  },
];
  return(
  <div>
    <h1>Upcoming Sessions</h1>
    <LoginButton />
    {sessions.map((session)=>(
      <SessionCard key={session.id} session={session} />
    ))}
    
  </div>
  )  
}
