/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useEffect, useRef, useState } from 'react';
import BasicFace from '../basic-face/BasicFace';
import { PipecatClient, Transport } from 'pipecat-ai';
import lipsync from '../../../lib/lipsync';
import { useAgent, useUser } from '@/lib/state';

export default function KeynoteCompanion() {
  const faceCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const user = useUser();
  const { current } = useAgent();
  const [volume, setVolume] = useState(0);

  useEffect(() => {
    const serverUrl = 'wss://your-pipecat-server-url'; // укажи свой сервер
    const agentId = current.id;

    const client = new PipecatClient({
      agentId,
      transport: new Transport.WebRTCTransport({ serverUrl }),
    });

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    const source = audioCtx.createMediaElementSource(audioRef.current);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    function updateVolume() {
      analyser.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const avg = sum / dataArray.length / 255;
      setVolume(avg);
      requestAnimationFrame(updateVolume);
    }
    updateVolume();

    client.on('audio', (audioBlob: Blob) => {
      const url = URL.createObjectURL(audioBlob);
      audioRef.current.src = url;
      audioRef.current.play().catch(console.error);

      // обновляем lipsync
      lipsync.update(audioBlob);
    });

    client.connect();

    return () => client.disconnect();
  }, [current.id]);

  return (
    <>
      <div className="keynote-companion">
        <BasicFace canvasRef={faceCanvasRef} color={current.bodyColor} volume={volume} />
      </div>

      <details className="info-overlay">
        <summary className="info-button">
          <span className="icon">info</span>
        </summary>
        <div className="info-text">
          <p>
            Experimental model adapted for Pipecat. Speaks many languages. On iOS, disable AVR.
          </p>
        </div>
      </details>

      <audio ref={audioRef} hidden />
    </>
  );
}
