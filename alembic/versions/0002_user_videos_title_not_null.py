"""user_videos.title NOT NULL (match models.py)

The live database had this column nullable, and 5 early rows (Sept 2026, before
titles were stored) were NULL. They are filled with a placeholder first so the
constraint can be applied without deleting anything.

Revision ID: 0002_user_videos_title_not_null
Revises: 0001_baseline
Create Date: 2026-11-28
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0002_user_videos_title_not_null"
down_revision: Union[str, Sequence[str], None] = "0001_baseline"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

PLACEHOLDER = "untitled video"


def upgrade() -> None:
    op.execute(
        sa.text("UPDATE user_videos SET title = :t WHERE title IS NULL").bindparams(t=PLACEHOLDER)
    )
    op.alter_column("user_videos", "title", existing_type=sa.String(), nullable=False)


def downgrade() -> None:
    op.alter_column("user_videos", "title", existing_type=sa.String(), nullable=True)
