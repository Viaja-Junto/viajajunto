import { useEffect, useState } from 'react';

/** Quanto tempo o botão mostra "copiado" antes de voltar ao texto normal. */
const COPY_FEEDBACK_MS = 2000;

type CopyStatus = 'idle' | 'copied' | 'failed';

/** Copia um texto e diz, por um instante, se deu certo: o botão troca de texto (sem toast). */
function useCopy() {
  const [copied, setCopied] = useState<{ key: string; status: CopyStatus } | null>(null);

  useEffect(() => {
    if (copied?.status !== 'copied') {
      return undefined;
    }

    const timer = setTimeout(() => setCopied(null), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied({ key, status: 'copied' });
    } catch {
      setCopied({ key, status: 'failed' });
    }
  }

  function statusOf(key: string): CopyStatus {
    return copied?.key === key ? copied.status : 'idle';
  }

  return { copy, statusOf, failed: copied?.status === 'failed' };
}

export { useCopy };
