from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models.database import engine, Base, ensure_db_schema
from routers import transcript, tasks, export

# Create all DB tables on startup
Base.metadata.create_all(bind=engine)
ensure_db_schema()

app = FastAPI(
    title="AI Meeting Minutes & Action Item Extractor",
    description="Upload or paste meeting transcripts to auto-extract summaries, action items, deadlines, and events.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_origin_regex=r"http://.*:3000",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transcript.router, prefix="", tags=["Transcript Analysis"])
app.include_router(tasks.router,      prefix="", tags=["Tasks"])
app.include_router(export.router,     prefix="", tags=["Export"])


@app.get("/", tags=["Health"])
def root():
    return {
        "app": "AI Meeting Minutes Extractor",
        "status": "running",
        "version": "1.0.0",
    }
