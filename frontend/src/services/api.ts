
import { LectureData, LibraryLecture, LectureNotes } from '../types';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://localhost:8000' : '');

const lectureNotesCache = new Map<
  string,
  {
    msg: string;
    notes: LectureNotes;
    transcript: string;
    lecture_id: string;
    lecture_title: string;
    pdf_download: string;
  }
>();

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorDetail =
      response.statusText ||
      `Request failed with status ${response.status}`;

    try {
      const errorData = await response.json();

      if (errorData?.detail) {
        errorDetail =
          typeof errorData.detail === 'string'
            ? errorData.detail
            : JSON.stringify(errorData.detail);
      }
    } catch {
      // Keep the original HTTP error message.
    }

    const error = new Error(errorDetail);
    (error as any).status = response.status;
    throw error;
  }

  return response.json();
}

/**
 * Process user video file or YouTube link.
 * Backend: POST /upload
 */
export async function processUserLecture(
  formData: FormData
): Promise<LectureData> {
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await handleResponse<LectureData>(response);

  const id = data.lecture_id || data.video_id;

  if (id) {
    lectureNotesCache.set(id, {
      msg: 'Success',
      notes: data.notes,
      transcript: data.transcript,
      lecture_id: id,
      lecture_title: data.lecture_title || 'User Uploaded Lecture',
      pdf_download: data.pdf_download,
    });
  }

  return data;
}

/**
 * Admin broadcast lecture upload.
 * Backend: POST /admin/upload
 */
export async function uploadAdminBroadcast(
  formData: FormData,
  secretKey?: string
): Promise<{ message: string; lecture_id: string }> {
  if (!formData.has('title')) {
    const file = formData.get('file') as File | null;

    let title = 'Untitled Lecture';

    if (file?.name) {
      title = file.name.replace(/\.[^/.]+$/, '') || title;
    }

    formData.append('title', title);
  }

  const adminKey =
    secretKey || localStorage.getItem('classecho_admin_key') || '';

  const headers: Record<string, string> = {};

  if (adminKey) {
    headers['admin-sec'] = adminKey;
  }

  const response = await fetch(`${API_BASE_URL}/admin/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  return handleResponse<{ message: string; lecture_id: string }>(
    response
  );
}

/**
 * Fetch broadcast lectures.
 * Backend: GET /lectures
 */
export async function fetchLectures(): Promise<LibraryLecture[]> {
  const response = await fetch(`${API_BASE_URL}/lectures`);

  return handleResponse<LibraryLecture[]>(response);
}

/**
 * Fetch notes for a specific lecture.
 * Backend: POST /lecture/{lecture_id}/notes
 */
export async function fetchLectureNotes(
  lectureId: string
): Promise<{
  msg: string;
  notes: LectureNotes;
  transcript: string;
  lecture_id: string;
  lecture_title: string;
  pdf_download: string;
}> {
  if (lectureNotesCache.has(lectureId)) {
    return lectureNotesCache.get(lectureId)!;
  }

  const response = await fetch(
    `${API_BASE_URL}/lecture/${lectureId}/notes`,
    {
      method: 'POST',
    }
  );

  const data = await handleResponse<{
    msg: string;
    notes: LectureNotes;
    transcript: string;
    lecture_id: string;
    lecture_title: string;
    pdf_download: string;
  }>(response);

  lectureNotesCache.set(lectureId, data);

  return data;
}

/**
 * AI chat assistant.
 * Backend: POST /chat
 */
export async function sendAIChatMessage(
  transcript: string,
  question: string,
  history: any[] = []
): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      transcript,
      question,
      history: history.slice(-6),
    }),
  });

  const data = await handleResponse<{ answer: string }>(response);

  return data.answer;
}

/**
 * Generate a Mermaid flowchart.
 * Backend: POST /flowchart
 *
 * Request:
 * {
 *   transcript: string,
 *   question: '',
 *   history: []
 * }
 *
 * Response:
 * {
 *   flowchart: string | null
 * }
 */
export async function generateFlowchartApi(
  transcript: string
): Promise<string | null> {
  const cleanTranscript = transcript?.trim();

  if (!cleanTranscript) {
    throw new Error(
      'Lecture transcript is missing. Cannot generate flowchart.'
    );
  }

  const response = await fetch(`${API_BASE_URL}/flowchart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      transcript: cleanTranscript,
      question: '',
      history: [],
    }),
  });

  const data = await handleResponse<{
    flowchart: string | null;
  }>(response);

  if (typeof data.flowchart !== 'string' || !data.flowchart.trim()) {
    return null;
  }

  return data.flowchart.trim();
}

/**
 * Verify admin key.
 * Backend: GET /admin/verify
 */
export async function verifyAdminKey(key: string): Promise<void> {
  await handleResponse(
    await fetch(`${API_BASE_URL}/admin/verify`, {
      headers: {
        'admin-sec': key,
      },
    })
  );
}

/**
 * Delete lecture.
 * Backend: DELETE /admin/lecture/{id}
 */
export async function deleteLectureApi(
  id: string,
  key: string
): Promise<void> {
  await handleResponse(
    await fetch(`${API_BASE_URL}/admin/lecture/${id}`, {
      method: 'DELETE',
      headers: {
        'admin-sec': key,
      },
    })
  );

  lectureNotesCache.delete(id);
}
