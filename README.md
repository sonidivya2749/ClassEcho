# ClassEcho

ClassEcho turns a lecture video or YouTube link into a transcript, study notes, flashcards, a flowchart, a downloadable PDF and a chat assistant that answers questions about that lecture.

## Highlights

- **YouTube or file input:** paste a link or upload an MP4, MKV or WebM video.
- **Lecture chat assistant:** ask doubts about the lecture you are viewing.
- **Flowcharts:** processes explained in a lecture become a Mermaid diagram.
- **Four note formats:** flashcard points, summary, detailed notes and important questions.
- **PDF download:** take the notes offline.
- **24-hour lecture library:** an admin publishes a video that everyone can study for 24 hours.

## How it works

```
YouTube link / video file
        |
   audio extraction        (yt-dlp or MoviePy)
        |
   transcription           (faster-whisper on your GPU, output in English)
        |
   note generation         (openai/gpt-oss-20b through Groq)
        |
   PDF + shared workspace  (video, transcript, notes, flowchart, chat)
```

## Features

### YouTube and video assistant
On the upload page, choose **YouTube Link** or **Upload Video File**. When processing finishes, a workspace opens with the video, a searchable transcript, the notes and the chat assistant side by side.

| Input | Limits |
|---|---|
| YouTube link | YouTube addresses only, one video (no playlists), up to 3 hours, no live streams |
| Video file | MP4, MKV or WebM, up to 1 GB |

Speech in other languages is translated into English. Very long lectures may exceed your Groq account limits and fail.

### Chat assistant
- Answers from the lecture transcript first.
- Says so when it adds general knowledge or when a related topic was not covered.
- Declines unrelated questions.
- Uses the last 6 messages as context.

These rules are instructions to an AI model, so it can still make mistakes.

### Flowchart
Open the **Flowchart** tab. If the lecture describes ordered steps, ClassEcho draws them as a top-down Mermaid diagram, and you can view the raw Mermaid code. If there is no clear process, no flowchart is shown.

### Note formats

| Format | What you get |
|---|---|
| Summary | Overview, key takeaways, core topics and key points |
| Flashcards | Flip cards made from the important questions, or from key points if there are none |
| Detailed | Longer explanations with headings and highlighted terms |
| Important questions | 10 requested exam-style questions with answers |

### PDF download
Press **Download PDF** in the workspace. The file has a title page, flashcard points, summary notes, detailed notes and important questions. The transcript and flowchart are not included.

PDFs from your own uploads are temporary (removed after about 1 to 2 hours), so download them soon.

### 24-hour lecture library
1. The admin opens the admin console and enters the secret key.
2. The admin uploads a video. Its file name becomes the title.
3. ClassEcho transcribes it and generates notes.
4. Anyone can open it from the library to watch and study.
5. After 24 hours it disappears from the list. An hourly job then deletes the video, saved notes and PDF.

The admin can also delete a lecture early. Notes are generated once and reused for later visitors.

## Backend modules (`backend/`)

| Module | What it does | How it works |
|---|---|---|
| `main.py` | The FastAPI app and public routes | Sets up CORS, rate limits and the hourly cleanup, runs the processing steps, and serves the built frontend |
| `admin_routes.py` | Admin actions | Verifies the key, saves uploaded lectures and deletes them |
| `security.py` | Shared safety checks | Compares the admin key in constant time, validates YouTube hosts and lecture IDs, holds the rate limiter |
| `audio_extractor.py` | Gets audio from the input | Uses yt-dlp for YouTube; for files, checks the real file type and extracts 16 kHz audio with MoviePy |
| `transcriber.py` | Speech to text | Runs the Whisper `base` model on CUDA, one transcription at a time |
| `summarizer.py` | AI features | `summarize` makes the notes, `lectChat` answers questions, `generate_flowchart` builds Mermaid code |
| `pdf_generator.py` | PDF export | Converts the Markdown notes into a PDF with `markdown_pdf` |
| `models.py` | Database table | A lecture has an ID, title, video path, creation time and expiry time |
| `database.py` | SQLite connection | Creates `lectures.db` in WAL mode and provides sessions |
| `cleanup.py` | Removes old files | Deletes expired lectures and temporary files older than 1 hour |

## API

| Method and path | Purpose | Limit per minute |
|---|---|---|
| `POST /upload` | Process a video file or YouTube link | 5 |
| `GET /lectures` | List active lectures | none |
| `GET /lecture/{id}` | Stream a lecture video | none |
| `POST /lecture/{id}/notes` | Get or generate lecture notes | 10 |
| `GET /download/{id}` | Download a PDF | none |
| `POST /chat` | Ask the assistant | 20 |
| `POST /flowchart` | Generate a flowchart | 10 |
| `GET /admin/verify` | Check the admin key | 5 |
| `POST /admin/upload` | Publish a lecture | 5 |
| `DELETE /admin/lecture/{id}` | Delete a lecture | 10 |

Admin routes need the `admin-sec` header. Interactive API docs are at `http://localhost:8000/docs`.

## Frontend (`frontend/`)

Built with React 19, TypeScript, Vite, Tailwind CSS, Framer Motion and Mermaid.

| Part | Role |
|---|---|
| `App.tsx` | Page layout and switching between views |
| `context/LectureContext.tsx` | Shared state: current page, library, open lecture, admin session |
| `services/api.ts` | All calls to the backend |
| `types/index.ts` | Shared TypeScript types |
| `LandingView` | Home page |
| `UserGenerator` | YouTube link and file upload |
| `SharedWorkspace` | Video, transcript, notes and chat together |
| `TranscriptView` | Transcript with search highlighting |
| `NotesDisplay` | Summary, flashcard, detailed and flowchart tabs, plus PDF download |
| `FlowchartView` | Requests and draws the diagram |
| `AIChatView` | Chat with suggested questions and reset |
| `LibraryView` | Active 24-hour lectures |
| `AdminPublisher` | Admin login, publishing and deletion |
| `Navbar` | Navigation |
| `components/motion/` | Visual effects such as bubbles, cursor trail and the scratch-card intro |

## Setup

### Requirements
- Python 3.10 (matches the pinned packages)
- Node.js 20 or newer
- FFmpeg available on your PATH
- NVIDIA GPU with working CUDA libraries
- A Groq API key

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt --extra-index-url https://download.pytorch.org/whl/cu121
```

`requirements.txt` was written for Windows. On Linux, replace `python-magic-bin` with `python-magic` and install `libmagic`.

Create `backend/.env`:

```
GROQ_API_KEY=your_groq_key_here
ADMIN_SEC=a_long_random_text_here
```

### 2. Run for development

```bash
# terminal 1, inside backend/
uvicorn main:app --reload

# terminal 2, inside frontend/
npm install
npm run dev
```

Open `http://localhost:3000`.

### Or run as one server

```bash
cd frontend
npm install
npm run build
cd ../backend
uvicorn main:app
```

Open `http://localhost:8000`.

For separate domains, set `VITE_API_URL` when building the frontend and `ALLOWED_ORIGINS` for the backend.

## Security notes

This project is intended for local use and learning. Before hosting it publicly:

- Add user authentication, since upload, chat and flowchart routes are open.
- Use HTTPS, especially because the admin key is sent in a header and kept in browser storage.
- Set an upload size limit in a reverse proxy.
- Never commit `.env`, `lectures.db*`, `lectures/` or `temp/`.