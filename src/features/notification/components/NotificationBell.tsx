'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/features/notification/services/notification.service';
import { useNotificationWebsocket } from '@/features/notification/hooks/use-notification-websocket';
import type { Notification } from '@/features/notification/types/notification.types';

function extractHref(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.url === 'string' && parsed.url.length > 0) {
      return parsed.url;
    }
    if (typeof parsed.orderId === 'string' && parsed.orderId.length > 0) {
      return `/account/orders/${parsed.orderId}`;
    }
  } catch {
    // raw is not JSON — ignore.
  }
  return null;
}

const NotificationBell = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getUnreadCount()
      .then((count) => {
        if (!cancelled) setUnreadCount(count);
      })
      .catch(() => {
        /* fail silent */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listNotifications({ page: 1, limit: 20 });
      setNotifications(res.notifications ?? []);
      setLoaded(true);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next && !loaded) {
      void loadList();
    }
  };

  const handleWsMessage = useCallback((incoming: Notification) => {
    setNotifications((prev) => {
      if (prev.some((n) => n.notificationId === incoming.notificationId)) {
        return prev;
      }
      return [incoming, ...prev];
    });
    if (!incoming.isRead) {
      setUnreadCount((c) => c + 1);
    }
    toast(incoming.title, { description: incoming.body });
  }, []);

  useNotificationWebsocket({ onMessage: handleWsMessage });

  const handleItemClick = async (notification: Notification) => {
    if (!notification.isRead) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.notificationId === notification.notificationId
            ? { ...n, isRead: true }
            : n,
        ),
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await markNotificationAsRead(notification.notificationId);
      } catch {
        /* fail silent */
      }
    }
    const href = extractHref(notification.data);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  };

  const handleMarkAllRead = async () => {
    const hadUnread = unreadCount > 0;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    if (hadUnread) {
      try {
        await markAllNotificationsAsRead();
      } catch {
        /* fail silent */
      }
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
    >
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='relative'
          aria-label='Thông báo'
        >
          <Bell className='h-5 w-5 text-gray-600' />
          {unreadCount > 0 && (
            <span className='absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white'>
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align='end'
        className='w-80 p-0'
      >
        <div className='flex items-center justify-between border-b px-4 py-3'>
          <h3 className='text-sm font-semibold'>Thông báo</h3>
          <button
            type='button'
            onClick={handleMarkAllRead}
            className='text-xs text-gray-500 hover:text-gray-900 disabled:opacity-50'
            disabled={notifications.length === 0 || unreadCount === 0}
          >
            Đánh dấu đã đọc
          </button>
        </div>
        <div className='max-h-96 overflow-y-auto'>
          {loading && (
            <p className='py-8 text-center text-sm text-gray-500'>
              Đang tải...
            </p>
          )}
          {!loading && notifications.length === 0 && (
            <p className='py-8 text-center text-sm text-gray-500'>
              Chưa có thông báo nào.
            </p>
          )}
          {!loading &&
            notifications.map((n) => (
              <button
                key={n.notificationId}
                type='button'
                onClick={() => handleItemClick(n)}
                className={cn(
                  'block w-full border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-gray-50',
                  !n.isRead && 'bg-blue-50/60',
                )}
              >
                <div className='flex items-start justify-between gap-2'>
                  <p className='text-sm font-medium text-gray-900'>
                    {n.title}
                  </p>
                  {!n.isRead && (
                    <span className='mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500' />
                  )}
                </div>
                <p className='mt-0.5 line-clamp-2 text-xs text-gray-600'>
                  {n.body}
                </p>
                <p className='mt-1 text-[10px] text-gray-400'>
                  {n.createdAt
                    ? formatDistanceToNow(new Date(n.createdAt), {
                        addSuffix: true,
                        locale: vi,
                      })
                    : ''}
                </p>
              </button>
            ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
