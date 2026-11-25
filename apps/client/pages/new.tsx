import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { getCookie } from "cookies-next";
import { toast } from "@/shadcn/hooks/use-toast";
import { useUser } from "../store/session";
import { Send, CheckCircle2 } from "lucide-react";

export default function CreateTicket() {
  const router = useRouter();
  const token = getCookie("session");
  const { user } = useUser();

  const [departments, setDepartments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("P3");
  const [impact, setImpact] = useState("MEDIUM");
  const [urgency, setUrgency] = useState("MEDIUM");
  const [location, setLocation] = useState("Pune HQ - Tower 2");
  const [assetInfo, setAssetInfo] = useState("");
  const [contactMethod, setContactMethod] = useState("EMAIL");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicketCode, setCreatedTicketCode] = useState<string | null>(null);

  useEffect(() => {
    async function loadMeta() {
      try {
        const [deptRes, catRes] = await Promise.all([
          fetch(`/api/v1/departments`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()).catch(() => []),
          fetch(`/api/v1/categories`, {
            headers: { Authorization: `Bearer ${token}` },
          }).then((r) => r.json()).catch(() => []),
        ]);

        if (Array.isArray(deptRes?.departments)) setDepartments(deptRes.departments);
        else if (Array.isArray(deptRes)) setDepartments(deptRes);

        if (Array.isArray(catRes?.categories)) setCategories(catRes.categories);
        else if (Array.isArray(catRes)) setCategories(catRes);
      } catch (err) {
        console.error(err);
      }
    }
    loadMeta();
  }, [token]);

  const activeCategory = categories.find((c) => c.id === selectedCategoryId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please provide both a ticket subject and description.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/v1/ticket/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          detail: description,
          priority,
          impact,
          urgency,
          location,
          assetInfo,
          contactMethod,
          departmentId: selectedDeptId || undefined,
          categoryId: selectedCategoryId || undefined,
          subcategoryId: selectedSubcategoryId || undefined,
          name: user?.name || "Employee",
          email: user?.email || "",
          createdBy: {
            id: user?.id,
            name: user?.name,
            role: user?.role,
            email: user?.email,
          },
        }),
      }).then((r) => r.json());

      if (res.success || res.ticket) {
        const code = res.ticket?.ticketCode || res.id || "TICKET-LOGGED";
        setCreatedTicketCode(code);
        toast({
          title: "Service Request Logged",
          description: `Ticket ${code} has been created and dispatched according to SLA.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Submission Error",
          description: res.error || res.message || "Failed to submit ticket.",
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Connection Error",
        description: err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdTicketCode) {
    return (
      <div className="p-8 max-w-lg mx-auto my-16 text-center space-y-5">
        <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Ticket Created
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Your ticket{" "}
            <span className="font-mono font-semibold text-blue-600">{createdTicketCode}</span>{" "}
            has been logged. An IT specialist will be in touch shortly.
          </p>
        </div>

        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => router.push("/")}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => {
              setCreatedTicketCode(null);
              setTitle("");
              setDescription("");
            }}
            className="px-5 py-2 bg-muted hover:bg-accent text-foreground rounded-lg text-sm font-semibold transition"
          >
            New Ticket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="border-b border-border pb-5">
        <h1 className="text-lg font-bold text-foreground">
          Create a New Ticket
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Describe your issue or request and our IT team will get back to you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        {/* Department & Category Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Target Department
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              <option value="">-- General IT Support --</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Service Category
            </label>
            <select
              value={selectedCategoryId}
              onChange={(e) => {
                setSelectedCategoryId(e.target.value);
                setSelectedSubcategoryId("");
              }}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              <option value="">-- Select Category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Subcategory
            </label>
            <select
              value={selectedSubcategoryId}
              onChange={(e) => setSelectedSubcategoryId(e.target.value)}
              disabled={!activeCategory || !activeCategory.subcategories?.length}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600 disabled:opacity-50"
            >
              <option value="">-- Select Subcategory --</option>
              {activeCategory?.subcategories?.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Priority, Impact, Urgency */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Requested Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              <option value="P1">P1 - Critical (System Down)</option>
              <option value="P2">P2 - High (Significant Disruption)</option>
              <option value="P3">P3 - Medium (Standard Request)</option>
              <option value="P4">P4 - Low (Informational / Minor)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Office Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            >
              <option value="Pune HQ - Tower 2">Pune HQ - Tower 2</option>
              <option value="Bengaluru Development Center">Bengaluru Development Center</option>
              <option value="Mumbai Regional Office">Mumbai Regional Office</option>
              <option value="Remote / Work from Home">Remote / Work from Home</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Asset Tag / Hardware SN (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. AST-LAP-2024-089"
              value={assetInfo}
              onChange={(e) => setAssetInfo(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Title & Description */}
        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Subject / Short Description *
            </label>
            <input
              type="text"
              required
              placeholder="Brief summary of the issue or service required..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Detailed Description & Steps to Reproduce *
            </label>
            <textarea
              required
              rows={6}
              placeholder="Please provide comprehensive details, error codes, screenshots description, or specific access entitlements needed..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 dark:text-slate-400"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 text-sm font-semibold rounded-lg shadow-sm transition"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? "Submitting..." : "Submit IT Ticket"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
