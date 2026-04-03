import { useState } from 'react';
import './index.css';
import Dashboard from './components/Dashboard';
import SimilarityView from './components/SimilarityView';

function App() {
  const [activeTab, setActiveTab] = useState<'scan' | 'similarity'>('scan');

  return (
    <div className="app-container">
      <header>
        <h1>Directory Similarity Finder</h1>
        <div className="tabs">
          <button 
            className={`tab-btn ${activeTab === 'scan' ? 'active' : ''}`} 
            onClick={() => setActiveTab('scan')}
          >
            Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'similarity' ? 'active' : ''}`} 
            onClick={() => setActiveTab('similarity')}
          >
            Folder Similarity
          </button>
        </div>
      </header>
      
      <main>
        {activeTab === 'scan' ? (
          <Dashboard />
        ) : (
          <SimilarityView />
        )}
      </main>
    </div>
  );
}

export default App;
