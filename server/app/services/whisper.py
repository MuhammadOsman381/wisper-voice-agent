import whisper
import subprocess
import os

model = whisper.load_model("small")

def get_text(contents):
    input_path = "uploaded_voice.webm"
    wav_path = "uploaded_voice.wav"
    with open(input_path, "wb") as f:
        f.write(contents)
    subprocess.run(["ffmpeg", "-y", "-i", input_path, "-ar", "16000", "-ac", "1", wav_path], check=True)
    result = model.transcribe(wav_path)
    os.remove(input_path)
    os.remove(wav_path)
    return result["text"]