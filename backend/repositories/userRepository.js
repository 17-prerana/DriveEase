const crypto = require('node:crypto');
const { getDb } = require('../config/db');

function mapUser(row, includePassword = false) {
  if (!row) return null;
  const user = { _id: row.id, id: row.id, name: row.name, email: row.email, role: row.role, createdAt: row.created_at, updatedAt: row.updated_at };
  if (includePassword) user.password = row.password;
  return user;
}

async function findUserByEmail(email, includePassword = false) {
  const db = await getDb();
  const result = await db.execute({ sql: 'SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = ? LIMIT 1', args: [email] });
  return mapUser(result.rows[0], includePassword);
}

async function findUserById(id) {
  const db = await getDb();
  const result = await db.execute({ sql: 'SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1', args: [id] });
  return mapUser(result.rows[0]);
}

async function createUser({ name, email, password, role = 'customer' }) {
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.execute({ sql: 'INSERT INTO users (id, name, email, password, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', args: [id, name, email, password, role, now, now] });
  return findUserById(id);
}

async function countUsers() {
  const db = await getDb();
  const result = await db.execute('SELECT COUNT(*) AS count FROM users');
  return Number(result.rows[0].count);
}

async function upsertAdmin({ email, name, password }) {
  const existing = await findUserByEmail(email, true);
  if (existing) {
    const db = await getDb();
    await db.execute({ sql: 'UPDATE users SET name = ?, password = ?, role = ?, updated_at = ? WHERE id = ?', args: [name, password, 'admin', new Date().toISOString(), existing._id] });
    return findUserById(existing._id);
  }
  return createUser({ name, email, password, role: 'admin' });
}

module.exports = { findUserByEmail, findUserById, createUser, countUsers, upsertAdmin };
