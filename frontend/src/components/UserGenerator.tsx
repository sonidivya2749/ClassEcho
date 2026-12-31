import React, { useState } from 'react';
import { useLectureContext } from '../context/LectureContext';
import { processUserLecture } from '../services/api';
import { Youtube, FileVideo, Upload, Sparkles, Zap, Loader2, ArrowRight, Cpu, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipRevealText } from './motion/ClipRevealText';
import { TactileButton } from './motion/TactileButton';

export const UserGenerator: React.FC = () => {
  const { openWorkspace } = useLectureContext();
  const [activeTab, setActiveTab] = useState<'youtube' | 'video'>('youtube');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [stepLabel, setStepLabel] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'youtube' && !youtubeUrl.trim()) return;
    if (activeTab === 'video' && !videoFile) return;

    setIsProcessing(true);
    setErrorMsg('');
    setProgressPercent(25);
    setStepLabel('Uploading media & processing transcript...');

    const formData = new FormData();
    if (activeTab === 'youtube') {
      formData.append('youtube_url', youtubeUrl.trim());
    } else if (videoFile) {
      formData.append('file', videoFile);
    }

    try {
      setProgressPercent(65);
      setStepLabel('Generating AI Notes & Transcript...');

      const result = await processUserLecture(formData);
      
      if (activeTab === 'youtube') {
        result.youtubeUrl = youtubeUrl.trim();
      } else if (videoFile) {
        result.videoUrl = URL.createObjectURL(videoFile);
      }

      setProgressPercent(100);
      setIsProcessing(false);
      
      // Automatically open Shared Lecture Workspace
      openWorkspace(result);
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMsg(err?.message || 'Processing failed. Please check the backend connection and try again.');
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto py-4 font-sans">
      <div className="bg-[#EBECE0] border-4 border-[#131313] p-6 sm:p-10 space-y-6 shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-bold uppercase tracking-wider rounded-2xl">
            <Sparkles className="w-3.5 h-3.5 text-[#F8A114]" /> User Upload Pathway
          </div>
          <h1 className="font-display-condensed text-3xl sm:text-4xl text-[#131313]">
            <ClipRevealText text="Generate Transcript & Notes" />
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5A50] max-w-md mx-auto font-medium">
            Upload video file or paste YouTube link to instantly generate AI lecture notes and launch the Shared Workspace.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#EBECE0] border-2 border-[#131313] rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-colors cursor-pointer rounded-xl ${
              activeTab === 'youtube' ? 'text-[#EBECE0] bg-[#131313]' : 'text-[#131313] hover:bg-[#131313]/10'
            }`}
          >
            <Youtube className="w-4 h-4 text-[#F5350A]" />
            <span>YouTube Link</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('video')}
            className={`flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-colors cursor-pointer rounded-xl ${
              activeTab === 'video' ? 'text-[#EBECE0] bg-[#131313]' : 'text-[#131313] hover:bg-[#131313]/10'
            }`}
          >
            <FileVideo className="w-4 h-4 text-[#7D33D4]" />
            <span>Upload Video File</span>
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'youtube' ? (
              <motion.div
                key="youtube-input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <label className="text-xs font-bold uppercase tracking-wider text-[#131313] block">YouTube Video URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full bg-[#EBECE0] border-2 border-[#131313] px-4 py-3 text-sm text-[#131313] placeholder-[#5C5A50]/60 focus:outline-none transition-all font-sans font-medium rounded-2xl"
                />
              </motion.div>
            ) : (
              <motion.div
                key="file-input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="border-2 border-dashed border-[#131313] hover:bg-[#131313]/5 p-8 bg-[#EBECE0] text-center cursor-pointer transition-all rounded-3xl">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="user-file-input"
                  />
                  <label htmlFor="user-file-input" className="cursor-pointer flex flex-col items-center gap-3">
                    <div className="w-12 h-12 border-2 border-[#131313] bg-[#131313] text-[#EBECE0] flex items-center justify-center rounded-2xl">
                      <Upload className="w-6 h-6 text-[#F8A114]" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-[#131313] block">
                        {videoFile ? videoFile.name : 'Select or Drop Lecture Video File'}
                      </span>
                      <span className="text-xs text-[#5C5A50] block font-sans font-medium">Supports MP4, MOV, MKV, AVI (Max 500MB)</span>
                    </div>
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {errorMsg && (
            <div className="p-3.5 bg-[#F5350A]/10 border-2 border-[#F5350A] text-[#F5350A] text-xs flex items-center gap-2 font-sans font-bold rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Processing Log Overlay */}
          {isProcessing && (
            <div className="p-4 border-2 border-[#131313] bg-[#131313] text-[#EBECE0] space-y-3 rounded-2xl">
              <div className="flex items-center justify-between text-xs font-sans">
                <span className="text-[#F8A114] flex items-center gap-1.5 font-bold uppercase tracking-wider">
                  <Cpu className="w-3.5 h-3.5 text-[#F8A114] animate-spin" /> Processing AI Pipeline
                </span>
                <span className="text-[#EBECE0] font-bold">{progressPercent}%</span>
              </div>
              
              <div className="w-full bg-[#EBECE0]/20 h-2 border border-[#EBECE0]/30 overflow-hidden rounded-full">
                <div 
                  style={{ width: `${progressPercent}%` }}
                  className="h-full bg-[#F5350A] transition-all duration-300"
                />
              </div>

              <p className="text-xs text-[#EBECE0]/80 font-sans font-medium">{stepLabel}</p>
            </div>
          )}

          {/* Generate Button */}
          <TactileButton
            type="submit"
            disabled={isProcessing}
            className="w-full py-4 px-6 bg-[#131313] text-[#EBECE0] font-sans font-bold text-sm hover:bg-[#F5350A] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#EBECE0]" />
                <span>Processing Lecture...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-[#F8A114]" />
                <span>Generate Transcript &amp; Open Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </TactileButton>
        </form>

      </div>
    </div>
  );
};
