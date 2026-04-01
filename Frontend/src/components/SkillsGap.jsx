import { useState } from "react";

const priorityOrder = { High: 0, Medium: 1, Low: 2 };
const priorityStyles = {
  High: "border-[#d8ccff] bg-[#f4f1ff] text-[#5a43c2]",
  Medium: "border-[#c9e8d5] bg-[#eefbf3] text-[#2f7d59]",
  Low: "border-[#d7e5ff] bg-[#f3f8ff] text-[#3568b3]"
};

function ResourceList({ title, items, tone }) {
  if (!items?.length) {
    return null;
  }

  return (
    <div>
      <h4 className="mb-3 font-serif text-2xl font-semibold text-[#5f3512]">{title}</h4>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <a
            key={item.link}
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-[24px] border p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(118,87,52,0.12)] ${tone}`}
          >
            <p className="font-serif text-xl font-semibold text-[#5f3512]">{item.title}</p>
            <p className="mt-2 text-sm leading-6 text-[#7c5b3b]">{item.snippet}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function SkillGap({ data, resources }) {
  const [open, setOpen] = useState({});
  const gaps = [...(data?.gaps || [])].sort(
    (left, right) => (priorityOrder[left.priority] ?? 2) - (priorityOrder[right.priority] ?? 2)
  );

  return (
    <div className="space-y-4">
      <div className="rounded-[30px] border border-[#d9d3ff] bg-white p-6 shadow-[0_14px_32px_rgba(88,73,166,0.08)]">
        <h2 className="font-serif text-3xl font-semibold text-[#33246f]">Skill gaps with learning resources</h2>
        <p className="mt-2 text-sm leading-7 text-[#5a5675]">
          Each missing skill opens into a curated set of videos, tutorials, and certification links so you can move straight from feedback to action.
        </p>
      </div>

      {gaps.length === 0 && (
        <div className="rounded-[30px] border border-[#c9e8d5] bg-[#eefbf3] p-5 text-sm text-[#2f7d59]">
          No major skill gaps were detected for this match.
        </div>
      )}

      {gaps.map((gap) => {
        const skill = gap.skill || "Untitled skill";
        const isOpen = open[skill];
        const resourceSet = resources?.[skill] || {};

        return (
          <div key={skill} className="overflow-hidden rounded-[30px] border border-[#d9d3ff] bg-white shadow-[0_14px_32px_rgba(88,73,166,0.08)]">
            <button
              onClick={() => setOpen((current) => ({ ...current, [skill]: !current[skill] }))}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left"
            >
              <div className="flex items-center gap-3">
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${priorityStyles[gap.priority] || priorityStyles.Medium}`}>
                  {gap.priority || "Medium"}
                </span>
                <div>
                  <p className="font-serif text-2xl font-semibold text-[#33246f]">{skill}</p>
                  <p className="text-sm text-[#6a6787]">{gap.learn_in || "Flexible timeline"}</p>
                </div>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7d77a8]">
                {isOpen ? "Hide" : "Open"}
              </span>
            </button>

            {isOpen && (
              <div className="border-t border-[#ece8ff] px-5 py-5">
                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="rounded-[24px] border border-[#d9d3ff] bg-[#faf9ff] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7d77a8]">Why it matters</p>
                    <p className="mt-3 text-sm leading-7 text-[#504d6e]">{gap.why_needed}</p>
                  </div>
                  <div className="rounded-[24px] border border-[#c9e8d5] bg-[#f5fdf8] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#4d8d6d]">How to learn</p>
                    <p className="mt-3 text-sm leading-7 text-[#3e6a56]">{gap.how_to_learn}</p>
                  </div>
                  <div className="rounded-[24px] border border-[#d7e5ff] bg-[#f6f9ff] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#4c73a8]">Suggested search</p>
                    <p className="mt-3 text-sm leading-7 text-[#426189]">{gap.search_query || `${skill} tutorial`}</p>
                  </div>
                </div>

                <div className="mt-6 space-y-6">
                  <ResourceList title="YouTube Tutorials" items={resourceSet.videos} tone="border-[#d7e5ff] bg-[#f6f9ff]" />
                  <ResourceList title="Tutorials and Documentation" items={resourceSet.tutorials} tone="border-[#d9d3ff] bg-[#faf9ff]" />
                  <ResourceList title="Certification Courses" items={resourceSet.certs} tone="border-[#c9e8d5] bg-[#f5fdf8]" />
                </div>
              </div>
            )}
          </div>
        );
      })}

      {(data?.quick_wins || []).length > 0 && (
        <div className="rounded-[30px] border border-[#d9d3ff] bg-white p-5 shadow-[0_14px_32px_rgba(88,73,166,0.08)]">
          <h3 className="font-serif text-3xl font-semibold text-[#33246f]">Quick wins for this week</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {data.quick_wins.map((item) => (
              <div key={item} className="rounded-[24px] border border-[#d9d3ff] bg-[#faf9ff] p-4 text-sm leading-7 text-[#504d6e]">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
