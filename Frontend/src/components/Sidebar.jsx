function formatDate(value) {
  if (!value) {
    return "Saved run";
  }

  return new Date(value).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export default function Sidebar({ history, selectedId, loading, onSelect, onNewAnalysis }) {
  return (
    <aside className="hidden w-80 shrink-0 border-r border-[#d9d3ff] bg-[#f7f5ff] lg:block">
      <div className="flex h-screen flex-col">
        <div className="border-b border-[#d9d3ff] p-5">
          <button
            onClick={onNewAnalysis}
            className="w-full rounded-2xl border border-[#5d46d8] bg-[#5d46d8] px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-[#4d39b8]"
          >
            New analysis
          </button>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#7d77a8]">
            Analysis History
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {loading && <p className="px-3 py-4 text-sm text-[#6a6787]">Loading saved analyses...</p>}

          {!loading && history.length === 0 && (
            <div className="rounded-2xl border border-[#d9d3ff] bg-white p-4 text-sm leading-6 text-[#6a6787]">
              No saved analyses yet. Run your first JD match to keep older reports ready in the sidebar.
            </div>
          )}

          <div className="space-y-2">
            {history.map((item) => {
              const isActive = item._id === selectedId;
              const score = item.result?.match?.match_score ?? "--";

              return (
                <button
                  key={item._id}
                  onClick={() => onSelect(item._id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isActive
                      ? "border-[#bcb0ff] bg-[#f1eeff]"
                      : "border-[#d9d3ff] bg-white hover:bg-[#f8f6ff]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#33246f]">
                        {item.target?.role || "Target role"}
                      </p>
                      <p className="truncate text-xs text-[#6a6787]">
                        {item.target?.company || "Target company"} · {item.candidate?.name || "Candidate"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#5d46d8] px-2 py-1 text-xs font-semibold text-white">
                      {score}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#6a6787]">
                    {item.jd}
                  </p>
                  <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#9d97c2]">
                    {formatDate(item.createdAt)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
