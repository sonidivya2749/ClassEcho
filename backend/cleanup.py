import os
import time
from datetime import datetime, timezone
from database import SessionLocal
from models import Lecture

def remove_files(video_path):
    base = os.path.splitext(video_path)[0]
    for path in (video_path, base + ".json", base + ".pdf"):
        if os.path.exists(path):
            os.remove(path)

def deleted_exp_lecture():
    db = SessionLocal()
    try:
        expired_Lectures = db.query(Lecture).filter(Lecture.expires_at < datetime.now(timezone.utc).replace(tzinfo=None)).all()
        for lecture in expired_Lectures:
             remove_files(lecture.video_path)
             db.delete(lecture)

        db.commit()

    finally:
        db.close()

def cleanup_temp_files(max_age_hours: int = 1):
    temp_dir = "temp"
    if not os.path.exists(temp_dir):
        return

    cutoff = time.time() - (max_age_hours * 3600)

    for filename in os.listdir(temp_dir):
        file_path = os.path.join(temp_dir, filename)
        if os.path.isfile(file_path) and os.path.getmtime(file_path) < cutoff:
            os.remove(file_path)