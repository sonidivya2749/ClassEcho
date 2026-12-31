export type PageView = 'landing' | 'admin' | 'user' | 'library' | 'workspace';

export interface LectureNotes {
  flashcard: string;
  normal: string;
  detailed: string;
  important_questions?: { question: string; answer: string }[];
}

export interface LectureData {
  video_id?: string;
  lecture_id?: string;
  lecture_title?: string;
  transcript: string;
  notes: LectureNotes;
  pdf_download: string;
  flowchart?: string;
  youtubeUrl?: string;
  videoUrl?: string;
  isAdminUploaded?: boolean;
  createdAtTimestamp?: number;
  expiresAtTimestamp?: number;
}

export interface LibraryLecture {
  id: string;
  title: string;
  created_at: string;
  expires_at: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestedFollowups?: string[];
}

export interface AdminAuth {
  isAuthenticated: boolean;
  secretKey: string;
}
