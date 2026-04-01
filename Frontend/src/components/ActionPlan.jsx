import { useState } from "react";

const priorityOrder = { High: 0, Medium: 1, Low: 2 };

export default function ActionPlan({ plan, mock, fixes }) {
  const [checked, setChecked] = useState({});
  const gaps = [...(plan?.gaps || [])].sort(
    (left, right) => (priorityOrder[left.priority] ?? 2) - (priorityOrder[right.priority] ?? 2)
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-6 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <h2 className="font-serif text-3xl font-semibold text-[#5f3512]">Execution plan</h2>
        <p className="mt-2 text-sm leading-7 text-[#7c5b3b]">Use this as the working checklist for the next interview cycle.</p>
      </div>

      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-5 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <h3 className="font-serif text-3xl font-semibold text-[#5f3512]">Skill roadmap</h3>
        <div className="mt-4 space-y-3">
          {gaps.map((gap, index) => (
            <div key={`${gap.skill}-${index}`} className="rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4">
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${gap.priority === "High" ? "bg-[#d46a5d]" : gap.priority === "Medium" ? "bg-[#d29934]" : "bg-[#9eaa4e]"}`} />
                <p className="font-serif text-2xl font-semibold text-[#5f3512]">{index + 1}. {gap.skill}</p>
              </div>
              <p className="mt-2 text-sm text-[#8a6847]">{gap.learn_in}</p>
              <p className="mt-2 text-sm leading-7 text-[#6f4c2d]">{gap.how_to_learn}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-5 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <h3 className="font-serif text-3xl font-semibold text-[#5f3512]">Interview prep checklist</h3>
        <div className="mt-4 space-y-3">
          {(mock?.questions || []).map((question, index) => (
            <label key={`${question.question}-${index}`} className="flex items-start gap-3 rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4">
              <input
                type="checkbox"
                checked={!!checked[index]}
                onChange={() => setChecked((current) => ({ ...current, [index]: !current[index] }))}
                className="mt-1 accent-[#b75d28]"
              />
              <span className={`text-sm leading-7 ${checked[index] ? "text-[#b4a18f] line-through" : "text-[#6f4c2d]"}`}>
                {question.question}
              </span>
            </label>
          ))}
        </div>
      </div>

      {(fixes?.missing_keywords || []).length > 0 && (
        <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-5 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
          <h3 className="font-serif text-3xl font-semibold text-[#5f3512]">Resume keywords to add</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {fixes.missing_keywords.map((keyword) => (
              <span key={keyword} className="rounded-full border border-[#ead9bc] bg-[#fffaf0] px-3 py-1 text-xs font-semibold text-[#8f5528]">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {(plan?.quick_wins || []).length > 0 && (
        <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-5 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
          <h3 className="font-serif text-3xl font-semibold text-[#5f3512]">Quick wins</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {plan.quick_wins.map((item) => (
              <div key={item} className="rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4 text-sm leading-7 text-[#6f4c2d]">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
