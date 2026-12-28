import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import API_URL from './config.js';
import { startSuite } from './suite/suite.js';
import { wakeServer } from './suite/wake.js';
import './suite/suite.css';
import './voca.css';

startSuite('voca');
wakeServer(axios, `${API_URL}/api/health`);

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);