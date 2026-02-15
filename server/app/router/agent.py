from fastapi import APIRouter, UploadFile, File
from app.services.whisper import get_text
from app.services.py_text import text_to_speech_blob
from app.services.groq import chat_with_groq
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
import io

class TTSRequest(BaseModel):
    text: str

router = APIRouter(prefix="/api/agent")

@router.post("/chat")
async def chat(file: UploadFile = File(...)):
    contents = await file.read()
    text = get_text(contents)
    print(text)
    ai_response = chat_with_groq(text)
    audio_bytes = text_to_speech_blob(ai_response)
    return StreamingResponse(io.BytesIO(audio_bytes), media_type="audio/mpeg")
