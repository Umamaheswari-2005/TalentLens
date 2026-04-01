import { useState } from "react";

const impactOrder = { High: 0, Medium: 1, Low: 2 };
const impactStyle = {
  High: "border-[#ebbab2] bg-[#fff0ec] text-[#a3503d]",
  Medium: "border-[#ecd6a3] bg-[#fff7e8] text-[#99661b]",
  Low: "border-[#d9e2a9] bg-[#f6f9ec] text-[#6d7d2d]"
};

export default function ResumeFixes({ data }) {
  const [open, setOpen] = useState({});
  const fixes = [...(data?.fixes || [])].sort(
    (left, right) => (impactOrder[left.impact] ?? 2) - (impactOrder[right.impact] ?? 2)
  );
  const ats = data?.ats_score || 0;

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-6 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#5f3512]">Resume fixes</h2>
            <p className="mt-2 text-sm leading-7 text-[#7c5b3b]">Targeted improvements for ATS and recruiter readability.</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#a67a54]">ATS score</p>
            <p className="font-serif text-4xl font-semibold text-[#5f3512]">{ats}%</p>
          </div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#f0e0c5]">
          <div
            className={`h-full rounded-full ${ats >= 70 ? "bg-[#9eaa4e]" : ats >= 45 ? "bg-[#d29934]" : "bg-[#d46a5d]"}`}
            style={{ width: `${ats}%` }}
          />
        </div>
        {(data?.missing_keywords || []).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {data.missing_keywords.map((keyword) => (
              <span key={keyword} className="rounded-full border border-[#ead9bc] bg-[#fffaf0] px-3 py-1 text-xs font-semibold text-[#8f5528]">
                {keyword}
              </span>
            ))}
          </div>
        )}
      </div>

      {fixes.map((fix, index) => {
        const isOpen = open[index];

        return (
          <div key={`${fix.section}-${index}`} className="overflow-hidden rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
            <button
              onClick={() => setOpen((current) => ({ ...current, [index]: !current[index] }))}
              className="flex w-full items-center gap-3 px-5 py-5 text-left"
            >
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${impactStyle[fix.impact] || impactStyle.Medium}`}>
                {fix.impact || "Medium"} impact
              </span>
              <span className="rounded-full border border-[#ead9bc] bg-[#fffaf0] px-3 py-1 text-xs font-semibold text-[#8f5528]">
                {fix.section}
              </span>
              <span className="flex-1 font-serif text-2xl font-semibold text-[#5f3512]">{fix.issue}</span>
              <span className="text-xs uppercase tracking-[0.2em] text-[#a67a54]">{isOpen ? "Hide" : "Open"}</span>
            </button>

            {isOpen && (
              <div className="border-t border-[#ecd7b0] px-5 py-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[24px] border border-[#ebbab2] bg-[#fff0ec] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#a3503d]">Before</p>
                    <p className="mt-3 text-sm leading-7 text-[#8b4437]">{fix.before}</p>
                  </div>
                  <div className="rounded-[24px] border border-[#d9e2a9] bg-[#f6f9ec] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6d7d2d]">After</p>
                    <p className="mt-3 text-sm leading-7 text-[#607127]">{fix.after}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4 text-sm leading-7 text-[#6f4c2d]">
                  {fix.reason}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {data?.overall_tip && (
        <div className="rounded-[30px] border border-[#d7b171] bg-[linear-gradient(135deg,#5f234e,#a4441e_58%,#96430e)] p-6 text-sm leading-7 text-[#fff5ec] shadow-[0_18px_42px_rgba(114,49,24,0.20)]">
          {data.overall_tip}
        </div>
      )}
    </div>
  );
}
