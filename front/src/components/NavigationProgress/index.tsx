import { useNavigation } from 'react-router';

/** Barra fina no topo enquanto a próxima página carrega: a tela atual fica, mas não parece travada. */
function NavigationProgress() {
  const { state } = useNavigation();

  if (state === 'idle') {
    return null;
  }

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
      <progress className="sr-only" aria-label="Carregando página" />
      <div
        aria-hidden
        className="h-full w-1/3 animate-progress bg-primary motion-reduce:w-full motion-reduce:animate-none"
      />
    </div>
  );
}

export default NavigationProgress;
