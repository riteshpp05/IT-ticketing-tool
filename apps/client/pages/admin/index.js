import Link from "next/link";

export default function AdminPortalHome() {
  return (
    <div className="p-6 space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="text-lg font-bold text-foreground">Administration</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage system configuration, users, and settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-card rounded-lg border p-5 space-y-2">
          <div className="text-sm font-semibold text-foreground">Departments</div>
          <p className="text-xs text-muted-foreground">
            Configure departments, business units, and support teams.
          </p>
          <Link
            href="/admin/clients"
            className="inline-block pt-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Manage Departments →
          </Link>
        </div>

        <div className="bg-card rounded-lg border p-5 space-y-2">
          <div className="text-sm font-semibold text-foreground">Users & Access</div>
          <p className="text-xs text-muted-foreground">
            Manage employees, IT agents, and admin accounts.
          </p>
          <Link
            href="/admin/users/internal"
            className="inline-block pt-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Manage Users →
          </Link>
        </div>

        <div className="bg-card rounded-lg border p-5 space-y-2">
          <div className="text-sm font-semibold text-foreground">Settings</div>
          <p className="text-xs text-muted-foreground">
            Email, notifications, webhook integrations, and general preferences.
          </p>
          <Link
            href="/admin/smtp"
            className="inline-block pt-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Configure Settings →
          </Link>
        </div>
      </div>
    </div>
  );
}
