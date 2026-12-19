import { useCallback, useEffect, useState } from 'react';
import {
  describeError,
  fetchStats,
  isAbortError,
  toApiError,
  type TodoStats,
} from '../api/todos';

export interface UseStatsResult {
  stats: TodoStats | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/**
 * 统计单独一个 Hook：请求、错误、加载都自己管，
 * /api/stats 挂了只会让这行数字出错，不会把待办列表一起带黑。
 */
export function useStats(refreshKey: number): UseStatsResult {
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchStats(controller.signal)
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (isAbortError(e)) return;
        setError(describeError(toApiError(e)));
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey, refreshKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { stats, error, loading, reload };
}
