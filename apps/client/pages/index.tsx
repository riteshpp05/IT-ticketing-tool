import Link from "next/link";
import { useEffect, useState } from "react";
import useTranslation from "next-translate/useTranslation";
import { useRouter } from "next/router";
import { getCookie } from "cookies-next";
import moment from "moment";
import { useUser } from "../store/session";
import { Inbox, CheckCircle2, Clock, Plus, ArrowRight } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation("peppermint");
  const { user } = useUser();
  const token = getCookie("session");

  const [greeting, setGreeting] = useState("Good day");
  const [openTickets, setOpenTickets] = useState(0);
  const [completedTickets, setCompletedTickets] = useState(0);
  const [unassigned, setUnassigned] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    const curHour = new Date().getHours();
    if (curHour < 12) setGreeting("Good morning");
    else if (curHour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  async function fetchDashboardData() {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const res = await fetch(`/api/v1/data/dashboard`, { headers });
      if (res.ok) {
        const data = await res.json();
        setOpenTickets(data.openCount ?? 0);
        setCompletedTickets(data.completedCount ?? 0);
        setUnassigned(data.unassignedCount ?? 0);
        setTickets(data.tickets ?? []);
      } else {
        // Fallback
        const [openRes, completedRes, unassignedRes, ticketsRes] = await Promise.all([
          fetch(`/api/v1/data/tickets/open`, { headers }).then((r) => r.json()).catch(() => ({ count: 0 })),
          fetch(`/api/v1/data/tickets/completed`, { headers }).then((r) => r.json()).catch(() => ({ count: 0 })),
          fetch(`/api/v1/data/tickets/unassigned`, { headers }).then((r) => r.json()).catch(() => ({ count: 0 })),
          fetch(`/api/v1/tickets/open`, { headers }).then((r) => r.json()).catch(() => ({ tickets: [] })),
        ]);
        setOpenTickets(openRes?.count || 0);
        setCompletedTickets(completedRes?.count || 0);
        setUnassigned(unassignedRes?.count || 0);
        setTickets(ticketsRes?.tickets || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const priorityBadge = (priority: string) => {
    const p = priority?.toLowerCase();
    if (p === "p1" || p === "high" || p === "critical") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded-full bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400 border border-red-200 dark:border-red-900/60">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          {priority || "Critical"}
        </span>
      );
    }
    if (p === "p2" || p === "high") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200 dark:border-amber-900/60">
          {priority || "High"}
        </span>
      );
    }
    if (p === "p3" || p === "medium" || p === "normal") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60">
          {priority || "Medium"}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        {priority || "Low"}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {greeting}, {user?.name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Overview of active IT incidents and service requests across your organization.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/new"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all duration-150 hover:shadow"
          >
            <Plus className="w-4 h-4" />
            New Ticket
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/issues/open" className="block group">
          <div className="flex items-center gap-4 p-5 rounded-xl border bg-card shadow-sm hover:border-blue-300 dark:hover:border-blue-800/80 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              {loading ? (
                <div className="h-8 w-12 bg-muted animate-pulse rounded my-0.5" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-foreground">{openTickets}</p>
              )}
              <p className="text-xs font-medium text-muted-foreground mt-0.5">Open Tickets</p>
            </div>
          </div>
        </Link>

        <Link href="/issues/closed" className="block group">
          <div className="flex items-center gap-4 p-5 rounded-xl border bg-card shadow-sm hover:border-emerald-300 dark:hover:border-emerald-800/80 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              {loading ? (
                <div className="h-8 w-12 bg-muted animate-pulse rounded my-0.5" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-foreground">{completedTickets}</p>
              )}
              <p className="text-xs font-medium text-muted-foreground mt-0.5">Resolved Tickets</p>
            </div>
          </div>
        </Link>

        <Link href="/issues" className="block group">
          <div className="flex items-center gap-4 p-5 rounded-xl border bg-card shadow-sm hover:border-amber-300 dark:hover:border-amber-800/80 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              {loading ? (
                <div className="h-8 w-12 bg-muted animate-pulse rounded my-0.5" />
              ) : (
                <p className="text-2xl font-bold tracking-tight text-foreground">{unassigned}</p>
              )}
              <p className="text-xs font-medium text-muted-foreground mt-0.5">Unassigned Queue</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent tickets table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b flex items-center justify-between bg-muted/20">
          <h2 className="text-sm font-semibold text-foreground">Recent Tickets</h2>
          <Link href="/issues/open" className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline">
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/40">
                <th className="py-3 px-4 text-left">Ticket</th>
                <th className="py-3 px-3 text-left">Priority</th>
                <th className="py-3 px-3 text-left">Status</th>
                <th className="py-3 px-3 text-left">Assignee</th>
                <th className="py-3 px-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-5 w-24 bg-muted rounded" />
                        <div className="h-4 w-48 bg-muted rounded" />
                      </div>
                    </td>
                    <td className="py-3.5 px-3"><div className="h-5 w-16 bg-muted rounded-full" /></td>
                    <td className="py-3.5 px-3"><div className="h-5 w-16 bg-muted rounded-full" /></td>
                    <td className="py-3.5 px-3"><div className="h-4 w-20 bg-muted rounded" /></td>
                    <td className="py-3.5 px-3"><div className="h-4 w-20 bg-muted rounded" /></td>
                  </tr>
                ))
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted-foreground">
                    <p className="font-medium">No tickets in queue</p>
                    <p className="text-xs mt-1">Create a new ticket to get started.</p>
                  </td>
                </tr>
              ) : (
                tickets.slice(0, 10).map((ticket: any) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-accent/40 cursor-pointer transition-colors"
                    onClick={() => router.push(`/issue/${ticket.id}`)}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded font-semibold border border-border">
                          {ticket.ticketCode || `#${ticket.id?.slice(0, 6).toUpperCase()}`}
                        </span>
                        <span className="text-foreground font-medium truncate max-w-sm">{ticket.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">{priorityBadge(ticket.priority)}</td>
                    <td className="py-3 px-3">
                      {ticket.isComplete ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Resolved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          Open
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-xs">
                      {ticket.assignedTo?.name || "—"}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground text-xs">
                      {moment(ticket.createdAt).format("DD MMM YYYY")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
