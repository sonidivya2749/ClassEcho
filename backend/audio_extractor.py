import os
import magic
from security import is_youtube_url
from moviepy.video.io.VideoFileClip import VideoFileClip
from yt_dlp import YoutubeDL
from yt_dlp.utils import match_filter_func


def download_ytaudio(url: str, output_path: str) -> str:
    base_path = os.path.splitext(output_path)[0]

    ydl_opts = {
        'format': 'bestaudio/best',
        'outtmpl': base_path,
        'postprocessors': [
            {
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'wav'
            }
        ],
        'postprocessor_args': ['-ar', '16000', '-ac', '1'],
        'noplaylist': True,
        'playlist_items': '1',
        'allowed_extractors': ['youtube.*'],
        'match_filter': match_filter_func('duration <= 10800 & !is_live'),
        'max_filesize': 1024 * 1024 * 1024,
        'quiet': True,
        'no_warnings': True,
    }

    with YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])

    if os.path.exists(output_path):
        return output_path

    fallback = base_path + ".wav"

    if os.path.exists(fallback):
        if fallback != output_path:
            os.rename(fallback, output_path)
        return output_path

    raise FileNotFoundError(
        "yt-dlp processing completed, but output file not found."
    )


def extracting_audio(video_path: str, output_path: str) -> str:

    file_mime = magic.from_file(video_path, mime=True)
    valid_mimes = ["video/mp4", "video/x-matroska", "video/webm"]

    if file_mime not in valid_mimes:
        raise ValueError(f"INVALID FILE TYPE: {file_mime}")

    video = None

    try:
        video = VideoFileClip(video_path)

        if video.audio is None:
            raise ValueError("This video has no audio track.")

        video.audio.write_audiofile(
            output_path,
            fps=16000,
            nbytes=2,
            codec='pcm_s16le',
            logger=None
        )

        return output_path

    finally:
        if video is not None:
            video.close()


def extract_audio(target: str, output_path: str) -> str:

    try:
        if target.startswith(("http://", "https://")):
             if not is_youtube_url(target):
               raise ValueError("Only YouTube links are supported.")
              
             return download_ytaudio(target, output_path)

        if not os.path.exists(target):
            raise FileNotFoundError(f"Input file not found at: {target}")

        return extracting_audio(target, output_path)

    except Exception as e:
        if os.path.exists(output_path):
            try:
                os.remove(output_path)
            except OSError:
                pass
        raise 