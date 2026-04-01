import json
import os

import groq


def load_local_env():
    env_path = os.path.join(os.path.dirname(__file__), ".env")
    if not os.path.exists(env_path):
        return

    with open(env_path, "r", encoding="utf-8") as env_file:
        for raw_line in env_file:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue

            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")

            if key and key not in os.environ:
                os.environ[key] = value


load_local_env()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
client = groq.Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None


def normalize_skill_name(skill):
    return " ".join(str(skill or "").strip().lower().replace("/", " / ").split())


def dedupe_skill_list(items):
    seen = set()
    output = []

    for item in items or []:
        text = str(item or "").strip()
        normalized = normalize_skill_name(text)

        if not text or not normalized or normalized in seen:
            continue

        seen.add(normalized)
        output.append(text)

    return output


def filter_missing_skills(match):
    matched = {
        normalize_skill_name(skill)
        for skill in dedupe_skill_list(match.get("matched_skills", []))
    }

    missing = []
    seen_missing = set()

    for skill in dedupe_skill_list(match.get("missing_skills", [])):
        normalized = normalize_skill_name(skill)

        if normalized in matched or normalized in seen_missing:
            continue

        seen_missing.add(normalized)
        missing.append(skill)

    match["matched_skills"] = dedupe_skill_list(match.get("matched_skills", []))
    match["missing_skills"] = missing
    match["hidden_strengths"] = dedupe_skill_list(match.get("hidden_strengths", []))
    match["overqualified_areas"] = dedupe_skill_list(match.get("overqualified_areas", []))

    return match


def filter_plan_to_missing_skills(plan, missing_skills):
    allowed = {normalize_skill_name(skill): skill for skill in missing_skills}
    filtered_gaps = []
    seen = set()

    for gap in plan.get("gaps", []):
        skill = str(gap.get("skill", "")).strip()
        normalized = normalize_skill_name(skill)

        if not skill or normalized not in allowed or normalized in seen:
            continue

        seen.add(normalized)
        gap["skill"] = allowed[normalized]
        if not gap.get("search_query"):
            gap["search_query"] = f"{allowed[normalized]} tutorial"
        filtered_gaps.append(gap)

    plan["gaps"] = filtered_gaps
    plan["quick_wins"] = dedupe_skill_list(plan.get("quick_wins", []))

    return plan


def filter_fixes_to_missing_skills(fixes, missing_skills):
    missing_lookup = {normalize_skill_name(skill): skill for skill in missing_skills}
    filtered_keywords = []
    seen = set()

    for keyword in fixes.get("missing_keywords", []):
        normalized = normalize_skill_name(keyword)
        if normalized in missing_lookup and normalized not in seen:
            seen.add(normalized)
            filtered_keywords.append(missing_lookup[normalized])

    fixes["missing_keywords"] = filtered_keywords
    return fixes

def ask_groq(system_prompt, user_prompt):
    if not client:
        raise RuntimeError("Missing GROQ_API_KEY. Set it in python_service/.env or your environment before running the app.")

    r = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role":"system","content":system_prompt},
            {"role":"user","content":user_prompt}
        ],
        temperature=0.3,
        max_tokens=3500
    )
    return r.choices[0].message.content

def safe_parse(text):
    try:
        s = text.find("{"); e = text.rfind("}") + 1
        return json.loads(text[s:e])
    except:
        try:
            s = text.find("["); e = text.rfind("]") + 1
            return json.loads(text[s:e])
        except:
            return {}

def analyze(resume_text, jd_text, name, company, role, experience):
    ctx = f"""
Candidate Name: {name}
Years of Experience: {experience}
Target Role: {role}
Target Company: {company}

=== RESUME ===
{resume_text}

=== JOB DESCRIPTION ===
{jd_text}
"""

    match = safe_parse(ask_groq(
        "You are a senior technical recruiter with 15 years of experience. Be strict, evidence-based, and accurate. Respond ONLY in valid JSON.",
        f"""Analyze this candidate against the JD carefully.
Return exactly this JSON:
{{
  "match_score": <integer 0-100, be strict>,
  "technical_score": <integer 0-100>,
  "experience_score": <integer 0-100>,
  "domain_score": <integer 0-100>,
  "confidence_level": "<Low|Medium|High>",
  "matched_skills": ["every matched technical and soft skill"],
  "missing_skills": ["every missing required skill from JD"],
  "hidden_strengths": ["skills candidate has but hasn't highlighted"],
  "overqualified_areas": ["areas where candidate exceeds requirements"],
  "level_fit": "<Applying too low|Good fit|Applying too high>",
  "years_required": "<what JD requires>",
  "years_candidate": "<what candidate has>",
  "summary": "<3 honest sentences about overall fit, strengths, and main gaps>"
}}

Important rules:
- Treat "missing_skills" as only skills/tools/requirements that are clearly present in the job description but not present in the resume.
- Do not include skills in "missing_skills" if they already appear in the resume, even partially.
- Do not invent extra gap skills beyond the JD.
- Keep skill names concise, concrete, and recruiter-friendly.
{ctx}"""
    ))

    match = filter_missing_skills(match)
    missing_skills = match.get("missing_skills", [])

    plan = safe_parse(ask_groq(
        "You are a career development expert. Respond ONLY in valid JSON.",
        f"""Create a detailed skill gap action plan.
Return exactly this JSON:
{{
  "gaps": [
    {{
      "skill": "<skill name>",
      "priority": "<High|Medium|Low>",
      "why_needed": "<why this skill matters for this specific role>",
      "learn_in": "<realistic time e.g. 2-3 weeks>",
      "how_to_learn": "<specific actionable steps>",
      "search_query": "<5-7 words to find tutorials on this skill>"
    }}
  ],
  "quick_wins": ["<3-5 things candidate can do THIS WEEK>"]
}}

Use ONLY the missing skills below for the "gaps" list. Do not add any skill that is not in this list:
{json.dumps(missing_skills)}

Important rules:
- Every item in "gaps" must correspond to one skill from the missing skills list above.
- If there are no missing skills, return an empty "gaps" array.
- "quick_wins" should align with the same missing skills and this target role.
{ctx}"""
    ))

    plan = filter_plan_to_missing_skills(plan, missing_skills)

    mock = safe_parse(ask_groq(
        f"You are a senior interviewer at {company} hiring for {role}. Respond ONLY in valid JSON.",
        f"""Generate 6 realistic interview questions tailored specifically to {company}'s known
interview style and culture for a {role} position.
Mix: 2 Technical, 2 Behavioral, 2 Situational.
Make questions specific to {company} — not generic.

Return exactly this JSON:
{{
  "questions": [
    {{
      "type": "<Technical|Behavioral|Situational>",
      "question": "<specific question>",
      "why_asked": "<what skill or trait this evaluates>",
      "model_answer_structure": "<how to structure a strong answer e.g. STAR method, walk through code>",
      "tip": "<specific personalized tip based on this candidate's resume background>"
    }}
  ]
}}
{ctx}"""
    ))

    fixes = safe_parse(ask_groq(
        "You are an expert resume writer and recruiter who has reviewed 10,000+ resumes. Respond ONLY in valid JSON.",
        f"""Review this resume for the target role. Provide 5 specific impactful improvements.
Return exactly this JSON:
{{
  "fixes": [
    {{
      "section": "<Summary|Experience|Skills|Education|Projects>",
      "issue": "<specific problem>",
      "before": "<actual or representative text from resume>",
      "after": "<improved version with stronger language and metrics>",
      "impact": "<High|Medium|Low>",
      "reason": "<why this helps with ATS and recruiters>"
    }}
  ],
  "ats_score": <estimated ATS pass rate 0-100>,
  "missing_keywords": ["important JD keywords missing from resume"],
  "overall_tip": "<single most important piece of advice>"
}}

Important rules:
- Write feedback in a professional HR/recruiter tone.
- Base every suggestion on the difference between the JD expectations and the resume evidence.
- Do not use vague criticism, rude phrasing, slang, or dismissive wording.
- Do not say generic things without showing what HR would expect to see instead.
- "missing_keywords" should only include important JD skills/keywords that are not clearly present in the resume.
{ctx}"""
    ))

    fixes = filter_fixes_to_missing_skills(fixes, missing_skills)

    return match, plan, mock, fixes
