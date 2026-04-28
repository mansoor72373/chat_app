export const POLL_INTERVAL_MS = 600;
export const MAX_POLL_TICKS = 60; // 60 * 600ms = 36s timeout

export const ChatStatus = {
  PENDING:   0,
  PROCESSING: 1,
  PARTIAL:   2,
  COMPLETE:  3,
  ERROR:     5,
} as const;

export type ChatStatusValue = (typeof ChatStatus)[keyof typeof ChatStatus];
