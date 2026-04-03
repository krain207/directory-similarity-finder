import { useState, useEffect } from 'react';
import { browseFolder, startScan, subscribeToProgress, fetchResults } from '../services/api';
import { ProgressData, ScanResult } from '../types';

export const useScanner = () => {
  const [originFolder, setOriginFolder] = useState<string>('');
  const [targetFolder, setTargetFolder] = useState<string>('');
  const [recursiveTarget, setRecursiveTarget] = useState<boolean>(true);
  
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  
  const [results, setResults] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string>('');
  const [showOnlyMatches, setShowOnlyMatches] = useState<boolean>(false);

  const loadResults = async () => {
    try {
      const data = await fetchResults();
      setResults(data);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to fetch scan results');
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  const handleBrowseOrigin = async () => {
    try {
      const path = await browseFolder();
      if (path) setOriginFolder(path);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBrowseTarget = async () => {
    try {
      const path = await browseFolder();
      if (path) setTargetFolder(path);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReset = () => {
    setOriginFolder('');
    setTargetFolder('');
    setRecursiveTarget(true);
    setResults(null);
    setError('');
    setProgressData(null);
    setShowOnlyMatches(false);
  };

  const initScan = async () => {
    if (!originFolder || !targetFolder) return;
    try {
      setIsScanning(true);
      setProgressData({ progress: 0, status: 'Starting scan...' });
      setResults(null);
      setError('');
      
      await startScan(originFolder, targetFolder, recursiveTarget);
      
      subscribeToProgress(
        (data) => {
          setProgressData(data);
        },
        () => {
          setIsScanning(false);
          setProgressData((prev) => prev ? { ...prev, progress: 100, status: 'Scan Complete!' } : null);
          loadResults();
        },
        (err) => {
          console.error('Scan streaming error', err);
          setIsScanning(false);
          setProgressData({ progress: 0, status: 'Error during scan' });
          setError('Error occurred during scanning process.');
        }
      );
    } catch (err: any) {
      console.error(err);
      alert('Failed to start scan');
      setIsScanning(false);
      setError(err.message || 'Unknown error occurred.');
    }
  };

  const displayedFolders = results 
    ? results.similar_folders.filter(folder => showOnlyMatches ? folder.similarity_percent >= 50 : true) 
    : [];

  return {
    // State
    originFolder, setOriginFolder,
    targetFolder, setTargetFolder,
    recursiveTarget, setRecursiveTarget,
    isScanning, progressData, results, error,
    showOnlyMatches, setShowOnlyMatches,
    displayedFolders,
    // Actions
    handleBrowseOrigin, handleBrowseTarget,
    handleReset, initScan
  };
};
