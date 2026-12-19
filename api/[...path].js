// Vercel Serverless Function：一个 catch-all 处理全部 /api/*，保证内存里的数据是同一份
// 路由：GET/POST /api/todos、PUT/DELETE /api/todos/:id、GET /api/stats
// 提醒：Serverless 实例重启后数据会回到种子状态，这只是演示用的内存实现。
let seq = 4;
let todos = [
  { id: 1, text: '买牛奶', completed: false },
  { id: 2, text: '写作业', completed: true },
  { id: 3, text: '背单词', completed: false },
];

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(String(req.body || '{}'));
  } catch {
    return {};
  }
}

function stats() {
  const done = todos.filter((t) => t.completed).length;
  return { total: todos.length, active: todos.length - done, done };
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const method = req.method;

  if (path === '/api/todos' && method === 'GET') {
    return res.status(200).json(todos);
  }

  if (path === '/api/todos' && method === 'POST') {
    const body = readBody(req);
    const text = String(body.text || '').trim();
    if (text === '') return res.status(400).json({ message: '任务内容不能为空' });
    if (text.length > 200) return res.status(400).json({ message: '任务内容太长' });
    const todo = { id: seq++, text, completed: false };
    todos = [...todos, todo];
    return res.status(201).json(todo);
  }

  const idMatch = path.match(/^\/api\/todos\/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx < 0) return res.status(404).json({ message: '这条任务不存在' });

    if (method === 'PUT') {
      const body = readBody(req);
      const next = { ...todos[idx], ...body, id };
      todos = todos.map((t) => (t.id === id ? next : t));
      return res.status(200).json(next);
    }

    if (method === 'DELETE') {
      todos = todos.filter((t) => t.id !== id);
      return res.status(204).end();
    }
  }

  if (path === '/api/stats' && method === 'GET') {
    return res.status(200).json(stats());
  }

  return res.status(404).json({ message: '接口不存在' });
}
