import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCircle2, MessageSquare, MapPin, CheckCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { notificationService } from '../../services/notificationService.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { cn } from '../../utils/cn.js';

const ICON_MAP = {
  status: Bell,
  comment: MessageSquare,
  resolved: CheckCircle2,
  nearby: MapPin,
};

export function CitizenNotificationsPage() {
  const ctx = useNotifications();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    notificationService
      .list()
      .then((rows) => {
        if (!active) return;
        const list = Array.isArray(rows) ? rows : [];
        setItems(list);
        const unread = list.filter((n) => !(n.isRead ?? n.read)).length;
        ctx?.setUnreadCount?.(unread);
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Could not load notifications.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = items.filter((n) => !(n.isRead ?? n.read)).length;

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
      ctx?.clearUnread?.();
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message || 'Could not update notifications.');
    }
  };

  const handleMarkOne = async (id, alreadyRead) => {
    if (alreadyRead) return;
    try {
      await notificationService.markRead(id);
      setItems((prev) => {
        const next = prev.map((n) =>
          (n._id || n.id) === id ? { ...n, isRead: true, read: true } : n
        );
        ctx?.setUnreadCount?.(next.filter((n) => !(n.isRead ?? n.read)).length);
        return next;
      });
    } catch {
      // ignore silent toggle errors
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Updates"
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread update${unreadCount === 1 ? '' : 's'}.`
            : 'You are all caught up.'
        }
        actions={
          unreadCount > 0 && (
            <Button variant="outline" size="sm" leftIcon={CheckCheck} onClick={markAllRead}>
              Mark all read
            </Button>
          )
        }
      />

      {loading ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading notifications..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Updates on your submitted civic reports will appear here."
        />
      ) : (
        <Card padding="none" className="divide-y divide-[#E5E9F2] overflow-hidden">
          {items.map((item) => {
            const id = item._id || item.id;
            const isRead = Boolean(item.isRead ?? item.read);
            const Icon = ICON_MAP[item.type] || Bell;
            const timeLabel =
              item.time ||
              (item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent');

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleMarkOne(id, isRead)}
                className={cn(
                  'w-full text-left p-4 sm:p-5 flex items-start gap-3.5 transition-colors cursor-pointer',
                  isRead ? 'bg-white hover:bg-[#F8FAFC]' : 'bg-[#EEF2FF]/65 hover:bg-[#EEF2FF]'
                )}
              >
                <div
                  className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                    item.type === 'resolved'
                      ? 'bg-[#ECFDF5] text-[#10B981]'
                      : 'bg-[#EEF2FF] text-[#4F46E5]'
                  )}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                    {!isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#4F46E5] shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.message}</p>
                  <p className="text-[11px] text-[#94A3B8] mt-1.5">{timeLabel}</p>
                </div>
              </button>
            );
          })}
        </Card>
      )}
    </div>
  );
}

export default CitizenNotificationsPage;