import { memo, useEffect, useRef, useState } from 'react';
import cn from 'classnames';
import { AudioRecorder } from '../../../lib/audio-recorder';
import { PipecatClient, Transport } from 'pipecat-ai';
import lipsync from '../../../lib/lipsync'; // твой существующий lipsync модуль

export type ControlTrayProps = {
  agentId: string;
  serverUrl: string;
};

function ControlTrayPipecat({ agentId, serverUrl }: ControlTrayProps) {
  const [audioRecorder] = useState(() => new AudioRecorder());
  const [muted, setMuted] = useState(false);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<PipecatClient | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);

  // Инициализация Pipecat
  useEffect(() => {
    const transport = new Transport.WebRTCTransport({ serverUrl });
    const client = new PipecatClient({ transport, agentId });

    client.on('connected', () => setConnected(true));
    client.on('disconnected', () => setConnected(false));

    // Получаем TTS поток и обновляем lipsync
    client.on('audio', (audioBlob: Blob) => {
      const audioUrl = URL.createObjectURL(audioBlob);
      if (audioPlayerRef.current) {
        audioPlayerRef.current.src = audioUrl;
        audioPlayerRef.current.play().catch(console.error);
      }

      // обновляем lipsync
      lipsync.update(audioBlob);
    });

    clientRef.current = client;
  }, [agentId, serverUrl]);

  // Обработка микрофона
  useEffect(() => {
    const client = clientRef.current;
    if (!client) return;

    const onData = (base64: string) => {
      client.sendAudioChunk(base64, { format: 'pcm16', sampleRate: 16000 });
    };

    if (connected && !muted && audioRecorder) {
      audioRecorder.on('data', onData).start();
    } else {
      audioRecorder.stop();
    }

    return () => {
      audioRecorder.off('data', onData);
    };
  }, [connected, muted, audioRecorder]);

  // Кнопка подключения/отключения
  const toggleConnection = () => {
    const client = clientRef.current;
    if (!client) return;
    connected ? client.disconnect() : client.connect();
  };

  return (
    <section className="control-tray">
      <nav className={cn('actions-nav', { disabled: !connected })}>
        <button
          className={cn('action-button mic-button')}
          onClick={() => setMuted(!muted)}
        >
          {!muted ? (
            <span className="material-symbols-outlined filled">mic</span>
          ) : (
            <span className="material-symbols-outlined filled">mic_off</span>
          )}
        </button>
      </nav>

      <div className={cn('connection-container', { connected })}>
        <div className="connection-button-container">
          <button
            className={cn('action-button connect-toggle', { connected })}
            onClick={toggleConnection}
          >
            <span className="material-symbols-outlined filled">
              {connected ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
        <span className="text-indicator">Streaming</span>
      </div>

      <audio ref={audioPlayerRef} hidden />
    </section>
  );
}

export default memo(ControlTrayPipecat);
