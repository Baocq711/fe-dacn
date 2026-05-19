'use client';

const emitter = new EventTarget();

export function showAuthDialog(): void {
  emitter.dispatchEvent(new CustomEvent('auth-dialog-show'));
}

export function hideAuthDialog(): void {
  emitter.dispatchEvent(new CustomEvent('auth-dialog-hide'));
}

export function subscribeAuthDialog(
  onShow: () => void,
  onHide: () => void,
): () => void {
  const showHandler = () => onShow();
  const hideHandler = () => onHide();

  emitter.addEventListener('auth-dialog-show', showHandler as EventListener);
  emitter.addEventListener('auth-dialog-hide', hideHandler as EventListener);

  return () => {
    emitter.removeEventListener('auth-dialog-show', showHandler as EventListener);
    emitter.removeEventListener('auth-dialog-hide', hideHandler as EventListener);
  };
}

export default emitter;
