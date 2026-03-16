from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import tasks, ai
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Task Manager API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai.router, prefix="/ai", tags=["AI"])
app.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "AI Task Manager API is running"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
