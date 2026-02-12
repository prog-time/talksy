import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './App.js';

import './styles/widget.css';

const container = document.getElementById('comments-widget');

if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(React.createElement(App));
}
