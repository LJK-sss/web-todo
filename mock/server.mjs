// 课程用的 Mock API，本地跑在 3001 端口。
// 只提供 /api/todos 的增删改查和 /api/stats，够这个作业用。
import http from 'node:http';

const PORT = Number(process.env.MOCK_PORT || 3001);

let seq = 4;
let todos = [
  { id: 1, text: '买牛奶', completed: false },
  { id: 2, text: '写作业', completed: true },
  { id: 3, text: '背单词', completed: false },
];

// 故障注入：POST /api/_mode {"todos":"500"|"network"|"badjson"|"ok"}
// 用来截图/验证错误处理，不用改前端代码。
let mode = { todos: 'ok', stats: 'ok' };

function send(res, code, body, headers = {}) {
  const text = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(code, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  res.end(text);
}

function readJson(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function stats() {
  const done = todos.filter((t) => t.completed).length;
  return { total: todos.length, active: todos.length - done, done };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') return send(res, 204);

  // 故障模式开关
  if (path === '/api/_mode' && method === 'POST') {
    const body = await readJson(req);
    mode = { todos: body.todos || 'ok', stats: body.stats || 'ok' };
    return send(res, 200, mode);
  }
  if (path === '/api/_mode' && method === 'GET') return send(res, 200, mode);
  if (path === '/api/_reset' && method === 'POST') {
    seq = 4;
    todos = [
      { id: 1, text: '买牛奶', completed: false },
      { id: 2, text: '写作业', completed: true },
      { id: 3, text: '背单词', completed: false },
    ];
    return send(res, 200, { ok: true });
  }

  if (path === '/api/todos' && method === 'GET') {
    if (mode.todos === '500') return send(res, 500, { message: '服务器开小差了' });
    if (mode.todos === 'slow') {
      await new Promise((r) => setTimeout(r, 3000)); // 用来截"加载中"的界面
      return send(res, 200, todos);
    }
    if (mode.todos === 'badjson') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end('{"ok": true, "list": [ 这不是 json');
    }
    return send(res, 200, todos);
  }

  if (path === '/api/todos' && method === 'POST') {
    const body = await readJson(req);
    const text = String(body.text ?? '').trim();
    if (text === '') return send(res, 400, { message: '任务内容不能为空' });
    if (text.length > 200) return send(res, 400, { message: '任务内容太长' });
    const todo = { id: seq++, text, completed: false };
    todos = [...todos, todo];
    return send(res, 201, todo);
  }

  const idMatch = path.match(/^\/api\/todos\/(\d+)$/);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const idx = todos.findIndex((t) => t.id === id);
    if (idx < 0) return send(res, 404, { message: '这条任务不存在' });

    if (method === 'PUT') {
      const body = await readJson(req);
      const next = { ...todos[idx], ...body, id };
      todos = todos.map((t) => (t.id === id ? next : t));
      return send(res, 200, next);
    }
    if (method === 'DELETE') {
      todos = todos.filter((t) => t.id !== id);
      return send(res, 204);
    }
  }

  if (path === '/api/stats' && method === 'GET') {
    if (mode.stats === '500') return send(res, 500, { message: '统计服务挂了' });
    if (mode.stats === 'slow') {
      await new Promise((r) => setTimeout(r, 3000));
      return send(res, 200, stats());
    }
    return send(res, 200, stats());
  }

  send(res, 404, { message: '接口不存在' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('mock api on http://127.0.0.1:' + PORT);
});
