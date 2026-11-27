const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3333);
const DB_PATH = path.join(__dirname, 'db.json');

function createInitialDb() {
  const now = new Date();
  const toISO = (offsetDays) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return {
    users: [
      {
        id: 'user_demo_triply',
        name: 'Felipe Oliveira',
        email: 'demo@triply.com',
        password: '123456',
        createdAt: '2026-01-10T10:00:00.000Z',
      },
    ],
    trips: [
      {
        id: 'trip_seed_noronha',
        userId: 'user_demo_triply',
        name: 'Férias em Noronha',
        destinationId: 'fernando-de-noronha',
        startDate: toISO(12),
        endDate: toISO(16),
        travelers: 2,
        budget: 8500,
        description:
          'Viagem para relaxar, fazer mergulho livre na Baía do Sancho e curtir o pôr do sol no Boldró.',
        createdAt: now.toISOString(),
        itinerary: [
          {
            dayNumber: 1,
            date: toISO(12),
            title: 'Chegada e ambientação',
            activities: [
              {
                id: 'act_noronha_1',
                time: '09:00',
                title: 'Chegada ao aeroporto de Noronha',
                location: 'Aeroporto Governador Carlos Wilson',
                description: 'Desembarque e traslado até a pousada.',
              },
              {
                id: 'act_noronha_2',
                time: '14:30',
                title: 'Passeio na Praia do Cachorro',
                location: 'Praia do Cachorro',
              },
            ],
          },
          {
            dayNumber: 2,
            date: toISO(13),
            title: 'Praias do Mar de Dentro',
            activities: [
              {
                id: 'act_noronha_5',
                time: '08:30',
                title: 'Trilha e mergulho na Baía do Sancho',
                location: 'PARNAMAR — Baía do Sancho',
              },
            ],
          },
          { dayNumber: 3, date: toISO(14), title: 'Passeio de barco', activities: [] },
          { dayNumber: 4, date: toISO(15), title: 'Dia livre na Baía dos Porcos', activities: [] },
          { dayNumber: 5, date: toISO(16), title: 'Últimos passeios e retorno', activities: [] },
        ],
        expenses: [
          {
            id: 'exp_noronha_1',
            description: 'Passagens aéreas (ida e volta)',
            amount: 2450,
            category: 'transporte',
            date: toISO(12),
          },
          {
            id: 'exp_noronha_2',
            description: 'Pousada Vila dos Remédios (4 diárias)',
            amount: 3200,
            category: 'hospedagem',
            date: toISO(12),
          },
        ],
        checklist: [
          { id: 'chk_noronha_1', label: 'Documento de identidade / CNH', checked: true },
          { id: 'chk_noronha_2', label: 'Protetor solar biodegradável FPS 50+', checked: true },
          { id: 'chk_noronha_3', label: 'Máscara de snorkel', checked: false },
        ],
        photos: [],
      },
    ],
  };
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function genId(prefix) {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
}

function stripPassword(user) {
  const { password: _password, ...safe } = user;
  return safe;
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function generateItineraryDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const diffDays = Math.max(1, Math.min(60, Math.round((end - start) / 86400000) + 1));

  return Array.from({ length: diffDays }, (_, index) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const dayNumber = index + 1;
    let title = `Exploração — Dia ${dayNumber}`;
    if (dayNumber === 1) title = 'Chegada e ambientação';
    else if (dayNumber === diffDays && diffDays > 1) title = 'Últimos passeios e retorno';
    return { dayNumber, date: iso, title, activities: [] };
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'GET' && pathname === '/health') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'triply-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const db = loadDb();

    // Auth: Login
    if (req.method === 'POST' && pathname === '/auth/login') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = db.users.find(
        (u) => u.email.toLowerCase() === email && u.password === password,
      );
      if (!user) {
        sendJson(res, 401, { message: 'E-mail ou senha incorretos.' });
        return;
      }
      sendJson(res, 200, { user: stripPassword(user) });
      return;
    }

    // Auth: Register
    if (req.method === 'POST' && pathname === '/auth/register') {
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const name = String(body.name || '').trim();
      const password = String(body.password || '');
      if (!name || !email || password.length < 6) {
        sendJson(res, 400, { message: 'Dados de cadastro inválidos.' });
        return;
      }
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        sendJson(res, 409, { message: 'Já existe uma conta cadastrada com este e-mail.' });
        return;
      }
      const newUser = {
        id: genId('user'),
        name,
        email,
        password,
        createdAt: new Date().toISOString(),
      };
      db.users.push(newUser);
      saveDb(db);
      sendJson(res, 201, { user: stripPassword(newUser) });
      return;
    }

    // Update user profile
    const userMatch = pathname.match(/^\/users\/([^/]+)$/);
    if (req.method === 'PUT' && userMatch) {
      const userId = decodeURIComponent(userMatch[1]);
      const body = await readBody(req);
      const idx = db.users.findIndex((u) => u.id === userId);
      if (idx === -1) {
        sendJson(res, 404, { message: 'Usuário não encontrado.' });
        return;
      }
      const nextEmail = String(body.email || db.users[idx].email).trim().toLowerCase();
      if (db.users.some((u) => u.id !== userId && u.email.toLowerCase() === nextEmail)) {
        sendJson(res, 409, { message: 'Este e-mail já está em uso por outra conta.' });
        return;
      }
      db.users[idx] = {
        ...db.users[idx],
        name: body.name ? String(body.name).trim() : db.users[idx].name,
        email: nextEmail,
        avatarUrl: body.avatarUrl !== undefined ? body.avatarUrl : db.users[idx].avatarUrl,
      };
      saveDb(db);
      sendJson(res, 200, { user: stripPassword(db.users[idx]) });
      return;
    }

    // List trips for a user
    if (req.method === 'GET' && pathname === '/trips') {
      const userId = url.searchParams.get('userId');
      const trips = userId
        ? db.trips.filter((t) => t.userId === userId)
        : db.trips;
      trips.sort((a, b) => a.startDate.localeCompare(b.startDate));
      sendJson(res, 200, { trips });
      return;
    }

    // Create trip
    if (req.method === 'POST' && pathname === '/trips') {
      const body = await readBody(req);
      const trip = {
        id: body.id || genId('trip'),
        userId: body.userId,
        name: String(body.name || '').trim(),
        destinationId: body.destinationId,
        startDate: body.startDate,
        endDate: body.endDate,
        travelers: Number(body.travelers || 1),
        budget: Number(body.budget || 0),
        description: body.description ? String(body.description).trim() : undefined,
        itinerary: body.itinerary || generateItineraryDays(body.startDate, body.endDate),
        expenses: Array.isArray(body.expenses) ? body.expenses : [],
        checklist: Array.isArray(body.checklist) ? body.checklist : [],
        photos: Array.isArray(body.photos) ? body.photos : [],
        notificationId: body.notificationId,
        createdAt: body.createdAt || new Date().toISOString(),
      };
      db.trips.push(trip);
      saveDb(db);
      sendJson(res, 201, { trip });
      return;
    }

    // Sync / replace a single trip (used for edits, itinerary, expenses, checklist, photos)
    const tripMatch = pathname.match(/^\/trips\/([^/]+)$/);
    if (tripMatch) {
      const tripId = decodeURIComponent(tripMatch[1]);
      const idx = db.trips.findIndex((t) => t.id === tripId);

      if (req.method === 'PUT') {
        const body = await readBody(req);
        if (idx === -1) {
          db.trips.push(body);
        } else {
          db.trips[idx] = { ...db.trips[idx], ...body, id: tripId };
        }
        saveDb(db);
        sendJson(res, 200, { trip: idx === -1 ? body : db.trips[idx] });
        return;
      }

      if (req.method === 'DELETE') {
        if (idx !== -1) {
          db.trips.splice(idx, 1);
          saveDb(db);
        }
        sendJson(res, 200, { deleted: true });
        return;
      }
    }

    sendJson(res, 404, { message: 'Rota não encontrada.' });
  } catch (error) {
    sendJson(res, 500, {
      message: error instanceof Error ? error.message : 'Erro interno do servidor.',
    });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Triply API] Rodando em http://localhost:${PORT}`);
});
