import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import {wayfinderTheme} from './theme.js';
import {App} from './App.jsx';

createRoot(document.getElementById('raiz')).render(
  <Theme theme={wayfinderTheme} mode="light">
    <App data={window.__INFORME__} />
  </Theme>,
);
