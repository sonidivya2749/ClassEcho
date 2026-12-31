from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Header, Request
from security import limiter, require_admin, valid_id
from fastapi.concurrency import run_in_threadpool
from database import SessionLocal
from dotenv import load_dotenv
from models import Lecture
from cleanup import remove_files

import shutil
import os
import uuid
import magic 

load_dotenv()
router = APIRouter()

@router.get("/admin/verify")
@limiter.limit("5/minute")
def verify(request: Request, admin_sec: str = Header(...)):
    require_admin(admin_sec)
    return {"ok": True}

@router.delete("/admin/lecture/{lecture_id}")
@limiter.limit("10/minute")
def delete_lecture(request: Request, lecture_id: str, admin_sec: str = Header(...)):
    require_admin(admin_sec)
    valid_id(lecture_id)
    db = SessionLocal()
    try:
        lecture = db.query(Lecture).filter(Lecture.id == lecture_id).first()
        if lecture:
            remove_files(lecture.video_path)
            db.delete(lecture)
            db.commit()
    finally:
        db.close()
    return {"message": "Lecture deleted"}

@router.post("/admin/upload")
@limiter.limit("5/minute")
async def upload_lecture(
    request: Request,
    title: str = Form(...),
    file: UploadFile = File(...),
    admin_sec: str = Header(...)):
    require_admin(admin_sec)
       


    if not title.strip():
        raise HTTPException(
            status_code=400, detail="Lecture title cannot be empty")

    if file.content_type not in [ "video/mp4", "video/x-matroska","video/webm"]:
        raise HTTPException(status_code=400, detail="Invalid video format")
    
    MAX_SIZE = 1024 * 1024 * 1024
    file.file.seek(0, 2)
    size = file.file.tell()
    file.file.seek(0)

    if size > MAX_SIZE:
        raise HTTPException(status_code=400, detail="Max upload size is 1GB" )
    os.makedirs("lectures", exist_ok=True)


    lecture_id = str(uuid.uuid4())[:8]
    file_path = f"lectures/{lecture_id}.mp4"

    with open(file_path, "wb") as buffer:
        await run_in_threadpool(shutil.copyfileobj, file.file, buffer)

    db = SessionLocal()

    try:
        lecture = Lecture(
          id=lecture_id,
          title=title,
          video_path=file_path )

        db.add(lecture)
        db.commit()
  
    except:
        db.rollback()
        if os.path.exists(file_path):
         os.remove(file_path)
        raise HTTPException(status_code=500, detail="Failed to upload lecture.")
    
    finally:
       db.close()

    return {
        "message": "Lecture uploaded",
        "lecture_id": lecture_id
    }