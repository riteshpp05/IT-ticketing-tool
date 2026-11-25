import { useState, useEffect } from "react";
import { getCookie } from "cookies-next";
import { toast } from "@/shadcn/hooks/use-toast";
import { useRouter } from "next/router";
import { 
  Layers, 
  Laptop, 
  KeyRound, 
  ShieldCheck, 
  Cpu, 
  Users, 
  CheckCircle2, 
  ArrowRight,
  Clock,
  Building2,
  X
} from "lucide-react";

export default function ServiceCatalog() {
  const router = useRouter();
  const token = getCookie("session");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [requestJustification, setRequestJustification] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchCatalog() {
      try {
        const res = await fetch(`/api/v1/service-catalog`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json());
        if (Array.isArray(res?.items)) {
          setItems(res.items);
        } else if (Array.isArray(res)) {
          setItems(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCatalog();
  }, [token]);

  async function handleOrderService() {
    if (!selectedItem) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/v1/service-requests/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceItemId: selectedItem.id,
          title: selectedItem.name,
          justification: requestJustification,
          details: { category: selectedItem.category },
        }),
      }).then((r) => r.json());

      if (res.success || res.serviceRequest) {
        const requestCode = res.serviceRequest?.requestCode || "REQ-LOGGED";
        toast({
          title: "Service Request Submitted",
          description: `Request logged as ${requestCode}. ${
            selectedItem.requiresApproval ? "Approval workflow initiated." : "Dispatched to IT Support."
          }`,
        });
        setSelectedItem(null);
        setRequestJustification("");
        router.push("/");
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: res.message || res.error || "Failed to submit request.",
        });
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function getIcon(iconOrCategory: string) {
    switch ((iconOrCategory || "").toLowerCase()) {
      case "laptop":
      case "hardware":
        return <Laptop className="w-6 h-6 text-blue-600" />;
      case "database":
      case "sap solutions":
        return <KeyRound className="w-6 h-6 text-indigo-600" />;
      case "shield":
      case "key":
      case "security":
      case "network":
        return <ShieldCheck className="w-6 h-6 text-emerald-600" />;
      case "code":
      case "software":
        return <Cpu className="w-6 h-6 text-purple-600" />;
      case "mail":
        return <Users className="w-6 h-6 text-cyan-600" />;
      default:
        return <Layers className="w-6 h-6 text-blue-600" />;
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-900/50">
            Enterprise IT Service Catalog
          </span>
          <span className="text-xs text-slate-400">ServiceHub Catalog</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
          Standardized IT Offerings &amp; Workstation Assets
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Order authorized business software, hardware replacements, and system access rights. Requests follow company approval matrices.
        </p>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-slate-400">Loading catalog items...</div>
        ) : items.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-slate-500">No catalog items configured.</div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-blue-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                    {getIcon(item.icon || item.category)}
                  </div>
                  <span className="font-mono text-xs text-slate-500 font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {item.category || "General IT"}
                  </span>
                </div>

                <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mt-4">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {item.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>SLA: {item.expectedSlaHours ?? 24}h</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                    {item.requiresApproval ? "Manager Approval Required" : "Auto-Approved"}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setSelectedItem(item)}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-sm transition flex items-center justify-center space-x-1"
                >
                  <span>Request This Service</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Request Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                  Request Submission
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {selectedItem.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedItem.category}</p>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p><strong>Fulfillment SLA:</strong> Within {selectedItem.expectedSlaHours ?? 24} business hours</p>
              <p><strong>Approval Policy:</strong> {selectedItem.requiresApproval ? "Requires Department Head Approval" : "Instant IT Dispatch"}</p>
              <p><strong>Responsible Team:</strong> {selectedItem.responsibleTeam || "IT Support"}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Business Justification *
              </label>
              <textarea
                rows={4}
                required
                placeholder="State project code, manager approval email, or business requirement for this service..."
                value={requestJustification}
                onChange={(e) => setRequestJustification(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting || !requestJustification.trim()}
                onClick={handleOrderService}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg shadow-sm transition"
              >
                {isSubmitting ? "Submitting..." : "Confirm & Dispatch"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
