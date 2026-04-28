export interface ChatPayload {
  query: string;
  threadId?: string | number | null;
  chat_history: unknown[];
  source?: string | null;
  mode?: string | null;
  project_id?: number | null;
  s3_file_path?: string | null;
  doc_name?: string[];
  fileName?: string | null;
  file_name?: string[];
  file_id?: string | null;
  fileId?: string | null;
  page_no?: number | null;
  model?: string | null;
  language: 'ENGLISH' | 'KOREAN';
}

export interface ChatJobTicket {
  id: number;
  kuid: string;
  threadId: number;
  status: number;
}

export interface ParsedAnswer {
  answer: string;
  sources: unknown[];
  follow_up: string[];
  chat_history: unknown[];
  verify: boolean;
}

export interface ChatPollData {
  id: number;
  kuid: string;
  threadId: number;
  status: number;
  question: string;
  answer: string | null;
  search_status: number | null;
  file_status: number | null;
  createdAt: string;
}

export interface Thread {
  id: number;
  title?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status: 'pending' | 'streaming' | 'done' | 'error';
  kuid?: string;
  threadId?: number;
  createdAt: string;
  sources?: unknown[];
  followUp?: string[];
}
