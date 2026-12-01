import React from 'react';
import { createRoot } from 'react-dom/client';
import VideoStudio from './VideoStudio';
import './style.css';

function App() {
  if (window.location.pathname !== '/video-studio' && window.location.pathname !== '/') {
    window.history.replaceState({}, '', '/video-studio');
  }
  return <VideoStudio />;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
