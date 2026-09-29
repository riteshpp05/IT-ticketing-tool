import Link from "next/link";
import { useEffect, useState } from "react";
import useTranslation from "next-translate/useTranslation";
import { useRouter } from "next/router";
import { getCookie } from "cookies-next";
import moment from "moment";
import { useUser } from "../store/session";
import { Inbox, CheckCircle2, Clock } from "lucide-react";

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
    try {
      const headers = { Authorization: `Bearer ${token}` };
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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const priorityBadge = (priority: string) => {
    const p = priority?.toLowerCase();
    if (p === "p1" || p === "high")
      return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">{priority}</span>;
    if (p === "p2")
      return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-700">{priority}</span>;
    if (p === "p3" || p === "medium" || p === "normal")
      return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">{priority}</span>;
    return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-600">{priority || "Low"}</span>;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">
          {greeting}, {user?.name?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Here's what's happening in your service queue today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/issues/open" className="block">
          <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition">
            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{openTickets}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Open Tickets</p>
            </div>
          </div>
        </Link>

        <Link href="/issues/closed" className="block">
          <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition">
            <div className="p-2.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{completedTickets}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Resolved</p>
            </div>
          </div>
        </Link>

        <Link href="/issues" className="block">
          <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition">
            <div className="p-2.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{unassigned}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Unassigned</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent tickets table */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="px-5 py-3.5 border-b flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent Tickets</h2>
          <Link href="/issues/open" className="text-xs font-medium text-blue-600 hover:underline">
            View all →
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
                <tr>
                  <td colSpan={5} className="text-center py-10 text-muted-foreground text-sm">
                    Loading...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted-foreground">
                    <p className="font-medium">No tickets yet</p>
                    <p className="text-xs mt-1">Create a new ticket to get started.</p>
                  </td>
                </tr>
              ) : (
                tickets.slice(0, 10).map((ticket: any) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-accent/40 cursor-pointer transition"
                    onClick={() => router.push(`/issue/${ticket.id}`)}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-semibold">
                          {ticket.ticketCode || `#${ticket.id?.slice(0, 6).toUpperCase()}`}
                        </span>
                        <span className="text-foreground font-medium truncate max-w-xs">{ticket.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">{priorityBadge(ticket.priority)}</td>
                    <td className="py-3 px-3">
                      {ticket.isComplete ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          Resolved
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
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
