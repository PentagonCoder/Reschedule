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
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
        <header className="mb-10 flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Student portal
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Upcoming sessions
            </h1>
            <p className="mt-2 text-base text-slate-600">
              View your lessons and request a time that works better for you.
            </p>
          </div>
          <LoginButton />
        </header>

        <section aria-labelledby="sessions-heading">
          <div className="mb-5 flex items-center justify-between">
            <h2 id="sessions-heading" className="text-lg font-semibold text-slate-900">
              Your schedule
            </h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              {sessions.length} sessions
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
