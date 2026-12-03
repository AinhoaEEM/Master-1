import { pool } from '../config/db.js'

export async function enregistrerGoogle({ googleId, email, nom, photo }) {
  await pool.query(
    `INSERT INTO utilisateur (google_id, email, nom, photo)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE email = VALUES(email), nom = VALUES(nom), photo = VALUES(photo)`,
    [googleId, email, nom ?? null, photo ?? null]
  )
  const [[u]] = await pool.query(
    'SELECT id, nom, email, photo FROM utilisateur WHERE google_id = ?',
    [googleId]
  )
  return u
}

export async function trouverParId(id) {
  const [[u]] = await pool.query(
    'SELECT id, nom, email, photo FROM utilisateur WHERE id = ?',
    [id]
  )
  return u ?? null
}

export async function trouverParEmails(emails) {
  const [rows] = await pool.query('SELECT id FROM utilisateur WHERE LOWER(email) IN (?)', [emails])
  return rows
}
