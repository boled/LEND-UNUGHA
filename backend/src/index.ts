// FIX: `createMiddleware` is imported from `hono/factory` in recent Hono versions.
import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { cors } from 'hono/cors';

// FIX: Add minimal type definitions for Cloudflare D1 to resolve the D1Database type error.
// In a production environment, these types should be provided by installing `@cloudflare/workers-types`.
interface D1Result<T = unknown> {
  results?: T;
  success: boolean;
  meta: unknown;
}
interface D1PreparedStatement {
  bind(...values: any[]): D1PreparedStatement;
  first<T = Record<string, any>>(): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = unknown>(): Promise<D1Result<T[]>>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

// Types to be shared between frontend and backend
enum AssetType {
  Room = 'Ruangan',
  Vehicle = 'Kendaraan',
}

enum BookingStatus {
  Pending = 'Menunggu',
  Approved = 'Disetujui',
  Rejected = 'Ditolak',
  Finished = 'Selesai',
}

// Environment Bindings and App Context
type Bindings = {
  DB: D1Database;
};

type AppContext = {
    Bindings: Bindings;
    Variables: {
        user?: any; // Will hold the authenticated user object
    }
}

const app = new Hono<AppContext>();

// --- Middleware ---

// Auth Middleware: Checks for X-User-Id header and sets user in context
app.use('/api/*', async (c, next) => {
    // Allow fetching user list for the login page and a specific user by ID without auth
    const path = c.req.path;
    const method = c.req.method;

    if (
        (method === 'GET' && (path === '/api/users' || path.startsWith('/api/users/'))) ||
        (method === 'POST' && path === '/api/register') ||
        (method === 'GET' && path === '/api/units') // Allow fetching units for registration form
    ) {
        return await next();
    }
    
    const userId = c.req.header('X-User-Id');
    if (!userId) {
        return c.json({ message: 'Unauthorized: User ID header is missing.' }, 401);
    }

    try {
        const user = await c.env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
        if (!user) {
            return c.json({ message: 'Unauthorized: Invalid user.' }, 401);
        }
        c.set('user', user);
    } catch (e) {
        console.error("Auth middleware error:", e);
        return c.json({ message: 'Internal Server Error during authentication' }, 500);
    }
    
    await next();
});


// Admin-only Middleware: Checks if the user in context is an admin
const adminOnly = createMiddleware<AppContext>(async (c, next) => {
    const user = c.get('user');
    if (!user || user.role !== 'Admin') {
        return c.json({ message: 'Forbidden: Admin access required.' }, 403);
    }
    await next();
});


// --- Helper Functions ---
const generateId = (prefix: string) => `${prefix}-${Date.now()}${Math.random().toString(36).substring(2, 6)}`;


// --- WhatsApp Notification Logic ---
async function sendWhatsappNotification(c: any, phoneNumber: string, message: string): Promise<void> {
    const settingsResponse = await c.env.DB.prepare(
        "SELECT key, value FROM settings WHERE key LIKE 'whatsapp_%'"
    ).all();
    const settingsList = settingsResponse.results || [];

    const settings: Record<string, any> = settingsList.reduce((acc: any, { key, value }: { key: string, value: string }) => {
        const normalizedKey = key.replace('whatsapp_', '');
        acc[normalizedKey] = value;
        return acc;
    }, {});
    
    const isEnabled = settings.enabled === 'true' || settings.enabled === true;

    if (!isEnabled) {
        console.log('WhatsApp notification is disabled in settings. Skipping.');
        return;
    }

    const { apiEndpoint, sessionName, token } = settings;
    if (!apiEndpoint || !sessionName) {
        console.error('WhatsApp settings (endpoint, session) are incomplete.');
        return;
    }

    const endpoint = `${apiEndpoint}/api/sessions/${sessionName}/messages`;
    const payload = {
        chatId: `${phoneNumber}@c.us`,
        message: message,
    };
    
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) {
        headers['X-Api-Key'] = token;
    }

    try {
        console.log(`Sending WhatsApp message to ${phoneNumber}...`);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`WAHA API Error ${response.status}: ${errorBody}`);
        }
        console.log('WhatsApp message sent successfully.');
    } catch (error) {
        console.error('Failed to send WhatsApp message:', error);
    }
}


// --- API Routes ---

const api = new Hono<AppContext>();

// --- Registration ---
api.post('/register', async (c) => {
    try {
        const body = await c.req.json();
        const { name, email, phoneNumber, role, unitId } = body;

        // Backend Validation
        if (!name || !email || !phoneNumber || !role || !unitId) {
            return c.json({ message: 'Semua kolom wajib diisi.' }, 400);
        }
        if (role !== 'Mahasiswa' && role !== 'Dosen') {
            return c.json({ message: 'Peran tidak valid.' }, 400);
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
             return c.json({ message: 'Format email tidak valid.' }, 400);
        }
         if (!/^\d{10,15}$/.test(phoneNumber)) {
            return c.json({ message: 'Format nomor telepon tidak valid.' }, 400);
        }

        // Check for existing email
        const existingUser = await c.env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
        if (existingUser) {
            return c.json({ message: 'Email sudah terdaftar.' }, 409); // 409 Conflict
        }

        // Create user
        const newUser = {
            id: generateId('user'),
            name,
            email,
            phoneNumber,
            role,
            unitId,
            avatarUrl: `https://i.pravatar.cc/150?u=${generateId('avatar')}`
        };

        await c.env.DB.prepare(
            `INSERT INTO users (id, name, email, phoneNumber, role, unitId, avatarUrl) VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(
            newUser.id, newUser.name, newUser.email, newUser.phoneNumber,
            newUser.role, newUser.unitId, newUser.avatarUrl
        ).run();
        
        return c.json({ message: 'Registrasi berhasil!' }, 201);
    } catch (e) {
        console.error("Registration error:", e);
        return c.json({ message: 'Terjadi kesalahan pada server.' }, 500);
    }
});


// --- Dashboard Stats ---
api.get('/dashboard-stats', async (c) => {
    const totalStmt = c.env.DB.prepare("SELECT COUNT(*) as count FROM bookings");
    const approvedStmt = c.env.DB.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = ?").bind(BookingStatus.Approved);
    const pendingStmt = c.env.DB.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = ?").bind(BookingStatus.Pending);

    try {
        const [totalResult, approvedResult, pendingResult] = await c.env.DB.batch([
            totalStmt,
            approvedStmt,
            pendingStmt
        ]);

        const stats = {
            totalBookings: (totalResult?.results?.[0]?.count as number) || 0,
            approvedBookings: (approvedResult?.results?.[0]?.count as number) || 0,
            pendingBookings: (pendingResult?.results?.[0]?.count as number) || 0,
        };

        return c.json(stats);
    } catch (e) {
        console.error("Failed to fetch dashboard stats:", e);
        return c.json({ message: "Failed to fetch stats" }, 500);
    }
});


// --- Assets ---
api.get('/assets', async (c) => {
    const roomsStmt = c.env.DB.prepare("SELECT * FROM rooms");
    const vehiclesStmt = c.env.DB.prepare("SELECT * FROM vehicles");
    
    const batchResult = await c.env.DB.batch([roomsStmt, vehiclesStmt]);
    const rooms = (batchResult[0]?.results as any[]) || [];
    const vehicles = (batchResult[1]?.results as any[]) || [];

    const assets = [
        ...rooms.map((r: any) => ({ ...r, type: AssetType.Room })),
        ...vehicles.map((v: any) => ({ ...v, type: AssetType.Vehicle }))
    ];
    return c.json(assets);
});

// --- Bookings ---
api.get('/bookings', async (c) => {
    const user = c.get('user');
    let query: D1PreparedStatement;

    const baseQuery = `
        SELECT b.*, u.name as userName, u.phoneNumber as userPhoneNumber,
               CASE
                   WHEN b.assetType = 'Ruangan' THEN r.name
                   WHEN b.assetType = 'Kendaraan' THEN v.name
               END as assetName
        FROM bookings b
        JOIN users u ON b.userId = u.id
        LEFT JOIN rooms r ON b.assetId = r.id AND b.assetType = 'Ruangan'
        LEFT JOIN vehicles v ON b.assetId = v.id AND b.assetType = 'Kendaraan'
    `;

    if (user && user.role === 'Admin') {
        query = c.env.DB.prepare(`${baseQuery} ORDER BY b.startDate DESC`);
    } else {
        query = c.env.DB.prepare(`${baseQuery} WHERE b.userId = ? ORDER BY b.startDate DESC`).bind(user.id);
    }

    const { results } = await query.all();
    return c.json(results || []);
});


api.post('/bookings', async (c) => {
    const body = await c.req.json();
    const user = c.get('user');

    if (body.userId !== user.id) {
         return c.json({ message: "Forbidden: You can only create bookings for yourself." }, 403);
    }

    const newBooking = {
        id: generateId('booking'),
        status: BookingStatus.Pending,
        ...body,
    };
    await c.env.DB.prepare(
        `INSERT INTO bookings (id, assetId, assetType, userId, startDate, endDate, startTime, endTime, purpose, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
        newBooking.id, newBooking.assetId, newBooking.assetType, newBooking.userId,
        newBooking.startDate, newBooking.endDate, newBooking.startTime, newBooking.endTime,
        newBooking.purpose, newBooking.status
    ).run();

     const created = await c.env.DB.prepare("SELECT * FROM bookings WHERE id = ?").bind(newBooking.id).first();
    return c.json(created, 201);
});

api.put('/bookings/:id/status', adminOnly, async (c) => {
    const { id } = c.req.param();
    const { status } = await c.req.json();

    if (!Object.values(BookingStatus).includes(status)) {
        return c.json({ message: 'Invalid status value' }, 400);
    }
    
    await c.env.DB.prepare("UPDATE bookings SET status = ? WHERE id = ?").bind(status, id).run();
    
    const { results } = await c.env.DB.prepare(
       `SELECT b.*, u.phoneNumber, u.name as userName,
               CASE 
                   WHEN b.assetType = 'Ruangan' THEN r.name 
                   ELSE v.name 
               END as assetName 
        FROM bookings b 
        JOIN users u ON b.userId = u.id
        LEFT JOIN rooms r ON b.assetId = r.id AND b.assetType = 'Ruangan'
        LEFT JOIN vehicles v ON b.assetId = v.id AND b.assetType = 'Kendaraan'
        WHERE b.id = ?`
    ).bind(id).all();
    
    const updatedBooking = (results ? results[0] : null) as any;

    if (updatedBooking && (status === BookingStatus.Approved || status === BookingStatus.Rejected)) {
        const message = `Pemberitahuan: Peminjaman '${updatedBooking.assetName}' Anda telah ${status}.`;
        await sendWhatsappNotification(c, updatedBooking.phoneNumber, message);
    }

    return c.json(updatedBooking);
});

// --- User by ID for login ---
api.get('/users/:id', async (c) => {
    const { id } = c.req.param();
    const user = await c.env.DB.prepare(
        `SELECT u.*, un.name as unitName 
         FROM users u 
         LEFT JOIN units un ON u.unitId = un.id 
         WHERE u.id = ?`
    ).bind(id).first();

    if (!user) {
        return c.json({ message: 'User not found' }, 404);
    }
    return c.json(user);
});


// --- Generic CRUD for Simple Tables ---
const createCrudEndpoints = (resource: string, tableName: string) => {
    // GET all
    api.get(`/${resource}`, async (c) => {
        let query = `SELECT * FROM ${tableName}`;
        if (tableName === 'users') {
            query = `SELECT u.*, un.name as unitName FROM users u LEFT JOIN units un ON u.unitId = un.id`;
        }
        const { results } = await c.env.DB.prepare(query).all();
        return c.json(results || []);
    });

    // POST create - Admin only
    api.post(`/${resource}`, adminOnly, async (c) => {
        const body = await c.req.json();
        const id = generateId(resource.slice(0, -1));
        const newItem: Record<string, any> = { id, ...body };
        const keys = Object.keys(newItem);
        const placeholders = keys.map(() => '?').join(', ');
        const values = Object.values(newItem);

        await c.env.DB.prepare(`INSERT INTO ${tableName} (${keys.join(', ')}) VALUES (${placeholders})`).bind(...values).run();
        
        let result = newItem;
         if (tableName === 'users' && newItem.unitId) {
            const unit = await c.env.DB.prepare(`SELECT name FROM units WHERE id = ?`).bind(newItem.unitId).first();
            if (unit) result.unitName = unit.name;
        }

        return c.json(result, 201);
    });
    
    // PUT update - Admin only
    api.put(`/${resource}/:id`, adminOnly, async (c) => {
        const { id } = c.req.param();
        const body = await c.req.json();
        const keys = Object.keys(body);
        const setClause = keys.map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(body), id];
        
        await c.env.DB.prepare(`UPDATE ${tableName} SET ${setClause} WHERE id = ?`).bind(...values).run();
        
        const updatedItemResult = await c.env.DB.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).bind(id).first();
        
        return c.json(updatedItemResult);
    });

    // DELETE - Admin only
    api.delete(`/${resource}/:id`, adminOnly, async (c) => {
        const { id } = c.req.param();
        
         if (tableName === 'units') {
            const userCheck = await c.env.DB.prepare(`SELECT COUNT(*) as count FROM users WHERE unitId = ?`).bind(id).first();
            if (userCheck && (userCheck.count as number) > 0) {
                 return c.json({ success: false, message: "Unit tidak dapat dihapus karena masih terhubung dengan pengguna." }, 400);
            }
        }

        const { success } = await c.env.DB.prepare(`DELETE FROM ${tableName} WHERE id = ?`).bind(id).run();
        if (success) {
            return c.json({ success: true });
        }
        return c.json({ success: false, message: `${resource} not found`}, 404);
    });
};

createCrudEndpoints('users', 'users');
createCrudEndpoints('units', 'units');
createCrudEndpoints('rooms', 'rooms');
createCrudEndpoints('vehicles', 'vehicles');
createCrudEndpoints('rules', 'rules');

// --- Settings (Admin Only) ---
api.get('/settings/whatsapp', adminOnly, async (c) => {
    const { results } = await c.env.DB.prepare(
        "SELECT key, value FROM settings WHERE key LIKE 'whatsapp_%'"
    ).all();
    
    const settings = (results || []).reduce((acc: any, { key, value }: { key: string, value: string }) => {
        const normalizedKey = key.replace('whatsapp_', '');
        acc[normalizedKey] = value === 'true' ? true : value === 'false' ? false : value;
        return acc;
    }, {});

    return c.json(settings);
});

api.post('/settings/whatsapp', adminOnly, async (c) => {
    const settings = await c.req.json();
    const stmts = Object.entries(settings).map(([key, value]) => 
        c.env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
                 .bind(`whatsapp_${key}`, String(value))
    );
    await c.env.DB.batch(stmts);
    return c.json({ success: true });
});


// Mount the API router
app.route('/api', api);

export default app;