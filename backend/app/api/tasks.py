from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

@router.get("/health")
async def health():
    return {"status": "ok"}
