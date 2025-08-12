import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import { setupMockElectronAPI } from './utils/mockElectronAPI';

// Set up mock API for browser testing
setupMockElectronAPI();

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);
