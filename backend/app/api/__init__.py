from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class AiRequest(BaseModel):
    title: str
    description: str

class AiResponse(BaseModel):
    success: bool
    result: str
    error: str | None = None
