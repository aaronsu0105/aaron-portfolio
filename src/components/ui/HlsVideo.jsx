import { useEffect, useRef } from 'react';
import Hls from 'hls.js';

/**
 * Background video for an HLS (.m3u8) source. Uses hls.js where MSE is
 * available and falls back to native playback (Safari/iOS) otherwise.
 */
export default function HlsVideo({ src, className = '', style }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(src);
      hls.attachMedia(video);
      return () => hls.destroy();
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }
    return undefined;
  }, [src]);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      className={className}
      style={style}
    />
  );
}
