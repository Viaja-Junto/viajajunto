import { useCallback, useState } from 'react';

type ImageStatus = 'loading' | 'loaded' | 'failed';

/**
 * Acompanha o carregamento de um <img>. O `ref` cobre a foto que já veio do cache do navegador
 * (o `onLoad` dispara antes do React escutar e se perderia).
 */
function useImageStatus() {
  const [status, setStatus] = useState<ImageStatus>('loading');

  const ref = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) {
      setStatus('loaded');
    }
  }, []);

  const onLoad = useCallback(() => setStatus('loaded'), []);
  const onError = useCallback(() => setStatus('failed'), []);

  return { status, ref, onLoad, onError };
}

export { useImageStatus };
export type { ImageStatus };
