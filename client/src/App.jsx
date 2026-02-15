import { useState, useRef } from "react";
import axios from "axios";

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timeoutRef = useRef(null);

  const startRecording = async () => {
    if (isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });

        console.log("Recorded Audio Blob:", audioBlob);
        const formData = new FormData();
        formData.append("file", audioBlob, "voice.webm");
        try {
          const response = await axios.post(
            "http://localhost:8000/api/agent/chat",
            formData,
            {
              headers: { "Content-Type": "multipart/form-data" },
              responseType: "blob"
            }
          );
          const audioBlob = new Blob([response.data], { type: "audio/mpeg" });
          const audioURL = URL.createObjectURL(audioBlob);
          new Audio(audioURL).play();
        } catch (err) {
          console.error("Upload or audio playback error:", err);
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);

      timeoutRef.current = setTimeout(() => {
        if (mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      }, 5000);
    } catch (error) {
      console.error("Mic permission denied or error:", error);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-white">
      <div className="relative">
        {/* Outer Pulse */}
        {isRecording && (
          <span className="absolute inset-0 rounded-full bg-black opacity-40 animate-ping"></span>
        )}

        <button
          onClick={startRecording}
          className={`
    relative flex items-center justify-center
    w-40 h-40 rounded-full
    text-white
    bg-black overflow-hidden
    transition-all duration-300
    ${isRecording
              ? "shadow-[0_0_40px_rgba(0,0,0,0.8)]"
              : "hover:bg-black"}
  `}
        >
          {isRecording ? (
            <div className="wave-container">
              <div className="wave wave1"></div>
              <div className="wave wave2"></div>
              <div className="wave wave3"></div>
            </div>
          ) : (
            <div className="mic-wrapper">
              <svg
                className="mic-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="white"
                viewBox="0 0 24 24"
                width="40"
                height="40"
              >
                <path d="M12 14a3 3 0 003-3V5a3 3 0 10-6 0v6a3 3 0 003 3zm5-3a1 1 0 112 0 7 7 0 01-14 0 1 1 0 112 0 5 5 0 0010 0zM11 19.93V22a1 1 0 102 0v-2.07A8.001 8.001 0 0020 11a1 1 0 10-2 0 6 6 0 11-12 0 1 1 0 10-2 0 8.001 8.001 0 007 8.93z" />
              </svg>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

export default App;