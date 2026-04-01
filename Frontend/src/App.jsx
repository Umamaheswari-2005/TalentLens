import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./components/Sidebar";
import MatchScore from "./components/MatchScore";
import SkillGap from "./components/SkillsGap";
import MockInterview from "./components/MockInterview";
import ResumeFixes from "./components/ResumeFixes";
import ActionPlan from "./components/ActionPlan";

const TABS = ["Match Score", "Skill Gap", "Mock Interview", "Resume Fixes", "Action Plan"];

const EMPTY_FORM = {
  name: "",
  company: "",
  role: "",
  experience: "",
  jd: ""
};

function normalizeHistoryRecord(record) {
  if (!record) {
    return null;
  }

  if (record.result) {
    return {
      analysisId: record._id,
      createdAt: record.createdAt,
      match: record.result.match || {},
      plan: record.result.plan || {},
      mock: record.result.mock || {},
      fixes: record.result.fixes || {},
      resources: record.result.resources || {},
      candidate: record.candidate || {},
      target: record.target || {},
      jd: record.jd || "",
      resume: record.resume || {}
    };
  }

  return record;
}

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [selectedHistoryId, setSelectedHistoryId] = useState(null);

  const loadHistory = async (focusId) => {
    setHistoryLoading(true);
    try {
      const { data } = await axios.get("/api/analyses");
      setHistory(data);

      if (focusId) {
        setSelectedHistoryId(focusId);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load saved analyses.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async () => {
    if (!resume || !form.jd || !form.name || !form.company || !form.role || !form.experience) {
      setError("Fill all fields and upload a resume before running analysis.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("resume", resume);
      fd.append("jd", form.jd);
      fd.append("name", form.name);
      fd.append("company", form.company);
      fd.append("role", form.role);
      fd.append("experience", form.experience);

      const { data } = await axios.post("/api/analyze", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 180000
      });

      const normalized = normalizeHistoryRecord({
        ...data,
        candidate: { name: form.name, experience: form.experience },
        target: { company: form.company, role: form.role },
        jd: form.jd,
        resume: { filename: resume.name }
      });

      setResult(normalized);
      setActiveTab(0);
      setSelectedHistoryId(data.analysisId);
      await loadHistory(data.analysisId);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = async (id) => {
    setError("");
    setSelectedHistoryId(id);

    try {
      const { data } = await axios.get(`/api/analyses/${id}`);
      const normalized = normalizeHistoryRecord(data);

      setResult(normalized);
      setActiveTab(0);
      setForm({
        name: normalized.candidate.name || "",
        company: normalized.target.company || "",
        role: normalized.target.role || "",
        experience: normalized.candidate.experience || "",
        jd: normalized.jd || ""
      });
      setResume(null);
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to load that saved analysis.");
    }
  };

  const handleNewAnalysis = () => {
    setSelectedHistoryId(null);
    setResult(null);
    setResume(null);
    setError("");
    setActiveTab(0);
    setForm(EMPTY_FORM);
  };

  return (
    <div className="min-h-screen bg-[#f6f4ff] text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar
          history={history}
          selectedId={selectedHistoryId}
          loading={historyLoading}
          onSelect={handleSelectHistory}
          onNewAnalysis={handleNewAnalysis}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-10">
            <section className="rounded-[34px] border border-[#d9d3ff] bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.96),_rgba(247,244,255,0.96)_52%),linear-gradient(180deg,_#ffffff,_#f1efff)] p-6 shadow-[0_24px_70px_rgba(88,73,166,0.12)] sm:p-10">
              <div className="mx-auto max-w-4xl text-center">
                <p className="inline-flex rounded-full border border-[#c7beff] bg-[#f2efff] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.35em] text-[#5a43c2]">
                  TalentLens
                </p>
                <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-[#33246f] sm:text-6xl">
                  Don&apos;t guess your fit. Know it, prove it, grow it.
                </h1>
                <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-[#5a5675]">
                  Every hidden strength deserves to be seen. Let your skills speak louder than doubt.
                </p>
              </div>

              <div className="mx-auto mt-8 max-w-4xl rounded-[30px] border border-[#d9d3ff] bg-white/92 p-5 shadow-[0_16px_45px_rgba(88,73,166,0.10)] sm:p-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["name", "Candidate Name", "Priya Sharma"],
                    ["company", "Target Company", "Google"],
                    ["role", "Target Role", "Software Engineer"],
                    ["experience", "Experience", "2 years"]
                  ].map(([key, label, placeholder]) => (
                    <label key={key} className="text-left">
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-[#6c63a2]">
                        {label}
                      </span>
                      <input
                        value={form[key]}
                        onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                        placeholder={placeholder}
                        className="w-full rounded-2xl border border-[#d9d3ff] bg-[#faf9ff] px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#6952db] focus:ring-2 focus:ring-[#ddd7ff]"
                      />
                    </label>
                  ))}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr,1.1fr]">
                  <label className="rounded-[28px] border border-dashed border-[#c7beff] bg-[#f7f4ff] p-5 text-left">
                    <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-[#5a43c2]">
                      Resume Upload
                    </span>
                    <p className="mt-2 text-sm leading-6 text-[#5a5675]">
                      Upload PDF, DOCX, or TXT. The latest uploaded resume is used for the next analysis run.
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      onChange={(event) => setResume(event.target.files?.[0] || null)}
                      className="mt-4 block w-full text-sm text-[#5a5675] file:mr-4 file:rounded-full file:border-0 file:bg-[#6952db] file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-[#5742bb]"
                    />
                    <p className="mt-3 text-xs text-[#7d77a8]">
                      {resume ? `Selected: ${resume.name}` : result?.resume?.filename ? `Viewing saved run: ${result.resume.filename}` : "No file selected"}
                    </p>
                  </label>

                  <label className="text-left">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-[#6c63a2]">
                      Job Description
                    </span>
                    <textarea
                      value={form.jd}
                      onChange={(event) => setForm((current) => ({ ...current, jd: event.target.value }))}
                      placeholder="Paste the full JD here..."
                      rows={10}
                      className="w-full rounded-[28px] border border-[#d9d3ff] bg-[#faf9ff] px-4 py-4 text-sm leading-7 text-slate-900 outline-none transition focus:border-[#6952db] focus:ring-2 focus:ring-[#ddd7ff]"
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="inline-flex min-w-56 items-center justify-center rounded-full bg-[linear-gradient(135deg,#5d46d8,#7a63f1)] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(93,70,216,0.22)] transition hover:translate-y-[-1px] hover:shadow-[0_14px_35px_rgba(93,70,216,0.28)] disabled:cursor-not-allowed disabled:bg-[#d8d3f7] disabled:text-[#76719a]"
                  >
                    {loading ? "Running analysis..." : "Analyze Resume Match"}
                  </button>
                  <button
                    onClick={handleNewAnalysis}
                    className="inline-flex rounded-full border border-[#c7beff] bg-[#faf9ff] px-6 py-3 text-sm font-semibold text-[#5a43c2] transition hover:bg-[#f3f1ff]"
                  >
                    Clear Form
                  </button>
                </div>

                {error && (
                  <div className="mt-5 rounded-2xl border border-[#d8ccff] bg-[#f4f1ff] px-4 py-3 text-sm text-[#5a43c2]">
                    {error}
                  </div>
                )}
              </div>
            </section>

            <section className="mx-auto w-full max-w-5xl pb-10">
              {!result && !loading && (
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    ["Accurate Match Score", "Technical + experience + domain breakdown"],
                    ["Skill Gap + Live Resources", "Tutorials, videos & certification courses"],
                    ["Mock Interview", "Company-specific questions with structured tips"],
                    ["Resume Fixes + ATS Score", "Before/after with keyword analysis"],
                    ["Hidden Strengths", "Skills you're underselling"],
                    ["Action Plan", "Prioritized roadmap to get hired"]
                  ].map(([title, description]) => (
                    <div key={title} className="rounded-[26px] border border-[#d9d3ff] bg-[#ffffff] p-5 text-left shadow-[0_14px_32px_rgba(88,73,166,0.08)]">
                      <h2 className="font-serif text-2xl font-semibold text-[#33246f]">{title}</h2>
                      <p className="mt-2 text-sm leading-7 text-[#5a5675]">{description}</p>
                    </div>
                  ))}
                </div>
              )}

              {loading && (
                <div className="rounded-[30px] border border-[#d9d3ff] bg-[#ffffff] px-6 py-16 text-center shadow-[0_14px_32px_rgba(88,73,166,0.08)]">
                  <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#ddd7ff] border-t-[#5d46d8]" />
                  <p className="mt-5 font-serif text-2xl font-semibold text-[#33246f]">Analyzing your profile...</p>
                  <p className="mt-2 text-sm text-[#6a6787]">This can take 20 to 40 seconds depending on the JD and resume length.</p>
                </div>
              )}

              {!loading && result && (
                <div className="space-y-6">
                  <div className="rounded-[30px] border border-[#c7beff] bg-[linear-gradient(135deg,#43308f,#5d46d8_55%,#3aa56e)] px-6 py-5 text-center shadow-[0_18px_42px_rgba(67,48,143,0.22)]">
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#dfd9ff]">Report Highlight</p>
                    <p className="mt-3 font-serif text-3xl font-semibold text-white">
                      {result.target?.role || form.role} at {result.target?.company || form.company}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-[#eef6ff]">
                      Saved analysis for {result.candidate?.name || form.name}. Review the sections below to see your fit, gaps, and next moves.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {TABS.map((tab, index) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(index)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          activeTab === index
                            ? "bg-[linear-gradient(135deg,#5d46d8,#7a63f1)] text-white shadow-[0_10px_24px_rgba(93,70,216,0.22)]"
                            : "border border-[#c7beff] bg-[#faf9ff] text-[#5a43c2] hover:bg-[#f3f1ff]"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {activeTab === 0 && <MatchScore data={result.match} />}
                  {activeTab === 1 && <SkillGap data={result.plan} resources={result.resources} />}
                  {activeTab === 2 && (
                    <MockInterview
                      data={result.mock}
                      company={result.target?.company || form.company}
                      role={result.target?.role || form.role}
                    />
                  )}
                  {activeTab === 3 && <ResumeFixes data={result.fixes} />}
                  {activeTab === 4 && <ActionPlan plan={result.plan} mock={result.mock} fixes={result.fixes} />}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
