from fastapi import APIRouter, HTTPException
from app.api import AiRequest, AiResponse
from app.services.claude_service import ClaudeService
import os

router = APIRouter()
claude_service = ClaudeService()

@router.post("/suggest-subtasks", response_model=AiResponse)
async def suggest_subtasks(request: AiRequest):
    """Suggest subtasks for a given task using Claude."""
    if not os.getenv("GOOGLE_API_KEY"):
        return AiResponse(
            success=False,
            result="",
            error="GOOGLE_API_KEY not configured"
        )
    
    try:
        result = await claude_service.suggest_subtasks(request.title, request.description)
        return AiResponse(success=True, result=result)
    except Exception as e:
        return AiResponse(success=False, result="", error=str(e))

@router.post("/rewrite-task", response_model=AiResponse)
async def rewrite_task(request: AiRequest):
    """Rewrite a task more clearly using Claude."""
    if not os.getenv("GOOGLE_API_KEY"):
        return AiResponse(
            success=False,
            result="",
            error="GOOGLE_API_KEY not configured"
        )
    
    try:
        result = await claude_service.rewrite_task(request.title, request.description)
        return AiResponse(success=True, result=result)
    except Exception as e:
        return AiResponse(success=False, result="", error=str(e))

@router.post("/estimate-time", response_model=AiResponse)
async def estimate_time(request: AiRequest):
    """Estimate time to complete a task using Claude."""
    if not os.getenv("GOOGLE_API_KEY"):
        return AiResponse(
            success=False,
            result="",
            error="GOOGLE_API_KEY not configured"
        )
    
    try:
        result = await claude_service.estimate_time(request.title, request.description)
        return AiResponse(success=True, result=result)
    except Exception as e:
        return AiResponse(success=False, result="", error=str(e))
