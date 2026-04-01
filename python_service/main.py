from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import fitz, docx, io
from analyzer import analyze
from resources import fetch_all_skill_resources

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def extract_text(file_bytes, filename):
    if filename.endswith(".pdf"):
        doc  = fitz.open(stream=file_bytes, filetype="pdf")
        return "\n".join(page.get_text() for page in doc)
    elif filename.endswith(".docx"):
        d = docx.Document(io.BytesIO(file_bytes))
        return "\n".join(p.text for p in d.paragraphs)
    return file_bytes.decode("utf-8", errors="ignore")

@app.post("/analyze")
async def analyze_route(
    resume:     UploadFile = File(...),
    jd:         str        = Form(...),
    name:       str        = Form(...),
    company:    str        = Form(...),
    role:       str        = Form(...),
    experience: str        = Form(...)
):
    file_bytes  = await resume.read()
    resume_text = extract_text(file_bytes, resume.filename)
    match, plan, mock, fixes = analyze(resume_text, jd, name, company, role, experience)

    # Fetch resources for all skill gaps
    gaps      = plan.get("gaps", [])
    resources = fetch_all_skill_resources(gaps)

    return {
        "match":     match,
        "plan":      plan,
        "mock":      mock,
        "fixes":     fixes,
        "resources": resources
    }

@app.get("/health")
def health():
    return {"status": "ok"}