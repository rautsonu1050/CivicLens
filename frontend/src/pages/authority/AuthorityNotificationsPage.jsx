import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  CopyCheck,
  MessageSquare,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { notificationService } from '../../services/notificationService.js';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { cn } from '../../utils/cn.js';

const ICONS = {
  critical: AlertTriangle,
  duplicate: CopyCheck,
  comment: MessageSquare,
  resolved: CheckCircle2,
  status: Bell,
  system: Bell,
};

export function AuthorityNotificationsPage() {
  const navigate = useNavigate();
  const ctx = useNotifications();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    notificationService
      .list()
      .then((rows) => {
        if (!active) return;
        const list = Array.isArray(rows) ? rows : [];
        setAlerts(list);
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

  const unread = alerts.filter((a) => !(a.isRead ?? a.read)).length;

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true, read: true })));
      ctx?.clearUnread?.();
      toast.success('All alerts marked as read.');
    } catch (err) {
      toast.error(err.message || 'Could not update notifications.');
    }
  };

  const handleItemClick = async (item) => {
    const id = item._id || item.id;
    const isRead = item.isRead ?? item.read;

    if (!isRead) {
      try {
        await notificationService.markRead(id);
        setAlerts((prev) => {
          const next = prev.map((a) =>
            (a._id || a.id) === id ? { ...a, isRead: true, read: true } : a
          );
          ctx?.setUnreadCount?.(next.filter((a) => !(a.isRead ?? a.read)).length);
          return next;
        });
      } catch {
        // Ignore silent error
      }
    }

    if (item.relatedIncident) {
      navigate(`/authority/incidents/${item.relatedIncident}`);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow="Authority Alerts"
        title="Notifications"
        description={
          unread > 0
            ? `${unread} unread operational alert${unread === 1 ? '' : 's'}.`
            : 'All caught up.'
        }
        actions={
          unread > 0 && (
            <Button variant="outline" size="sm" leftIcon={CheckCheck} onClick={markAllRead}>
              Mark all read
            </Button>
          )
        }
      />

      {loading ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner size="lg" showLabel label="Loading operational alerts..." />
        </div>
      ) : alerts.length === 0 ? (
        <EmptyState
          title="No alerts yet"
          description="High-priority incident alerts and operational updates will appear here."
        />
      ) : (
        <Card padding="none" className="divide-y divide-[#E5E9F2] overflow-hidden">
          {alerts.map((item) => {
            const id = item._id || item.id;
            const isRead = item.isRead ?? item.read;
            const Icon = ICONS[item.type] || Bell;
            const timeLabel = item.createdAt
              ? new Date(item.createdAt).toLocaleString()
              : item.time || 'Recent';

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleItemClick(item)}
                className={cn(
                  'w-full text-left p-4 sm:p-5 flex items-start gap-3.5 transition-colors cursor-pointer',
                  isRead ? 'bg-white hover:bg-[#F8FAFC]' : 'bg-[#EEF2FF]/60 hover:bg-[#EEF2FF]'
                )}
              >
                <div
                  className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                    item.type === 'critical'
                      ? 'bg-[#FEE2E2] text-[#DC2626]'
                      : 'bg-[#EEF2FF] text-[#4F46E5]'
                  )}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                    {!isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#4F46E5] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">{item.message}</p>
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

export default AuthorityNotificationsPage;