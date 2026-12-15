import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/common';
import { notificationService } from '../../services/notificationService';
import type { NotificationItem } from '../../types/notification';
import { formatDateTime } from '../../utils/formatters';

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      setItems(res.items);
      setUnreadCount(res.unread_count);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleMarkRead = async (id: number) => {
    await notificationService.markAsRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnreadCount((c) => Math.max(c - 1, 0));
  };

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  if (loading) return <Spinner label="Loading notifications..." />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          Unread alerts: <strong className="text-[var(--text-primary)]">{unreadCount}</strong>
        </p>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll} leftIcon={<CheckCheck className="h-4 w-4" />}>
            Mark All Read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications yet"
          description="You will receive updates here whenever your complaint status changes."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card
              key={n.id}
              variant={n.is_read ? 'default' : 'elevated'}
              padding="md"
              className={!n.is_read ? 'border-[var(--accent-primary)]' : ''}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.is_read && <Badge tone="amethyst">New</Badge>}
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{n.title}</h3>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{n.message}</p>
                  <p className="text-xs text-[var(--text-muted)]">{formatDateTime(n.created_at)}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.complaint_id && (
                    <Link to={`/complaints/${n.complaint_id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  )}
                  {!n.is_read && (
                    <Button variant="ghost" size="sm" onClick={() => handleMarkRead(n.id)}>
                      Mark Read
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
