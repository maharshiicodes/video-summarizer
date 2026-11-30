from celery import Celery
import os

REDIS_URL = os.getenv("REDIS_URL","redis://localhost:6379/0")
celery_app = Celery("video_summarizer", broker = REDIS_URL, backend = REDIS_URL)
celery_app.autodiscover_tasks(["video_summarizer.services"])