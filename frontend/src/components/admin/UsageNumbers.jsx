"use client";

import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { formatFileSize } from "@/lib/format";
import { useApiData } from "@/lib/useApiData";

function getGroups({ accounts, documents, chats, answers }) {
  return [
    {
      title: "Accounts",
      rows: [
        ["All accounts", accounts.total],
        ["New in the last 7 days", accounts.newThisWeek],
        ["Logged in during the last 7 days", accounts.loggedInThisWeek],
      ],
    },
    {
      title: "Documents",
      rows: [
        ["Ready", documents.ready],
        ["Being read", documents.processing],
        ["Failed", documents.failed],
        ["Storage used", formatFileSize(documents.storageBytes)],
      ],
    },
    {
      title: "Chats",
      rows: [
        ["Chats", chats.total],
        ["Questions asked", chats.questions],
        ["Answered by Gemini", answers.gemini],
        ["Answered by the local AI", answers.ollama],
        ["No answer found in the documents", answers.withoutSource],
      ],
    },
  ];
}

export function UsageNumbers() {
  const { data, error, reload } = useApiData("/admin/overview");

  if (error) {
    return <ErrorState title="The numbers can't be shown" text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Spinner label="Loading numbers" />;
  }

  return (
    <section aria-labelledby="usage-heading">
      <h2 id="usage-heading" className="text-lg font-semibold">
        How the app is used
      </h2>
      <div className="mt-4 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {getGroups(data).map((group) => (
          <div key={group.title}>
            <h3 className="border-b border-border pb-2 font-medium">{group.title}</h3>
            <dl className="mt-2 text-sm">
              {group.rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-1.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Deleted chats and documents are not counted.</p>

      {data.failures.length > 0 && (
        <div className="mt-8">
          <h3 className="font-medium">Why documents failed</h3>
          <ul className="mt-2 divide-y divide-border border-y border-border text-sm">
            {data.failures.map((failure) => (
              <li key={failure.reason} className="flex justify-between gap-4 py-3">
                <span>{failure.reason}</span>
                <span className="font-medium tabular-nums">{failure.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
