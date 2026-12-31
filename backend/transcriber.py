from faster_whisper import WhisperModel
import threading

model = WhisperModel("base", device="cuda")

_transcribe_lock = threading.Lock()

def transcribe(audio_path):
   with _transcribe_lock:
      segments, info = model.transcribe(audio_path, task="translate")
      transcribe = ""

      for segment in segments:
        transcribe += segment.text
      
   return transcribe