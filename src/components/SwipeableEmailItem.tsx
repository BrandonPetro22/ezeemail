import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import {
  Archive,
  Trash2,
  Mail,
  MailOpen,
  Star,
  Sparkles,
  Paperclip,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { Email } from '../types';

interface SwipeableEmailItemProps {
  email: Email;
  isSelected: boolean;
  onSelect: (email: Email) => void;
  onToggleRead: (id: string, e: React.MouseEvent) => void;
  onToggleFlag: (id: string, e: React.MouseEvent) => void;
  onArchive: (id: string, e?: React.MouseEvent) => void;
  onDelete: (id: string, e?: React.MouseEvent) => void;
  isSelectMode?: boolean;
  isChecked?: boolean;
  onToggleCheck?: (id: string) => void;
}

export const SwipeableEmailItem: React.FC<SwipeableEmailItemProps> = ({
  email,
  isSelected,
  onSelect,
  onToggleRead,
  onToggleFlag,
  onArchive,
  onDelete,
  isSelectMode,
  isChecked,
  onToggleCheck,
}) => {
  const [swipingAction, setSwipingAction] = useState<'archive' | 'delete' | 'read' | null>(null);
  const x = useMotionValue(0);

  // Background reveal color and opacity based on swipe direction
  const rightSwipeOpacity = useTransform(x, [0, 60, 120], [0, 0.6, 1]);
  const leftSwipeOpacity = useTransform(x, [-120, -60, 0], [1, 0.6, 0]);

  const handleDragEnd = (_: any, info: any) => {
    const offset = info.offset.x;
    if (offset > 90) {
      // Swiped right -> Toggle read/unread
      onToggleRead(email.id, {} as any);
    } else if (offset < -90) {
      // Swiped left -> Archive
      onArchive(email.id);
    }
    setSwipingAction(null);
  };

  const handleDrag = (_: any, info: any) => {
    if (info.offset.x > 50) {
      setSwipingAction('read');
    } else if (info.offset.x < -50) {
      setSwipingAction('archive');
    } else {
      setSwipingAction(null);
    }
  };

  const accountDotColor =
    email.accountId === 'work-outlook'
      ? 'bg-indigo-600'
      : email.accountId === 'personal-icloud'
      ? 'bg-blue-500'
      : 'bg-teal-500';

  return (
    <div
      id={`email-row-container-${email.id}`}
      className="relative overflow-hidden border-b border-white/50 bg-transparent select-none group"
    >
      {/* Background action reveals for swipe gestures */}
      {/* Right swipe background: Toggle read */}
      <motion.div
        style={{ opacity: rightSwipeOpacity }}
        className="absolute inset-y-0 left-0 w-full bg-emerald-600 flex items-center px-6 text-white text-sm font-medium z-0"
      >
        <div className="flex items-center gap-2">
          {email.isRead ? <Mail className="w-5 h-5" /> : <MailOpen className="w-5 h-5" />}
          <span>{email.isRead ? 'Mark Unread' : 'Mark Read'}</span>
        </div>
      </motion.div>

      {/* Left swipe background: Archive */}
      <motion.div
        style={{ opacity: leftSwipeOpacity }}
        className="absolute inset-y-0 right-0 w-full bg-amber-600 flex items-center justify-end px-6 text-white text-sm font-medium z-0"
      >
        <div className="flex items-center gap-2">
          <span>Archive</span>
          <Archive className="w-5 h-5" />
        </div>
      </motion.div>

      {/* Main interactive email card */}
      <motion.div
        id={`email-item-${email.id}`}
        drag="x"
        dragConstraints={{ left: -140, right: 140 }}
        dragElastic={0.15}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        style={{ x }}
        onClick={() => {
          if (isSelectMode && onToggleCheck) {
            onToggleCheck(email.id);
          } else {
            onSelect(email);
          }
        }}
        className={`relative z-10 px-4 py-3.5 transition-colors cursor-pointer ${
          isSelected
            ? 'bg-white/85 backdrop-blur-md shadow-xs border-l-2 border-indigo-600'
            : !email.isRead
            ? 'bg-white/50 backdrop-blur-xs hover:bg-white/70'
            : 'bg-white/20 backdrop-blur-xs hover:bg-white/45'
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox in select mode or Unread / Account indicator */}
          <div className="pt-1 flex flex-col items-center gap-1.5 flex-shrink-0">
            {isSelectMode ? (
              <input
                id={`email-checkbox-${email.id}`}
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggleCheck && onToggleCheck(email.id)}
                onClick={(e) => e.stopPropagation()}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
            ) : (
              <div className="flex items-center gap-1.5">
                {/* Unread indicator dot */}
                {!email.isRead ? (
                  <span
                    className="smart-dot"
                    title="Unread"
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-transparent" />
                )}
                {/* Account color dot */}
                <span
                  className={`w-1.5 h-1.5 rounded-full ${accountDotColor}`}
                  title={email.accountName}
                />
              </div>
            )}

            {/* Quick Flag Button */}
            <button
              id={`email-flag-btn-${email.id}`}
              type="button"
              onClick={(e) => onToggleFlag(email.id, e)}
              className={`p-1 rounded-md transition-colors ${
                email.isFlagged
                  ? 'text-amber-500 hover:text-amber-600'
                  : 'text-slate-300 hover:text-slate-400 opacity-0 group-hover:opacity-100'
              }`}
              title={email.isFlagged ? 'Remove flag' : 'Flag message'}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  email.isFlagged ? 'fill-amber-500' : ''
                }`}
              />
            </button>
          </div>

          {/* Email metadata and preview */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span
                className={`text-sm truncate ${
                  !email.isRead
                    ? 'font-semibold text-slate-900'
                    : 'font-medium text-slate-700'
                }`}
              >
                {email.sender}
              </span>
              <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
                {email.date}
              </span>
            </div>

            <div className="flex items-center gap-1.5 mb-1">
              {email.urgency === 'urgent' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50/80 px-1.5 py-0.5 rounded-lg border border-rose-200 shadow-2xs">
                  <AlertCircle className="w-3 h-3" />
                  Urgent
                </span>
              )}

              {email.calendarInvite && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50/80 px-1.5 py-0.5 rounded-lg border border-indigo-200 shadow-2xs">
                  <Calendar className="w-3 h-3" />
                  Invite
                </span>
              )}

              {email.attachments && email.attachments.length > 0 && (
                <span className="text-slate-400" title="Has attachment">
                  <Paperclip className="w-3 h-3" />
                </span>
              )}

              <h4
                className={`text-sm truncate ${
                  !email.isRead
                    ? 'font-semibold text-slate-900'
                    : 'text-slate-800'
                }`}
              >
                {email.subject}
              </h4>
            </div>

            {/* AI Summary Badge or preview text */}
            {email.aiSummary ? (
              <div className="flex items-start gap-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                <span className="inline-flex items-center gap-0.5 text-indigo-700 font-semibold bg-indigo-50/80 px-1.5 py-0.5 rounded-md border border-indigo-200/60 text-[10px] flex-shrink-0">
                  <Sparkles className="w-2.5 h-2.5 text-indigo-600" />
                  AI
                </span>
                <span>{email.aiSummary.summary}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {email.preview}
              </p>
            )}
          </div>

          {/* Desktop Hover Quick Actions */}
          <div className="hidden group-hover:flex items-center gap-0.5 pt-0.5 flex-shrink-0">
            <button
              id={`quick-read-btn-${email.id}`}
              type="button"
              onClick={(e) => onToggleRead(email.id, e)}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-white/70 rounded-lg transition-colors shadow-2xs"
              title={email.isRead ? 'Mark as unread' : 'Mark as read'}
            >
              {email.isRead ? (
                <Mail className="w-4 h-4" />
              ) : (
                <MailOpen className="w-4 h-4" />
              )}
            </button>
            <button
              id={`quick-archive-btn-${email.id}`}
              type="button"
              onClick={(e) => onArchive(email.id, e)}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-white/70 rounded-lg transition-colors shadow-2xs"
              title="Archive"
            >
              <Archive className="w-4 h-4" />
            </button>
            <button
              id={`quick-delete-btn-${email.id}`}
              type="button"
              onClick={(e) => onDelete(email.id, e)}
              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shadow-2xs"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
