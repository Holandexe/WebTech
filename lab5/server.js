// REST API для путівок (Lab 5). Без зовнішніх залежностей — тільки вбудовані модулі Node.js.
// Запуск: node server.js  →  http://localhost:3000

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'tours.json');
const MAX_BODY_SIZE = 10 * 1024 * 1024; // 10 MB (фото приходить як Base64)

// ---------- Сховище (JSON-файл) ----------

const SEED = {
    nextId: 6,
    tours: [
        { id: 1, country: 'Іспанія', duration: 7, price: 650, image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=300&q=80' },
        { id: 2, country: 'Єгипет', duration: 10, price: 400, image: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=300&q=80' },
        { id: 3, country: 'Туреччина', duration: 7, price: 350, image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=300&q=80' },
        { id: 4, country: 'Італія', duration: 14, price: 1200, image: 'https://images.unsplash.com/photo-1516483638261-f40889c28a28?auto=format&fit=crop&w=300&q=80' },
        { id: 5, country: 'Греція', duration: 5, price: 550, image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=300&q=80' }
    ]
};

function loadData() {
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
        saveData(SEED);
        return JSON.parse(JSON.stringify(SEED));
    }
}

function saveData(data) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, DATA_FILE);
}

let db = loadData();

// ---------- Валідація ----------

// Повертає { error } або { tour } з очищеними полями
function validateTour(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return { error: 'Некоректне тіло запиту' };
    }
    const country = typeof body.country === 'string' ? body.country.trim() : '';
    if (country.length < 3) {
        return { error: 'Назва країни занадто коротка!' };
    }
    const duration = Number(body.duration);
    const price = Number(body.price);
    if (!Number.isInteger(duration) || !Number.isInteger(price) || duration <= 0 || price <= 0) {
        return { error: 'Тривалість та ціна мають бути цілими числами більше 0!' };
    }
    if (body.image !== undefined && typeof body.image !== 'string') {
        return { error: 'Поле image має бути рядком' };
    }
    return { tour: { country, duration, price, image: body.image } };
}

// ---------- Допоміжні функції ----------

function setCors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on('data', (chunk) => {
            size += chunk.length;
            if (size > MAX_BODY_SIZE) {
                reject({ status: 413, message: 'Файл занадто великий (максимум 10 MB)' });
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null'));
            } catch (e) {
                reject({ status: 400, message: 'Некоректний JSON' });
            }
        });
        req.on('error', () => reject({ status: 400, message: 'Помилка читання запиту' }));
    });
}

// ---------- API: /api/tours ----------

async function handleApi(req, res, id, query) {
    const method = req.method;

    // GET /api/tours — список з пошуком і сортуванням
    //   ?search=ісп        — пошук за назвою країни (без урахування регістру)
    //   ?sort=price_desc   — від найдорожчих (за замовчуванням id_asc — за id)
    if (method === 'GET' && id === null) {
        const search = (query.get('search') || '').trim().toLowerCase();
        const sort = query.get('sort') || 'id_asc';

        if (sort !== 'id_asc' && sort !== 'price_desc') {
            return sendJson(res, 400, { error: "Параметр sort має бути 'id_asc' або 'price_desc'" });
        }

        // filter() повертає новий масив, тому sort() не змінює db.tours
        const result = db.tours.filter((t) => t.country.toLowerCase().includes(search));
        if (sort === 'price_desc') {
            result.sort((a, b) => b.price - a.price || a.id - b.id);
        } else {
            result.sort((a, b) => a.id - b.id);
        }
        return sendJson(res, 200, result);
    }

    // GET /api/tours/:id — одна путівка
    if (method === 'GET') {
        const tour = db.tours.find((t) => t.id === id);
        return tour ? sendJson(res, 200, tour) : sendJson(res, 404, { error: 'Путівку не знайдено' });
    }

    // POST /api/tours — створення
    if (method === 'POST' && id === null) {
        const result = validateTour(await readJsonBody(req));
        if (result.error) return sendJson(res, 400, { error: result.error });

        const tour = Object.assign({ id: db.nextId, image: '' }, result.tour);
        if (tour.image === undefined) tour.image = '';
        db.nextId += 1;
        db.tours.push(tour);
        saveData(db);

        res.setHeader('Location', '/api/tours/' + tour.id);
        return sendJson(res, 201, tour);
    }

    // PUT /api/tours/:id — оновлення
    if (method === 'PUT' && id !== null) {
        const index = db.tours.findIndex((t) => t.id === id);
        if (index === -1) return sendJson(res, 404, { error: 'Путівку не знайдено' });

        const result = validateTour(await readJsonBody(req));
        if (result.error) return sendJson(res, 400, { error: result.error });

        const old = db.tours[index];
        const updated = {
            id: old.id,
            country: result.tour.country,
            duration: result.tour.duration,
            price: result.tour.price,
            image: result.tour.image !== undefined ? result.tour.image : old.image
        };
        db.tours[index] = updated;
        saveData(db);
        return sendJson(res, 200, updated);
    }

    // DELETE /api/tours/:id — видалення
    if (method === 'DELETE' && id !== null) {
        const index = db.tours.findIndex((t) => t.id === id);
        if (index === -1) return sendJson(res, 404, { error: 'Путівку не знайдено' });

        db.tours.splice(index, 1);
        saveData(db);
        res.writeHead(204);
        return res.end();
    }

    res.setHeader('Allow', 'GET, POST, PUT, DELETE, OPTIONS');
    return sendJson(res, 405, { error: 'Метод не підтримується' });
}

// ---------- Статичні файли (index.html, css/, js/) ----------

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function serveStatic(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendJson(res, 405, { error: 'Метод не підтримується' });
    }
    if (pathname === '/') pathname = '/index.html';

    // віддаємо лише index.html та вміст css/ і js/ (server.js і data/ закриті)
    const allowed = pathname === '/index.html' || pathname.startsWith('/css/') || pathname.startsWith('/js/');
    const filePath = path.normalize(path.join(__dirname, pathname));
    if (!allowed || !filePath.startsWith(__dirname + path.sep)) {
        return sendJson(res, 404, { error: 'Не знайдено' });
    }

    fs.readFile(filePath, (err, content) => {
        if (err) return sendJson(res, 404, { error: 'Не знайдено' });
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
        res.end(req.method === 'HEAD' ? undefined : content);
    });
}

// ---------- Сервер ----------

const server = http.createServer(async (req, res) => {
    setCors(res);

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    let pathname;
    let query;
    try {
        const parsedUrl = new URL(req.url, 'http://localhost');
        pathname = decodeURIComponent(parsedUrl.pathname);
        query = parsedUrl.searchParams;
    } catch (e) {
        return sendJson(res, 400, { error: 'Некоректний URL' });
    }

    const match = pathname.match(/^\/api\/tours(?:\/(\d+))?\/?$/);
    if (match) {
        try {
            await handleApi(req, res, match[1] !== undefined ? Number(match[1]) : null, query);
        } catch (e) {
            if (e && e.status) {
                sendJson(res, e.status, { error: e.message });
            } else {
                console.error(e);
                sendJson(res, 500, { error: 'Внутрішня помилка сервера' });
            }
        }
        return;
    }

    serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
    console.log('Сервер запущено: http://localhost:' + PORT);
    console.log('API: http://localhost:' + PORT + '/api/tours');
});
