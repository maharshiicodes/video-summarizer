from fastapi import APIRouter,HTTPException,Depends
from video_summarizer.models.schema import IngestionRequest
from video_summarizer.db.database import get_db,SessionLocal
from video_summarizer.db.models import Video,VideoStatus
from video_summarizer.services.ingestion import ingest_video , extract_video_id
from sqlalchemy.orm import Session
from video_summarizer.auth.dependencies import get_current_user
from video_summarizer.db.models import User , UserVideo
from sqlalchemy.exc import IntegrityError
import logging
import uuid

from video_summarizer.services.tasks import run_ingestion

router = APIRouter()

logger = logging.getLogger(__name__)

    
@router.post('/ingest')
def ingest(request: IngestionRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        video_id = extract_video_id(request.url)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    video = db.query(Video).filter(Video.id == video_id).first()
    should_queue = False

    if not video:
        video = Video(id=video_id, status=VideoStatus.processing, title=request.title)
        db.add(video)
        try:
            db.commit()
            should_queue = True
        except IntegrityError:
            db.rollback()
            video = db.query(Video).filter(Video.id == video_id).first()
    elif video.status == VideoStatus.failed:
        video.status = VideoStatus.processing
        db.commit()
        should_queue = True

    link = db.query(UserVideo).filter(
        UserVideo.user_id == current_user.id,
        UserVideo.video_id == video_id
    ).first()

    if link:
        final_title = link.title or request.title
    else:
        final_title = request.title
        db.add(UserVideo(id=str(uuid.uuid4()), user_id=current_user.id, video_id=video_id, title=request.title))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()

        if should_queue:
            try:
                run_ingestion.delay(request.url, video_id, current_user.id)
            except Exception:
                logger.exception("failed to queue ingestion for %s", video_id)
                video.status = VideoStatus.failed
                db.commit()
                raise HTTPException(status_code=503, detail="couldn't start processing this video, try again")

    return {"video_id": video_id, "status": video.status, "title": final_title}

@router.get("/status/{video_id}")
def status(video_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    link = db.query(UserVideo).filter(
        UserVideo.user_id == current_user.id,
        UserVideo.video_id == video_id
    ).first()
    if not link:
        raise HTTPException(status_code=404, detail="video not found")
    video = db.query(Video).filter(Video.id == video_id).first()
    if not video:
        raise HTTPException(status_code=404, detail="video not found")
    return {"video_id": video.id, "status": video.status}

