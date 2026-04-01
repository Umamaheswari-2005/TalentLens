function MetricCard({ label, value, accent, border }) {
  return (
    <div className={`rounded-[26px] border bg-[#fffdf7] p-5 text-center shadow-[0_12px_28px_rgba(118,87,52,0.08)] ${border}`}>
      <p className={`font-serif text-5xl font-semibold ${accent}`}>{value}%</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9b734d]">{label}</p>
    </div>
  );
}

export default function MatchScore({ data }) {
  if (!data) {
    return null;
  }

  const score = data.match_score || 0;
  const accent = score >= 70 ? "text-[#7f8c35]" : score >= 45 ? "text-[#b17a1b]" : "text-[#b14d43]";
  const bar = score >= 70 ? "bg-[#9eaa4e]" : score >= 45 ? "bg-[#d29934]" : "bg-[#d46a5d]";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Overall Match" value={score} accent={accent} border="border-[#e1c89d]" />
        <MetricCard label="Technical" value={data.technical_score || 0} accent="text-[#875627]" border="border-[#e1c89d]" />
        <MetricCard label="Experience" value={data.experience_score || 0} accent="text-[#6f4c2d]" border="border-[#e1c89d]" />
        <MetricCard label="Domain" value={data.domain_score || 0} accent="text-[#935532]" border="border-[#e1c89d]" />
      </div>

      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-6 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-[#6f4c2d]">
            Overall fit: <span className={accent}>{data.level_fit || "Pending"}</span>
          </p>
          <p className="text-sm text-[#8a6847]">{data.confidence_level || "Unknown"} confidence</p>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#f0e0c5]">
          <div className={`h-full rounded-full ${bar}`} style={{ width: `${score}%` }} />
        </div>
        <div className="mt-3 flex flex-col gap-2 text-sm text-[#8a6847] sm:flex-row sm:justify-between">
          <span>Candidate experience: {data.years_candidate || "Not stated"}</span>
          <span>JD asks for: {data.years_required || "Not stated"}</span>
        </div>
      </div>

      <div className="rounded-[30px] border border-[#d7b171] bg-[linear-gradient(135deg,#5f234e,#a4441e_58%,#96430e)] p-6 text-sm leading-8 text-[#fff5ec] shadow-[0_18px_42px_rgba(114,49,24,0.24)]">
        {data.summary}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["Matched Skills", data.matched_skills, "border-[#c9d58a] bg-[#f8f7ea] text-[#65772e]"],
          ["Missing Skills", data.missing_skills, "border-[#ebbab2] bg-[#fff1ef] text-[#a64f40]"],
          ["Hidden Strengths", data.hidden_strengths, "border-[#ebd6aa] bg-[#fff8ea] text-[#9f6d20]"]
        ].map(([title, values, tone]) => (
          <div key={title} className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-5 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
            <h3 className="font-serif text-2xl font-semibold text-[#5f3512]">{title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {(values || []).map((value) => (
                <span key={value} className={`rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
