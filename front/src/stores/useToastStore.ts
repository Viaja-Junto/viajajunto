import { create } from 'zustand';

/** `success` confirma o que deu certo; `error` avisa o que falhou fora de um formulário. */
type ToastTone = 'success' | 'error';

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastState {
  toasts: Toast[];
  show: (message: string, tone: ToastTone) => void;
  dismiss: (id: number) => void;
}

/** Mais que isso na tela, o mais antigo sai. */
const MAX_TOASTS = 3;

let nextId = 1;

/** Toasts na tela: estado só do cliente, que some sozinho (o `Toaster` controla o tempo). */
const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  show: (message, tone) =>
    set((state) => ({
      toasts: [...state.toasts, { id: nextId++, message, tone }].slice(-MAX_TOASTS),
    })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));

/** Confirma uma ação ("Despesa adicionada"). Repete o verbo do botão, como pede o DS. */
function toast(message: string) {
  useToastStore.getState().show(message, 'success');
}

/** Avisa uma falha que não tem formulário para mostrar o erro (ex.: ação de um menu). */
function toastError(message: string) {
  useToastStore.getState().show(message, 'error');
}

export type { Toast, ToastTone };
export { toast, toastError, useToastStore };
