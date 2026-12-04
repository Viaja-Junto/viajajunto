import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from '@/test/server';
import { resetSession } from '@/test/session';
import { useToastStore } from '@/stores/useToastStore';

// O jsdom não implementa o <dialog> modal: simula abrir e fechar (com o evento "close").
HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

// O jsdom esconde o [popover] mas não implementa a Popover API: mostrar e esconder pelo estilo.
HTMLElement.prototype.showPopover = function showPopover(this: HTMLElement) {
  this.style.display = 'block';
};
HTMLElement.prototype.hidePopover = function hidePopover(this: HTMLElement) {
  this.style.display = 'none';
};
Element.prototype.scrollIntoView = function scrollIntoView() {};

// O jsdom não tem matchMedia: ninguém pede menos movimento nos testes.
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetSession();
  useToastStore.setState({ toasts: [] });
});

afterAll(() => server.close());
