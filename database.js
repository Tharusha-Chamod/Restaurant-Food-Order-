const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'restaurant.db');
const dataDir = path.join(__dirname, 'data');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

let db;

async function initDatabase() {
    const SQL = await initSqlJs();

    let fileBuffer = null;
    if (fs.existsSync(dbPath)) {
        fileBuffer = fs.readFileSync(dbPath);
    }

    db = new SQL.Database(fileBuffer);

    db.run(`
        CREATE TABLE IF NOT EXISTS menu (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            image TEXT,
            available INTEGER DEFAULT 1
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            table_number INTEGER NOT NULL,
            items TEXT NOT NULL,
            subtotal REAL NOT NULL,
            service_charge REAL NOT NULL,
            tax REAL NOT NULL,
            total REAL NOT NULL,
            status TEXT DEFAULT 'pending',
            payment_status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS admin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    const menuCount = db.exec("SELECT COUNT(*) as count FROM menu")[0]?.values[0][0] || 0;
    if (menuCount === 0) {
        const menuItems = [
            { name: 'Dim Sum Platter', category: 'starters', price: 12.99, image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400' },
            { name: 'Spring Rolls (6pc)', category: 'starters', price: 7.99, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
            { name: 'Wonton Soup', category: 'starters', price: 5.99, image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400' },
            { name: 'Peking Ravioli', category: 'starters', price: 9.99, image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400' },
            { name: 'Peking Duck (Full)', category: 'main', price: 45.99, image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=400' },
            { name: 'Kung Pao Chicken', category: 'main', price: 18.99, image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400' },
            { name: 'Sweet & Sour Pork', category: 'main', price: 16.99, image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400' },
            { name: 'Mapo Tofu', category: 'main', price: 14.99, image: 'https://images.unsplash.com/photo-1582576163090-09d3b6f8a969?w=400' },
            { name: 'Beef with Broccoli', category: 'main', price: 19.99, image: 'https://images.unsplash.com/photo-1603073163308-9654c3fb70b5?w=400' },
            { name: 'Jasmine Tea (Pot)', category: 'drinks', price: 4.99, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400' },
            { name: 'Lychee Martini', category: 'drinks', price: 12.99, image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400' },
            { name: 'Chrysanthemum Tea', category: 'drinks', price: 3.99, image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400' },
            { name: 'Sparkling Water', category: 'drinks', price: 2.99, image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400' },
            { name: 'Mango Pudding', category: 'desserts', price: 6.99, image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400' },
            { name: 'Sesame Balls', category: 'desserts', price: 5.99, image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400' },
            { name: 'Fried Ice Cream', category: 'desserts', price: 7.99, image: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400' },
            { name: 'Imperial Feast', category: 'specials', price: 89.99, image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400' },
            { name: 'Lotus Garden Special', category: 'specials', price: 65.99, image: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=400' }
        ];

        const stmt = db.prepare("INSERT INTO menu (name, category, price, image) VALUES (?, ?, ?, ?)");
        for (const item of menuItems) {
            stmt.run([item.name, item.category, item.price, item.image]);
        }
        stmt.free();
    }

    const adminCount = db.exec("SELECT COUNT(*) as count FROM admin")[0]?.values[0][0] || 0;
    if (adminCount === 0) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        db.run("INSERT INTO admin (username, password) VALUES (?, ?)", ['admin', hashedPassword]);
    }

    saveDatabase();
    console.log('Database initialized successfully');
}

function saveDatabase() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
}

function getAllMenu() {
    const result = db.exec("SELECT * FROM menu WHERE available = 1");
    return resultToObjects(result);
}

function getMenuByCategory(category) {
    const stmt = db.prepare("SELECT * FROM menu WHERE available = 1 AND category = ?");
    stmt.bind([category]);
    const results = [];
    while (stmt.step()) {
        const obj = stmt.getAsObject();
        obj.id = parseInt(obj.id);
        results.push(obj);
    }
    stmt.free();
    return results;
}

function getMenuItem(id) {
    const stmt = db.prepare("SELECT * FROM menu WHERE id = ?");
    stmt.bind([parseInt(id)]);
    let result = null;
    if (stmt.step()) {
        result = stmt.getAsObject();
        result.id = parseInt(result.id);
    }
    stmt.free();
    return result;
}

function createOrder(order) {
    db.run(`
        INSERT INTO orders (customer_name, table_number, items, subtotal, service_charge, tax, total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [order.customer_name, order.table_number, order.items, order.subtotal, order.service_charge, order.tax, order.total]);

    const result = db.exec("SELECT last_insert_rowid() as id");
    const id = result[0].values[0][0];
    saveDatabase();
    return id;
}

function getOrder(id) {
    const stmt = db.prepare("SELECT * FROM orders WHERE id = ?");
    stmt.bind([parseInt(id)]);
    let result = null;
    if (stmt.step()) {
        result = stmt.getAsObject();
        result.id = parseInt(result.id);
    }
    stmt.free();
    return result;
}

function getAllOrders(status) {
    let query = "SELECT * FROM orders";
    let params = [];

    if (status) {
        if (status === 'active') {
            query += " WHERE status != 'completed'";
        } else {
            query += " WHERE status = ?";
            params.push(status);
        }
    }

    query += " ORDER BY created_at DESC";

    if (params.length > 0) {
        const stmt = db.prepare(query);
        stmt.bind(params);
        const results = [];
        while (stmt.step()) {
            const obj = stmt.getAsObject();
            obj.id = parseInt(obj.id);
            results.push(obj);
        }
        stmt.free();
        return results;
    }

    const result = db.exec(query);
    return resultToObjects(result);
}

function updateOrder(id, updates) {
    const setClauses = [];
    const params = [];

    if (updates.status) {
        setClauses.push('status = ?');
        params.push(updates.status);
    }
    if (updates.payment_status) {
        setClauses.push('payment_status = ?');
        params.push(updates.payment_status);
    }

    if (setClauses.length === 0) return false;

    params.push(parseInt(id));
    db.run(`UPDATE orders SET ${setClauses.join(', ')} WHERE id = ?`, params);
    saveDatabase();
    return true;
}

function completeOrder(id) {
    db.run("UPDATE orders SET status = 'completed' WHERE id = ?", [parseInt(id)]);
    saveDatabase();
}

function getStats() {
    const today = new Date().toISOString().split('T')[0];
    
    const todayResult = db.exec(`
        SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as revenue 
        FROM orders 
        WHERE date(created_at) = '${today}'
    `);
    
    const pendingResult = db.exec("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'");

    const todayOrders = todayResult[0]?.values[0] || [0, 0];
    const pendingOrders = pendingResult[0]?.values[0][0] || 0;
    const revenue = todayOrders[1] || 0;
    const count = todayOrders[0] || 0;
    const avgOrder = count > 0 ? revenue / count : 0;

    return {
        todayOrders: count,
        todayRevenue: revenue,
        pendingOrders: pendingOrders,
        avgOrderValue: avgOrder
    };
}

function getAdmin(username) {
    const stmt = db.prepare("SELECT * FROM admin WHERE username = ?");
    stmt.bind([username]);
    let result = null;
    if (stmt.step()) {
        result = stmt.getAsObject();
    }
    stmt.free();
    return result;
}

function resultToObjects(result) {
    if (!result || result.length === 0) return [];
    
    const columns = result[0].columns;
    return result[0].values.map(row => {
        const obj = {};
        columns.forEach((col, i) => {
            obj[col] = row[i];
        });
        // Ensure id is a number
        if (obj.id !== undefined) {
            obj.id = parseInt(obj.id);
        }
        return obj;
    });
}

module.exports = {
    initDatabase,
    getAllMenu,
    getMenuByCategory,
    getMenuItem,
    createOrder,
    getOrder,
    getAllOrders,
    updateOrder,
    completeOrder,
    getStats,
    getAdmin
};
