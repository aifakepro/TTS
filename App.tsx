/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ControlTray from './components/console/control-tray/ControlTray';
import ErrorScreen from './components/demo/ErrorSreen';
import KeynoteCompanion from './components/demo/keynote-companion/KeynoteCompanion';
import Header from './components/Header';

function App() {
  return (
    <div className="App">
      <ErrorScreen />
      <Header />

      <div className="streaming-console">
        <main>
          <div className="main-app-area">
            <KeynoteCompanion />
          </div>

          <ControlTray agentId="YOUR_AGENT_ID" serverUrl="wss://your-pipecat-server-url" />
        </main>
      </div>
    </div>
  );
}

export default App;

