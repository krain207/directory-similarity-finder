import { ProgressData, ScanResult } from '../types';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const browseFolder = async (): Promise<string> => {
  const res = await fetch(`${API_BASE_URL}/browse`);
  if (!res.ok) throw new Error('Failed to browse folder');
  const data = await res.json();
  return data.path;
};

export const startScan = async (originFolder: string, targetFolder: string, recursiveTarget: boolean): Promise<void> => {
  const res = await fetch(`${API_BASE_URL}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      origin_folder: originFolder,
      target_folder: targetFolder,
      recursive_target: recursiveTarget
    }),
  });
  if (!res.ok) throw new Error('Failed to start scan');
};

export const fetchResults = async (): Promise<ScanResult> => {
  const res = await fetch(`${API_BASE_URL}/results`);
  if (!res.ok) throw new Error('Failed to fetch results');
  return res.json();
};

export const subscribeToProgress = (
  onProgress: (data: ProgressData) => void,
  onComplete: () => void,
  onError: (err: any) => void
): (() => void) => {
  const eventSource = new EventSource(`${API_BASE_URL}/progress`);
  
  eventSource.onmessage = (event) => {
    const data: ProgressData = JSON.parse(event.data);
    onProgress(data);
    
    // Auto-close when backend says it's done or error
    if (data.status === 'done' || data.status.startsWith('error:')) {
      eventSource.close();
      onComplete();
    }
  };

  eventSource.onerror = (err) => {
    eventSource.close();
    onError(err);
  };

  // Return a cleanup function
  return () => {
    eventSource.close();
  };
};
