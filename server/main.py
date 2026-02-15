from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI
from app.router import agent
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agent.router)

@app.get("/")
def read_root():
    return {"message": "Hello World"}
