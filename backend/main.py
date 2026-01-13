"""
FastAPI Backend for PaperQA System
"""
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, HttpUrl
from typing import Optional, List, Dict
import re
import json

from textin_client import OCRClient
from deepseek_client import DeepSeekClient

app = FastAPI(title="PaperQA API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global clients (will be initialized with config)
textin_client: Optional[OCRClient] = None
deepseek_client: Optional[DeepSeekClient] = None


class ConfigModel(BaseModel):
    textin_app_id: str
    textin_secret: str
    deepseek_api_key: str


class ParseRequest(BaseModel):
    url: Optional[str] = None


class Section(BaseModel):
    title: str
    content: str
    index: int


class QARequest(BaseModel):
    question: str
    sections: List[Section]


@app.post("/api/config")
async def set_config(config: ConfigModel):
    """Initialize API clients with user configuration"""
    global textin_client, deepseek_client

    try:
        textin_client = OCRClient(config.textin_app_id, config.textin_secret)
        deepseek_client = DeepSeekClient(config.deepseek_api_key)
        return {"status": "success", "message": "Configuration saved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/parse/url")
async def parse_pdf_url(request: ParseRequest):
    """Parse PDF from arxiv URL"""
    if not textin_client:
        raise HTTPException(status_code=400, detail="Please configure API keys first")

    if not request.url:
        raise HTTPException(status_code=400, detail="URL is required")

    try:
        # Convert arxiv URL to PDF URL if needed
        pdf_url = request.url
        if "arxiv.org/abs/" in pdf_url:
            pdf_url = pdf_url.replace("/abs/", "/pdf/") + ".pdf"

        result = await textin_client.parse_pdf_from_url(pdf_url)
        markdown_content = result.get("markdown", "")

        # Split into sections
        sections = split_markdown_sections(markdown_content)

        return {
            "status": "success",
            "markdown": markdown_content,
            "sections": sections,
            "pdf_url": pdf_url
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/parse/upload")
async def parse_pdf_upload(file: UploadFile = File(...)):
    """Parse uploaded PDF file"""
    if not textin_client:
        raise HTTPException(status_code=400, detail="Please configure API keys first")

    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    try:
        content = await file.read()
        result = await textin_client.parse_pdf_from_file(content, file.filename)
        markdown_content = result.get("markdown", "")

        # Split into sections
        sections = split_markdown_sections(markdown_content)

        return {
            "status": "success",
            "markdown": markdown_content,
            "sections": sections,
            "filename": file.filename
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/qa")
async def answer_question(request: QARequest):
    """Answer question with streaming response"""
    if not deepseek_client:
        raise HTTPException(status_code=400, detail="Please configure API keys first")

    try:
        # Convert sections to dict format
        sections_dict = [
            {"title": s.title, "content": s.content}
            for s in request.sections
        ]

        # Select relevant sections
        relevant_indices = await deepseek_client.select_relevant_sections(
            request.question,
            sections_dict
        )

        # Get selected sections
        selected_sections = [
            sections_dict[i] for i in relevant_indices
            if i < len(sections_dict)
        ]

        if not selected_sections:
            # If no sections selected, use all sections
            selected_sections = sections_dict[:3]  # Use first 3 sections as fallback
            relevant_indices = list(range(min(3, len(sections_dict))))

        async def generate():
            # First, send the selected section indices
            yield f"data: {json.dumps({'type': 'sections', 'indices': relevant_indices})}\n\n"

            # Then stream the answer
            async for chunk in deepseek_client.answer_question_stream(
                request.question,
                selected_sections
            ):
                yield f"data: {json.dumps({'type': 'content', 'text': chunk})}\n\n"

            # Send done signal
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        return StreamingResponse(
            generate(),
            media_type="text/event-stream"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def split_markdown_sections(markdown: str) -> List[Dict]:
    """Split markdown content by headers (#, ##, ###)"""
    sections = []

    # Split by headers (# or ## or ###)
    lines = markdown.split('\n')
    current_section = {"title": "Introduction", "content": "", "index": 0}

    for line in lines:
        # Check if line is a header
        if line.strip().startswith('#'):
            # Save previous section if it has content
            if current_section["content"].strip():
                sections.append(current_section.copy())

            # Start new section
            header_match = re.match(r'^(#+)\s+(.+)', line.strip())
            if header_match:
                title = header_match.group(2).strip()
                current_section = {
                    "title": title,
                    "content": "",
                    "index": len(sections)
                }
        else:
            current_section["content"] += line + "\n"

    # Add last section
    if current_section["content"].strip():
        sections.append(current_section)

    # If no sections found, treat entire content as one section
    if not sections:
        sections = [{
            "title": "Full Document",
            "content": markdown,
            "index": 0
        }]

    return sections


@app.get("/")
async def root():
    return {"message": "PaperQA API is running"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
