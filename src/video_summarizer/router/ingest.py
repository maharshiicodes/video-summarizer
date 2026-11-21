from fastapi import APIRouter,HTTPException,Depends
from video_summarizer.models.schema import IngestionRequest
from video_summarizer.db.database import get_db,SessionLocal
from video_summarizer.db.models import Video,VideoStatus
from video_summarizer.services.ingestion import ingest_video , extract_video_id
from sqlalchemy.orm import Session
from video_summarizer.auth.dependencies import get_current_user
from video_summarizer.db.models import User , UserVideo
import uuid

from video_summarizer.services.tasks import run_ingestion

router = APIRouter()

    
@router.post('/ingest')
def ingest(request : IngestionRequest, db : Session = Depends(get_db) , current_user : User = Depends(get_current_user)):
    try:
        video_id   = extract_video_id(request.url)
    except Exception as e:
        raise HTTPException(status_code = 400 , detail = str(e))

    existing_video = db.query(Video).filter(Video.id == video_id).first()
    if not existing_video:
        video = Video(id = video_id , status = VideoStatus.processing , title = request.title)
        db.add(video)
        db.commit()
        run_ingestion.delay(request.url,video_id,current_user.id)
    elif existing_video.status == VideoStatus.failed:
        existing_video.status = VideoStatus.processing
        db.commit()
        run_ingestion.delay(request.url,video_id,current_user.id)

    existing_link = db.query(UserVideo).filter(
        UserVideo.user_id == current_user.id,
        UserVideo.video_id == video_id
    ).first()

    if existing_link:
        return {"msg" : "You already have this video"}

    if not existing_link:
        db.add(UserVideo(id = str(uuid.uuid4()) , user_id = current_user.id , video_id = video_id , title = request.title))
        db.commit()
    return {"video_id": video_id, "status": existing_video.status if existing_video else "processing" ,"title" :request. title}

@router.get("/status/{video_id}")
def status(video_id : str , db:Session = Depends(get_db)):
    video = db.query(Video).filter(Video.id == video_id).first()
    if not video:
        raise HTTPException(status_code = 404 , detail = "video not found")
    return {"video_id" : video.id , "status" : video.status}

