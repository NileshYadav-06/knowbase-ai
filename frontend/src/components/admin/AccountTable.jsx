"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Spinner } from "@/components/ui/Spinner";
import { formatDate, formatDateTime, formatFileSize } from "@/lib/format";
import { useApiData } from "@/lib/useApiData";

// "null" happens for accounts that were created before we saved this
function describeLastLogin(account) {
  return account.lastLoginAt ? formatDateTime(account.lastLoginAt) : "Not recorded yet";
}

export function AccountTable() {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApiData(`/admin/accounts?page=${page}`);

  if (error) {
    return <ErrorState title="The accounts can't be shown" text={error.message} onRetry={reload} />;
  }
  if (!data) {
    return <Spinner label="Loading accounts" />;
  }

  return (
    <section aria-labelledby="accounts-heading">
      <h2 id="accounts-heading" className="text-lg font-semibold">
        Who has logged in
      </h2>
      <p className="mt-1 text-sm text-muted">The last login comes first. A login ends after 7 days or with &quot;Log out&quot;.</p>
      <table className="mt-4 w-full table-fixed text-left text-sm">
        <thead className="text-muted">
          <tr className="border-b border-border">
            <th className="py-3 font-medium">Account</th>
            <th className="hidden w-44 py-3 font-medium sm:table-cell">Last login</th>
            <th className="hidden w-28 py-3 font-medium xl:table-cell">Joined</th>
            <th className="w-24 py-3 text-right font-medium">Documents</th>
            <th className="hidden w-24 py-3 text-right font-medium lg:table-cell">Storage</th>
            <th className="w-24 py-3 text-right font-medium">Questions</th>
          </tr>
        </thead>
        <tbody>
          {data.accounts.map((account) => (
            <tr key={account.id} className="border-b border-border">
              <td className="py-3 pr-4">
                <p className="truncate font-medium">
                  {account.name}
                  {account.role === "ADMIN" && (
                    <span className="ml-2 rounded-full bg-primary-soft px-2 py-0.5 text-xs text-primary-hover">
                      Admin
                    </span>
                  )}
                </p>
                <p className="truncate text-muted" title={account.email}>
                  {account.email}
                </p>
                {/* On phones there is no room for a column of its own */}
                <p className="mt-1 text-muted sm:hidden">
                  {describeLastLogin(account)}
                  {account.isLoggedIn && <span className="block font-medium text-success">Logged in</span>}
                </p>
              </td>
              <td className="hidden py-3 sm:table-cell">
                {describeLastLogin(account)}
                <span className={`block ${account.isLoggedIn ? "font-medium text-success" : "text-muted"}`}>
                  {account.isLoggedIn ? "Logged in" : "Logged out"}
                </span>
              </td>
              <td className="hidden py-3 text-muted xl:table-cell">{formatDate(account.createdAt)}</td>
              <td className="py-3 text-right tabular-nums">{account.documentCount}</td>
              <td className="hidden py-3 text-right tabular-nums lg:table-cell">
                {formatFileSize(account.storageBytes)}
              </td>
              <td className="py-3 text-right tabular-nums">{account.questionCount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.pageCount > 1 && (
        <div className="mt-4 flex items-center justify-end gap-3 text-sm text-muted">
          <Button variant="secondary" disabled={data.page === 1} onClick={() => setPage(data.page - 1)}>
            Previous
          </Button>
          <span>
            Page {data.page} of {data.pageCount}
          </span>
          <Button variant="secondary" disabled={data.page === data.pageCount} onClick={() => setPage(data.page + 1)}>
            Next
          </Button>
        </div>
      )}
    </section>
  );
}
