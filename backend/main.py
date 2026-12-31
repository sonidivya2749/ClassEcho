from fastapi import FastAPI, UploadFile, File, HTTPException, Request, Form, Depends, BackgroundTasks
from fastapi.staticfiles import StaticFiles
from fastapi.concurrency import run_in_threadpool
from audio_extractor import extract_audio
from transcriber import transcribe
from summarizer import summarize, lectChat, generate_flowchart
from pydantic import BaseModel, Field
from typing import Literal
from security import limiter, is_youtube_url, valid_id

from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from admin_routes import router as admin_router
from database import get_db, init_db
from fastapi.middleware.cors import CORSMiddleware

from fastapi.responses import FileResponse, JSONResponse
from models import Lecture
from sqlalchemy.orm import Session

from apscheduler.schedulers.background import BackgroundScheduler
from cleanup import deleted_exp_lecture, cleanup_temp_files
from datetime import datetime, timezone
from pdf_generator import generate_pdf

import os
import uuid
import shutil
import json
import asyncio
import logging 

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Turn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=8000)

class ChatRequest(BaseModel):
    transcript: str = Field(max_length=200_000)
    question: str = Field(default="", max_length=2000)
    history: list[Turn] = Field(default=[], max_length=10)


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
 
scheduler = BackgroundScheduler()
scheduler.add_job(deleted_exp_lecture, 'interval', hours=1)
scheduler.add_job(cleanup_temp_files, 'interval', hours=1)
scheduler.start()                               

init_db()
app.include_router(admin_router)
os.makedirs("temp", exist_ok=True)
os.makedirs("lectures", exist_ok=True)
notes_lock = asyncio.Lock()

@app.middleware("http")
async def limit_body(request: Request, call_next):
    length = request.headers.get("content-length", "")
    if length.isdigit() and int(length) > 1025 * 1024 * 1024:
        return JSONResponse({"detail": "Max size 1GB"}, status_code=413)
    return await call_next(request)


@app.post("/upload")
@limiter.limit("5/minute")
async def upload_file(request: Request, file: UploadFile = File(None), youtube_url : str = Form(None)):

    if file and youtube_url:
      raise HTTPException(status_code=400, detail="Provide either a file or a YouTube link, not both.")

    if not file and not youtube_url:
      raise HTTPException( status_code=400, detail="Provide either a file or a YouTube link." )

    if youtube_url and not is_youtube_url(youtube_url):
        raise HTTPException(status_code=400, detail="Only YouTube links are supported.")

    unique_id = str(uuid.uuid4())[:8]
    video_path = os.path.join("temp", f"video_{unique_id}.mp4")
    audio_path = os.path.join("temp", f"audio_{unique_id}.wav")
    pdf_path = os.path.join("temp", f"notes_{unique_id}.pdf")

    extraction_target =video_path

    if file is not None:
        if file.content_type not in ["video/mp4", "video/x-matroska", "video/webm"]:
              raise HTTPException(status_code=400, detail="Invalid format")

        MAX_SIZE = 1024 * 1024 * 1024
        file.file.seek(0, 2)
        size = file.file.tell()
        file.file.seek(0)

        if size > MAX_SIZE:
             raise HTTPException(status_code=400, detail="Max size 1GB")
        
        with open(video_path, "wb")as buffer:
            await run_in_threadpool(shutil.copyfileobj, file.file, buffer)

    elif youtube_url:
       extraction_target = youtube_url


    transcript = None
    notes = None

    try:
        audio_path = await run_in_threadpool(extract_audio, extraction_target, audio_path)  # freed the main thread
        transcript = await run_in_threadpool(transcribe, audio_path)
        notes = await run_in_threadpool(summarize, transcript)  
        await run_in_threadpool(generate_pdf, notes, pdf_path)
    
        return {
            "msg": "success",
            "video_id": unique_id,
            "transcript": transcript,
            "notes": notes,
            "pdf_download": f"/download/{unique_id}"
          }
    
    except Exception as e:
       logger.exception(e)
       raise HTTPException(status_code=500, detail="Internal server error")

    finally:
        if os.path.exists(video_path):
            os.remove(video_path)

        if audio_path and os.path.exists(audio_path):
            os.remove(audio_path)


@app.get("/lecture/{lecture_id}")
def get_lecture(lecture_id: str, db:Session = Depends(get_db)):
    valid_id(lecture_id)
    
    lecture = db.query(Lecture).filter(Lecture.id == lecture_id).first()

    if not lecture:
         raise HTTPException(status_code=404, detail="Lecture not found")
    
    if lecture.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
         raise HTTPException(status_code=410, detail="Lecture has expired ")
    
    if not os.path.exists(lecture.video_path):
       raise HTTPException(status_code=404, detail= "lecture not exist ")
    
    return FileResponse(lecture.video_path)


@app.get("/lectures")
def lecture_query(db: Session = Depends(get_db)):

    active_lecture = db.query(Lecture).filter(Lecture.expires_at > datetime.now(timezone.utc).replace(tzinfo=None)).all()
    lecture_list = []

    for lecture in active_lecture:
       lecture_list.append({"id": lecture.id, "title": lecture.title, "created_at": lecture.created_at, "expires_at": lecture.expires_at})
    return lecture_list



@app.post("/lecture/{lecture_id}/notes")
@limiter.limit("10/minute")
async def generate_notesForLec(request: Request, lecture_id: str, db:Session = Depends(get_db)):
    valid_id(lecture_id)
    lecture = db.query(Lecture).filter(Lecture.id == lecture_id).first()

    if not lecture:
        raise HTTPException(status_code=404, detail="Lecture not found")

    if lecture.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
        raise HTTPException(status_code=410, detail="Lecture has expired ")

    cache_path = os.path.join("lectures", f"{lecture_id}.json")
    pdf_path = os.path.join("lectures", f"{lecture_id}.pdf")
    audio_path = os.path.join("temp", f"audio_{lecture_id}.wav")

    # one generation at a time; later visitors get the saved result
    async with notes_lock:
        if os.path.exists(cache_path):
            with open(cache_path, encoding="utf-8") as f:
                return json.load(f)
        try:
            await run_in_threadpool(extract_audio, lecture.video_path, audio_path)
            transcript = await run_in_threadpool(transcribe, audio_path)
            notes = await run_in_threadpool(summarize, transcript)
            await run_in_threadpool(generate_pdf, notes, pdf_path, lecture.title)
        except Exception as e:
            logger.exception(e)
            raise HTTPException(status_code=500, detail="Could not generate notes. Please try again.")
        finally:
            if os.path.exists(audio_path):
                os.remove(audio_path)

        result = {
            "msg": "success",
            "notes": notes,
            "transcript": transcript,
            "lecture_id": lecture_id,
            "lecture_title": lecture.title,
            "pdf_download": f"/download/{lecture_id}",
        }
        with open(cache_path, "w", encoding="utf-8") as f:
            json.dump(result, f)
        return result

@app.get("/download/{video_id}")
def download_pdf(video_id: str):
    valid_id(video_id)
    for pdf_path in (os.path.join("lectures", f"{video_id}.pdf"), os.path.join("temp", f"notes_{video_id}.pdf")):
        if os.path.exists(pdf_path):
            return FileResponse(pdf_path, media_type="application/pdf", filename=f"notes_{video_id}.pdf")
    raise HTTPException(status_code=404, detail="PDF not found.")


@app.post("/chat")
@limiter.limit("20/minute")
async def chat(request: Request, body: ChatRequest):

    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    transcript_text = body.transcript.strip() if body.transcript else ""
    if not transcript_text:
        transcript_text = "Lecture concepts and study notes context."

    try:
        answer = await run_in_threadpool(
            lectChat,
            transcript_text,
            body.question,
            [turn.model_dump() for turn in body.history]
        )

        return {"answer": answer}

    except Exception as e:
        logger.exception("Chat endpoint failed: %s", e)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate response."
        )
    
@app.post("/flowchart")
@limiter.limit("10/minute")
async def flowchart(request: Request, body: ChatRequest):
    if not body.transcript.strip():
        raise HTTPException(status_code=400, detail="Transcript is empty.")

    try:
        result = await run_in_threadpool(generate_flowchart, body.transcript)
        return {"flowchart": result}
    
    except Exception as e:
        logger.exception("Flowchart endpoint failed: %s", e)
        raise HTTPException(status_code=500, detail="Unable to generate flowchart.")
    
    
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "dist")
if os.path.isdir(DIST):
    app.mount("/", StaticFiles(directory=DIST, html=True), name="frontend")