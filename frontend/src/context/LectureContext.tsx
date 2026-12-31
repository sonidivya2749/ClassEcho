import React, { createContext, useContext, useState, useEffect } from 'react';
import { LectureData, LibraryLecture, PageView, AdminAuth } from '../types';
import { fetchLectures, verifyAdminKey } from '../services/api';

interface LectureContextType {
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  adminAuth: AdminAuth;
  verifyKey: (key: string) => Promise<boolean>;
  logoutAdmin: () => void;
  libraryLectures: LibraryLecture[];
  addAdminBroadcast: (lecture: LibraryLecture) => void;
  deleteAdminBroadcast: (id: string) => void;
  activeWorkspaceLecture: LectureData | null;
  openWorkspace: (lecture: LectureData) => void;
}

const LectureContext = createContext<LectureContextType | undefined>(undefined);

export const LectureProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageView>('landing');
  const [activeWorkspaceLecture, setActiveWorkspaceLecture] = useState<LectureData | null>(null);

  // Admin 24h Broadcast Library (populated from GET /lectures and addAdminBroadcast)
  const [libraryLectures, setLibraryLectures] = useState<LibraryLecture[]>([]);

  const [adminAuth, setAdminAuth] = useState<AdminAuth>(() => {
    const savedKey = localStorage.getItem('classecho_admin_key');
    return {
      isAuthenticated: Boolean(savedKey && savedKey.length >= 3),
      secretKey: savedKey || ''
    };
  });

  // Fetch lectures from GET /lectures on mount
  useEffect(() => {
    let isMounted = true;
    fetchLectures()
      .then((backendLectures) => {
        if (isMounted && Array.isArray(backendLectures)) {
          setLibraryLectures((prev) => {
            const existingIds = new Set(prev.map((l) => l.id));
            const newItems = backendLectures.filter((item) => item && item.id && !existingIds.has(item.id));
            return [...newItems, ...prev];
          });
        }
      })
      .catch((err) => {
        console.warn('GET /lectures failed:', err.message || err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const verifyKey = async (key: string): Promise<boolean> => {
    const cleanKey = key.trim();
    try {
      await verifyAdminKey(cleanKey);
    } catch {
      return false;
    }
    setAdminAuth({ isAuthenticated: true, secretKey: cleanKey });
    localStorage.setItem('classecho_admin_key', cleanKey);
    return true;
  };

  const logoutAdmin = () => {
    setAdminAuth({ isAuthenticated: false, secretKey: '' });
    localStorage.removeItem('classecho_admin_key');
  };

  const addAdminBroadcast = (lecture: LibraryLecture) => {
    setLibraryLectures((prev) => [lecture, ...prev.filter((l) => l.id !== lecture.id)]);
  };

  const deleteAdminBroadcast = (id: string) => {
    setLibraryLectures((prev) => prev.filter((l) => l.id !== id));
    if (activeWorkspaceLecture?.video_id === id || activeWorkspaceLecture?.lecture_id === id) {
      setActiveWorkspaceLecture(null);
    }
  };

  const openWorkspace = (lecture: LectureData) => {
    setActiveWorkspaceLecture(lecture);
    setCurrentPage('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LectureContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        adminAuth,
        verifyKey,
        logoutAdmin,
        libraryLectures,
        addAdminBroadcast,
        deleteAdminBroadcast,
        activeWorkspaceLecture,
        openWorkspace,
      }}
    >
      {children}
    </LectureContext.Provider>
  );
};

export const useLectureContext = () => {
  const context = useContext(LectureContext);
  if (!context) {
    throw new Error('useLectureContext must be used within LectureProvider');
  }
  return context;
};
