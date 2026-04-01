import { useState } from "react";

const badgeTone = {
  Technical: "border-[#ead6ba] bg-[#fffaf0] text-[#8f5528]",
  Behavioral: "border-[#d9e2a9] bg-[#f6f9ec] text-[#6d7d2d]",
  Situational: "border-[#ecd6a3] bg-[#fff7e8] text-[#99661b]"
};

export default function MockInterview({ data, company, role }) {
  const [open, setOpen] = useState({});
  const questions = data?.questions || [];

  return (
    <div className="space-y-4">
      <div className="rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] p-6 shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
        <h2 className="font-serif text-3xl font-semibold text-[#5f3512]">Mock interview</h2>
        <p className="mt-2 text-sm leading-7 text-[#7c5b3b]">
          Tailored questions for {role || "the target role"} at {company || "the target company"}.
        </p>
      </div>

      {questions.map((question, index) => {
        const isOpen = open[index];

        return (
          <div key={`${question.type}-${index}`} className="overflow-hidden rounded-[30px] border border-[#e1c89d] bg-[#fffdf7] shadow-[0_14px_32px_rgba(118,87,52,0.08)]">
            <button
              onClick={() => setOpen((current) => ({ ...current, [index]: !current[index] }))}
              className="flex w-full items-center gap-3 px-5 py-5 text-left"
            >
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeTone[question.type] || "border-[#ead9bc] bg-[#fffaf0] text-[#8f5528]"}`}>
                {question.type || "Question"}
              </span>
              <span className="flex-1 font-serif text-2xl font-semibold text-[#5f3512]">{question.question}</span>
              <span className="text-xs uppercase tracking-[0.2em] text-[#a67a54]">{isOpen ? "Hide" : "Open"}</span>
            </button>

            {isOpen && (
              <div className="border-t border-[#ecd7b0] px-5 py-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#a67a54]">Why it is asked</p>
                    <p className="mt-3 text-sm leading-7 text-[#6f4c2d]">{question.why_asked}</p>
                  </div>
                  <div className="rounded-[24px] border border-[#ead9bc] bg-[#fffaf0] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#a67a54]">Answer structure</p>
                    <p className="mt-3 text-sm leading-7 text-[#6f4c2d]">{question.model_answer_structure}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-[24px] border border-[#d7b171] bg-[linear-gradient(135deg,#5f234e,#a4441e_58%,#96430e)] p-5 text-sm leading-7 text-[#fff5ec] shadow-[0_18px_42px_rgba(114,49,24,0.20)]">
                  {question.tip}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
