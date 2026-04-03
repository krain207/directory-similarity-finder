import React from 'react';

const Dashboard: React.FC = () => {
  return (
    <div className="glass-card">
      <div className="text-center mb-2">
        <h2>Welcome to Directory Similarity Finder 🚀</h2>
        <p className="status-text" style={{ marginTop: '10px' }}>
          An advanced tool to rigorously compare directories and identify matching or duplicate structures.
        </p>
      </div>

      <div style={{ marginTop: '40px', lineHeight: '1.8' }}>
        <h3 style={{ color: 'var(--accent-blue)', marginBottom: '15px' }}>📌 How to use this tool</h3>
        
        <ol style={{ marginLeft: '20px', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <li>
            <strong>Navigation:</strong> Click the <em>Folder Similarity</em> tab at the top.
          </li>
          <li>
            <strong>Select Base Folder (Origin):</strong> Choose the primary directory you want to analyze.
          </li>
          <li>
            <strong>Select Target Folder:</strong> Choose the directory you suspect might contain similar or duplicate folders.
          </li>
          <li>
            <strong>Configure Recursive Setting:</strong> 
            <ul style={{ marginLeft: '15px', marginTop: '5px', color: 'var(--text-secondary)' }}>
               <li><strong>Checked:</strong> The Base folder is compared against EVERY subfolder inside the Target. Ideal for finding where a specific project was backed up.</li>
               <li><strong>Unchecked:</strong> The Base folder and Target folder are compared directly 1:1.</li>
            </ul>
          </li>
          <li>
            <strong>Start Scan:</strong> Click the Start Scan button. Our optimized backend will securely hash file contents in chunks (preventing memory crashes) and instantly deliver results!
          </li>
        </ol>
      </div>
    </div>
  );
};

export default Dashboard;
