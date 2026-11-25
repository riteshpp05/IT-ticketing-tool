import { useState, useEffect } from "react";
import { getCookie } from "cookies-next";
import { toast } from "@/shadcn/hooks/use-toast";
import { 
  Search, 
  Tag, 
  ThumbsUp, 
  ThumbsDown, 
  User,
  Calendar
} from "lucide-react";

export default function KnowledgeBase() {
  const token = getCookie("session");
  const [articles, setArticles] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeArticle, setActiveArticle] = useState<any | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<string, "yes" | "no">>({});

  useEffect(() => {
    async function loadKB() {
      try {
        const query = search ? `?query=${encodeURIComponent(search)}` : "";
        const res = await fetch(`/api/v1/knowledge-base${query}`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json());
        if (Array.isArray(res?.articles)) {
          setArticles(res.articles);
        } else if (Array.isArray(res)) {
          setArticles(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadKB();
  }, [token, search]);

  function handleFeedback(articleId: string, vote: "yes" | "no") {
    setFeedbackGiven((prev) => ({ ...prev, [articleId]: vote }));
    toast({
      title: "Feedback recorded",
      description: vote === "yes" ? "Glad this SOP helped!" : "Thanks — IT Desk will review this guide.",
    });
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header & Search */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-900/50">
            Enterprise IT Knowledge Base
          </span>
          <span className="text-xs text-slate-400">ServiceHub IT Documentation</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-2">
          Standard Operating Procedures &amp; Self-Service Guides
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Search verified IT manuals for VPN setup, Multi-Factor Authentication, Wi-Fi connectivity, and enterprise workstation standards.
        </p>

        {/* Search input */}
        <div className="mt-6 max-w-xl relative">
          <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search keywords, e.g. VPN, MFA, Wi-Fi, Outlook..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm text-sm focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Article List */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Available Articles ({articles.length})
          </h3>
          {loading ? (
            <p className="text-sm text-slate-400">Loading articles...</p>
          ) : articles.length === 0 ? (
            <p className="text-sm text-slate-400">No matching SOPs found.</p>
          ) : (
            articles.map((art) => (
              <div
                key={art.id}
                onClick={() => setActiveArticle(art)}
                className={`p-4 rounded-xl border cursor-pointer transition ${
                  (activeArticle?.id || articles[0]?.id) === art.id
                    ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 shadow-sm"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center space-x-2 text-xs text-blue-600 font-semibold mb-1">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{art.tags?.[0] || "General SOP"}</span>
                </div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {art.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {art.content?.replace(/[#*`]/g, "").slice(0, 120)}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="flex items-center space-x-1">
                    <User className="w-3 h-3" />
                    <span>{art.author || "IT Desk"}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{art.createdAt ? new Date(art.createdAt).toLocaleDateString() : "SOP"}</span>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Article Reader */}
        <div className="lg:col-span-2">
          {activeArticle || (articles.length > 0 && articles[0]) ? (
            (() => {
              const current = activeArticle || articles[0];
              const vote = feedbackGiven[current.id];
              return (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 md:p-8 shadow-sm space-y-6">
                  <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div className="flex flex-wrap gap-1.5">
                      {(current.tags?.length ? current.tags : ["General SOP"]).map((tag: string) => (
                        <span key={tag} className="text-xs font-semibold text-blue-600 uppercase tracking-wider bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                      {current.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Author: {current.author || "IT Support"} • Official IT Guideline • ServiceHub
                    </p>
                  </div>

                  <div className="prose dark:prose-invert max-w-none text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                    {current.content}
                  </div>

                  {/* Feedback widget */}
                  <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">
                      {vote ? "Thank you for your feedback." : "Was this SOP helpful?"}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleFeedback(current.id, "yes")}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                          vote === "yes"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Yes</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(current.id, "no")}
                        className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                          vote === "no"
                            ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
                        <span>No</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-slate-400">
              Select an article to view instructions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
