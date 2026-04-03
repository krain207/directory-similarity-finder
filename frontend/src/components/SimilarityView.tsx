import React from 'react';
import { useScanner } from '../hooks/useScanner';

const SimilarityView: React.FC = () => {
  const {
    originFolder, setOriginFolder,
    targetFolder, setTargetFolder,
    recursiveTarget, setRecursiveTarget,
    isScanning, progressData, results, error,
    showOnlyMatches, setShowOnlyMatches,
    displayedFolders,
    handleBrowseOrigin, handleBrowseTarget,
    handleReset, initScan
  } = useScanner();

  return (
    <>
      <div className="glass-card mb-2">
        <div className="text-center mb-2">
          <h2>Folder Similarity Settings</h2>
        </div>

        <div style={{ margin: '20px 0', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label className="status-text" style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Base Folder (Origin)</label>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <input 
                type="text" 
                readOnly 
                value={originFolder} 
                onChange={(e) => setOriginFolder(e.target.value)}
                placeholder="Select base folder..."
                style={{
                  flex: 1, padding: '12px 20px', borderRadius: '10px', 
                  border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)',
                  color: 'var(--text-primary)', outline: 'none'
                }}
              />
              <button className="tab-btn" onClick={handleBrowseOrigin} disabled={isScanning}>Browse</button>
            </div>
          </div>

          <div>
            <label className="status-text" style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Compare Against (Target)</label>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <input 
                type="text" 
                readOnly 
                value={targetFolder} 
                onChange={(e) => setTargetFolder(e.target.value)}
                placeholder="Select target folder..."
                style={{
                  flex: 1, padding: '12px 20px', borderRadius: '10px', 
                  border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)',
                  color: 'var(--text-primary)', outline: 'none'
                }}
              />
              <button className="tab-btn" onClick={handleBrowseTarget} disabled={isScanning}>Browse</button>
            </div>
          </div>

          <div style={{ marginTop: '5px', padding: '15px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
             <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
               <input 
                 type="checkbox" 
                 checked={recursiveTarget} 
                 onChange={(e) => setRecursiveTarget(e.target.checked)} 
                 disabled={isScanning}
                 style={{ width: '18px', height: '18px', accentColor: 'var(--accent-purple)' }}
               />
               Scan Target Sub-folders Recursively
             </label>
          </div>

          <div className="flex-center" style={{ marginTop: '10px', gap: '15px' }}>
            <button 
              className="tab-btn" 
              onClick={handleReset}
              disabled={isScanning}
              title="Reset query"
              style={{ padding: '0', borderRadius: '50%', width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}
            >
              🔄
            </button>
            <button 
              className="cta-button" 
              onClick={initScan}
              disabled={!originFolder || !targetFolder || isScanning}
            >
              {isScanning ? 'Scanning...' : '🚀 Start Scan'}
            </button>
          </div>
        </div>

        {isScanning && progressData && (
          <div className="progress-container">
            <p className="status-text">{progressData.status} ({progressData.progress}%)</p>
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progressData.progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {error && !isScanning && (
        <div className="glass-card mt-2">
           <h3 style={{ color: '#ef4444' }}>Notice</h3>
           <p className="status-text">{error}</p>
        </div>
      )}

      {results && !isScanning && (
        <div className="glass-card" style={{ marginTop: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
            <div>
              <h2>Scan Results</h2>
              <p className="status-text" style={{ marginTop: '5px' }}>
                Found {displayedFolders.length} folders out of {results.similar_folders.length} total targets.
              </p>
            </div>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: 'rgba(59, 130, 246, 0.15)', padding: '10px 15px', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
               <input 
                 type="checkbox" 
                 checked={showOnlyMatches} 
                 onChange={(e) => setShowOnlyMatches(e.target.checked)} 
                 style={{ width: '16px', height: '16px', accentColor: 'var(--accent-blue)' }}
               />
               <span style={{ fontSize: '0.9rem', color: '#fff' }}>Show Matched Only (≥50%)</span>
            </label>
          </div>
          
          {displayedFolders.length === 0 ? (
            <div className="text-center" style={{ padding: '30px 0' }}>
               <h3 style={{ color: 'var(--text-secondary)' }}>No target folders matched the criteria.</h3>
            </div>
          ) : (
            <div className="results-grid">
              {displayedFolders.map((folder, idx) => (
                <div key={idx} className="sim-card">
                  <div className="sim-badge" style={{ color: folder.similarity_percent >= 50 ? '#60a5fa' : '#9ca3af', border: folder.similarity_percent >= 50 ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid #4b5563' }}>
                    {folder.similarity_percent}% Match
                  </div>
                  <h3 style={{ paddingRight: '90px', color: folder.similarity_percent >= 50 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {folder.similarity_percent >= 90 ? '🔥 High Match' : folder.similarity_percent >= 50 ? '✔️ Partial Match' : '❌ Low/No Match'}
                  </h3>
                  
                  <p className="status-text mb-2" style={{ fontSize: '0.85rem' }}>
                    Contains {folder.common_files_count} common files.
                  </p>

                  <div className="path-box">
                    <span className="path-label">Base Folder ({folder.a_files_count} files)</span>
                    {folder.folder_a}
                  </div>
                  
                  <div className="path-box">
                    <span className="path-label">Target Folder ({folder.b_files_count} files)</span>
                    {folder.folder_b}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default SimilarityView;
