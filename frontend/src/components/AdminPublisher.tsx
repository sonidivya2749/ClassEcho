import React, { useState } from 'react';
import { useLectureContext } from '../context/LectureContext';
import { uploadAdminBroadcast, fetchLectureNotes, deleteLectureApi } from '../services/api';
import { LectureData, LibraryLecture } from '../types';
import { 
  Lock, 
  ShieldCheck, 
  Upload, 
  FileVideo, 
  Radio, 
  Trash2, 
  Clock, 
  Zap, 
  AlertCircle,
  Loader2,
  Cpu
} from 'lucide-react';

export const AdminPublisher: React.FC = () => {
  const { 
    adminAuth, 
    verifyKey, 
    logoutAdmin, 
    libraryLectures, 
    addAdminBroadcast, 
    deleteAdminBroadcast,
    openWorkspace
  } = useLectureContext();

  const [secretKeyInput, setSecretKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');

  // Upload state (Admin Upload accepts video files)
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setKeyError('');
    if (!secretKeyInput.trim()) {
      setKeyError('Please enter your secret key.');
      return;
    }
    const success = await verifyKey(secretKeyInput.trim());
    if (!success) {
      setKeyError('Invalid secret key. Please check your key and try again.');
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile) return;

    setIsUploading(true);
    setKeyError('');
    setStatusMsg('Uploading broadcast video file to server...');

    const formData = new FormData();
    const title = videoFile.name.replace(/\.[^/.]+$/, "") || 'Untitled Broadcast';
    formData.append('file', videoFile);
    formData.append('title', title);

    try {
      // Step 1: Call POST /admin/upload -> { message, lecture_id }
      const res = await uploadAdminBroadcast(formData, adminAuth.secretKey);
      const lectureId = res.lecture_id;

      // Step 2: Call POST /lecture/{lecture_id}/notes to fetch real notes & transcript
      setStatusMsg('Transcribing audio & generating AI notes (this may take a few moments)...');
      const notesRes = await fetchLectureNotes(lectureId);

      const fullLectureData: LectureData = {
        video_id: lectureId,
        lecture_id: lectureId,
        lecture_title: notesRes.lecture_title || title,
        transcript: notesRes.transcript,
        notes: notesRes.notes,
        pdf_download: notesRes.pdf_download,
        isAdminUploaded: true,
        videoUrl: URL.createObjectURL(videoFile),
      };

      const libraryItem: LibraryLecture = {
        id: lectureId,
        title: notesRes.lecture_title || title,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      };

      addAdminBroadcast(libraryItem);
      setIsUploading(false);
      setStatusMsg('');
      setVideoFile(null);
      openWorkspace(fullLectureData);
    } catch (error: any) {
      setIsUploading(false);
      setStatusMsg('');
      if (error?.status === 401 || error?.message?.includes('401') || error?.message?.includes('Unauthorized')) {
        logoutAdmin();
        setKeyError('Invalid secret key. Please check your key and try again.');
      } else {
        setKeyError(error?.message || 'Failed to publish broadcast lecture.');
      }
    }
  };

  if (!adminAuth.isAuthenticated) {
    return (
      <div className="w-full max-w-md mx-auto bg-[#EBECE0] border-4 border-[#131313] p-6 sm:p-8 space-y-6 font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 border-2 border-[#131313] bg-[#131313] text-[#F5350A] mx-auto flex items-center justify-center rounded-2xl">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display-condensed text-2xl text-[#131313]">Admin Console Gate</h2>
          <p className="text-xs text-[#5C5A50] font-medium">Enter your secret key to access the 24h broadcast console.</p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#131313] block">Secret Key</label>
            <input
              type="password"
              required
              placeholder="Enter secret key..."
              value={secretKeyInput}
              onChange={(e) => setSecretKeyInput(e.target.value)}
              className="admin-key-input w-full bg-[#EBECE0] border-2 border-[#131313] px-4 py-3 text-sm text-[#131313] placeholder-[#5C5A50]/60 transition-all font-sans font-medium rounded-2xl"
            />
          </div>

          {keyError && (
            <div className="p-3 bg-[#F5350A]/10 border-2 border-[#F5350A] text-[#F5350A] text-xs flex items-center gap-2 font-sans font-bold rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{keyError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-6 bg-[#131313] text-[#EBECE0] font-sans font-bold text-sm hover:bg-[#F5350A] transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          >
            <ShieldCheck className="w-4 h-4 text-[#F8A114]" />
            <span>Verify &amp; Access Admin Console</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto font-sans">
      
      {/* Session Header */}
      <div className="flex items-center justify-between bg-[#131313] text-[#EBECE0] p-4 border-2 border-[#131313] text-xs rounded-2xl">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[#F8A114]">
          <ShieldCheck className="w-4 h-4 text-[#F5350A]" />
          <span>Admin Session Authenticated • Broadcast Gate Active</span>
        </div>

        <button
          onClick={logoutAdmin}
          className="text-xs text-[#F5350A] hover:underline font-bold transition-colors cursor-pointer uppercase"
        >
          Logout Admin
        </button>
      </div>

      {/* Upload Form */}
      <div className="bg-[#EBECE0] border-4 border-[#131313] p-6 sm:p-8 space-y-6 shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <div className="flex items-center justify-between border-b-2 border-[#131313] pb-4">
          <div>
            <h2 className="font-display-condensed text-2xl text-[#131313]">Publish 24-Hour Broadcast</h2>
            <p className="text-xs text-[#5C5A50] font-medium">Upload a video lecture to broadcast to all users in the 24h Library.</p>
          </div>
          <span className="px-3 py-1 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 rounded-xl">
            <Radio className="w-3.5 h-3.5 text-[#F8A114]" /> 24h Live Broadcast
          </span>
        </div>

        <form onSubmit={handlePublish} className="space-y-6">
          <div className="border-2 border-dashed border-[#131313] hover:bg-[#131313]/5 p-8 bg-[#EBECE0] text-center cursor-pointer rounded-3xl">
            <input
              type="file"
              accept="video/*"
              required
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              className="hidden"
              id="admin-file-input"
            />
            <label htmlFor="admin-file-input" className="cursor-pointer flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-2 border-[#131313] bg-[#131313] text-[#EBECE0] flex items-center justify-center rounded-2xl">
                <FileVideo className="w-6 h-6 text-[#F8A114]" />
              </div>
              <div className="space-y-1">
                <span className="text-sm font-bold text-[#131313] block">
                  {videoFile ? videoFile.name : 'Select Admin Broadcast Video File'}
                </span>
                <span className="text-xs text-[#5C5A50] block font-sans font-medium">Supports MP4, MOV, MKV, AVI (Max 500MB)</span>
              </div>
            </label>
          </div>

          {keyError && (
            <div className="p-3.5 bg-[#F5350A]/10 border-2 border-[#F5350A] text-[#F5350A] text-xs flex items-center gap-2 font-sans font-bold rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{keyError}</span>
            </div>
          )}

          {isUploading && (
            <div className="p-4 border-2 border-[#131313] bg-[#131313] text-[#EBECE0] space-y-2 rounded-2xl">
              <div className="flex items-center gap-2 text-xs font-bold text-[#F8A114] uppercase tracking-wider">
                <Cpu className="w-4 h-4 animate-spin" />
                <span>Processing Broadcast Lecture</span>
              </div>
              <p className="text-xs text-[#EBECE0]/80 font-medium">{statusMsg}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading || !videoFile}
            className="w-full py-4 px-6 bg-[#131313] text-[#EBECE0] font-sans font-bold text-sm hover:bg-[#F5350A] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#EBECE0]" />
                <span>Transcribing &amp; Publishing...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-[#F8A114]" />
                <span>Publish to 24h Library &amp; Open Workspace</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Active Broadcasts Grid */}
      <div className="bg-[#EBECE0] border-4 border-[#131313] p-6 sm:p-8 space-y-4 shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#131313] flex items-center gap-2 font-sans">
          <Radio className="w-4 h-4 text-[#F5350A]" />
          Active 24h Admin Broadcasts ({libraryLectures.length})
        </h3>

        {libraryLectures.length === 0 ? (
          <div className="py-8 text-center text-[#5C5A50] text-xs font-sans font-medium">
            No active admin broadcasts currently running in the library.
          </div>
        ) : (
          <div className="space-y-3">
            {libraryLectures.map((lec) => (
              <div 
                key={lec.id}
                className="p-4 bg-[#EBECE0] border-2 border-[#131313] flex items-center justify-between font-sans text-xs font-bold rounded-2xl"
              >
                <div>
                  <span className="text-[#131313] block">{lec.title || `Broadcast ID: ${lec.id}`}</span>
                  <span className="text-[11px] text-[#F5350A] flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> ID: {lec.id} • Active for 24 Hours
                  </span>
                </div>
                <button
                  onClick={async () => {
                    try {
                      await deleteLectureApi(lec.id, adminAuth.secretKey);
                      deleteAdminBroadcast(lec.id);
                    } catch (err: any) {
                      setKeyError(err?.message || 'Delete failed.');
                    }
                  }}
                  title="Delete broadcast"
                  className="p-2 border-2 border-[#131313] bg-[#F5350A] text-[#EBECE0] hover:bg-[#131313] cursor-pointer transition-colors rounded-xl flex items-center gap-1 text-[11px]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
