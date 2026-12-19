import type { Todo } from '../todo';

/** 接口基址：开发环境用 vite 代理（空串 = 同源 /api），生产环境由 VITE_API_URL 注入 */
export const API_BASE: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** 四类问题，界面上要能说清是哪一类 */
export type ApiErrorKind = 'network' | 'http' | 'business' | 'parse';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | undefined;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

export function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError';
}

/** catch 到的可能是任何东西，统一收窄成 ApiError */
export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  if (isAbortError(e)) return new ApiError('network', '请求被取消');
  if (e instanceof TypeError) return new ApiError('network', '连不上服务，确认后端是否启动');
  return new ApiError('network', e instanceof Error ? e.message : '未知错误');
}

export function describeError(e: ApiError): string {
  if (e.kind === 'network') return '网络错误：' + e.message;
  if (e.kind === 'http') return '服务异常（' + (e.status ?? '?') + '）：' + e.message;
  if (e.kind === 'business') return '请求被拒绝：' + e.message;
  return '数据解析失败：' + e.message;
}

async function readMessage(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    if (body !== null && typeof body === 'object' && 'message' in body) {
      const m = (body as { message?: unknown }).message;
      if (typeof m === 'string' && m.trim() !== '') return m;
    }
  } catch {
    // 响应体不是 JSON 就用状态码兜底
  }
  return 'HTTP ' + res.status;
}

async function request<T>(path: string, init: RequestInit, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_BASE + path, { ...init, signal });
  } catch (e) {
    if (isAbortError(e)) throw e; // 取消不是错误，交给调用方识别
    throw toApiError(e);
  }

  if (!res.ok) {
    const message = await readMessage(res);
    // 4xx 里除了 404 都算"业务拒绝"，其余按 HTTP 异常
    const kind: ApiErrorKind = res.status >= 400 && res.status < 500 && res.status !== 404 ? 'business' : 'http';
    throw new ApiError(kind, message, res.status);
  }

  if (res.status === 204) return undefined as T;

  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError('parse', '返回的内容不是合法 JSON');
  }
}

function isTodoItem(value: unknown): value is Todo {
  if (value === null || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === 'number' && typeof v.text === 'string' && typeof v.completed === 'boolean';
}

/** GET /api/todos：校验到元素这一层，不是数组或结构不对都算解析错误 */
export async function fetchTodos(signal?: AbortSignal): Promise<Todo[]> {
  const data = await request<unknown>('/api/todos', { method: 'GET' }, signal);
  if (!Array.isArray(data)) throw new ApiError('parse', '接口返回的不是数组');
  return data.filter(isTodoItem);
}

export async function createTodo(text: string): Promise<Todo> {
  const data = await request<unknown>('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!isTodoItem(data)) throw new ApiError('parse', '创建成功但返回的任务结构不对');
  return data;
}

export async function updateTodo(id: number, patch: Partial<Omit<Todo, 'id'>>): Promise<Todo> {
  const data = await request<unknown>('/api/todos/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!isTodoItem(data)) throw new ApiError('parse', '更新成功但返回的任务结构不对');
  return data;
}

export async function deleteTodo(id: number): Promise<void> {
  await request<void>('/api/todos/' + id, { method: 'DELETE' });
}

export interface TodoStats {
  total: number;
  active: number;
  done: number;
}

/** GET /api/stats：和 todos 独立的接口，失败不该影响列表 */
export async function fetchStats(signal?: AbortSignal): Promise<TodoStats> {
  const data = await request<unknown>('/api/stats', { method: 'GET' }, signal);
  if (data === null || typeof data !== 'object') throw new ApiError('parse', '统计数据不是对象');
  const v = data as Record<string, unknown>;
  if (typeof v.total !== 'number' || typeof v.active !== 'number' || typeof v.done !== 'number') {
    throw new ApiError('parse', '统计数据字段不全');
  }
  return { total: v.total, active: v.active, done: v.done };
}
