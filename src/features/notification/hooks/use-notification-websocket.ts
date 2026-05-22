'use client';

import { useEffect, useRef, useState } from 'react';

import type { Notification } from '@/features/notification/types/notification.types';

export type NotificationWsStatus =
  | 'idle'
  | 'connecting'
  | 'open'
  | 'closed'
  | 'error';

export interface UseNotificationWebsocketOptions {
  enabled?: boolean;
  onMessage?: (notification: Notification) => void;
}

export interface UseNotificationWebsocketResult {
  status: NotificationWsStatus;
  lastMessage: Notification | null;
}

const BFF_WS_PATH = '/api/backend/v1/notifications/ws';
const MIN_BACKOFF_MS = 1_000;
const MAX_BACKOFF_MS = 30_000;

function resolveWsUrl(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const { protocol, host } = window.location;
  const wsProtocol = protocol === 'https:' ? 'wss:' : 'ws:';
  return `${wsProtocol}//${host}${BFF_WS_PATH}`;
}

export function useNotificationWebsocket(
  options: UseNotificationWebsocketOptions = {},
): UseNotificationWebsocketResult {
  const { enabled = true, onMessage } = options;
  const [status, setStatus] = useState<NotificationWsStatus>('idle');
  const [lastMessage, setLastMessage] = useState<Notification | null>(null);

  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return;
    }

    const url = resolveWsUrl();
    if (!url) {
      return;
    }

    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let backoffMs = MIN_BACKOFF_MS;
    let cancelled = false;

    function scheduleReconnect() {
      if (cancelled) return;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
        connect();
      }, backoffMs);
    }

    function connect() {
      if (cancelled) return;
      setStatus('connecting');
      try {
        socket = new WebSocket(url as string);
      } catch {
        setStatus('error');
        scheduleReconnect();
        return;
      }

      socket.addEventListener('open', () => {
        if (cancelled) return;
        backoffMs = MIN_BACKOFF_MS;
        setStatus('open');
      });

      socket.addEventListener('message', (event) => {
        if (cancelled) return;
        try {
          const parsed = JSON.parse(event.data as string) as Notification;
          setLastMessage(parsed);
          onMessageRef.current?.(parsed);
        } catch {
          // Ignore non-JSON frames.
        }
      });

      socket.addEventListener('error', () => {
        if (cancelled) return;
        setStatus('error');
      });

      socket.addEventListener('close', () => {
        if (cancelled) return;
        setStatus('closed');
        scheduleReconnect();
      });
    }

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (socket) {
        socket.close();
      }
    };
  }, [enabled]);

  return { status, lastMessage };
}
