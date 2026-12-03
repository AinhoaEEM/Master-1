import { pool } from '../config/db.js'

export async function creer({ code, hoteId, episodeId }) {
  const [r] = await pool.query(
    'INSERT INTO salon (code, hote_id, episode_id) VALUES (?, ?, ?)',
    [code, hoteId, episodeId]
  )
  return r.insertId
}

// Séance ouverte depuis moins de 12 h
export async function trouverActif(code) {
  const [[salon]] = await pool.query(
    `SELECT sa.id, sa.code, sa.hote_id, sa.episode_id,
            e.serie_id, s.titre AS serie_titre,
            h.nom AS hote_nom, h.email AS hote_email
     FROM salon sa
     JOIN episode e ON e.id = sa.episode_id
     JOIN serie s ON s.id = e.serie_id
     JOIN utilisateur h ON h.id = sa.hote_id
     WHERE sa.code = ? AND sa.ferme = 0 AND sa.cree_le > NOW() - INTERVAL 12 HOUR`,
    [String(code)]
  )
  return salon ?? null
}

export async function estInvite(salonId, email) {
  const [[invite]] = await pool.query(
    'SELECT 1 AS ok FROM salon_invitation WHERE salon_id = ? AND email = ?',
    [salonId, email]
  )
  return Boolean(invite)
}

export async function ajouterInvitations(salonId, emails) {
  for (const mail of emails) {
    await pool.query('INSERT IGNORE INTO salon_invitation (salon_id, email) VALUES (?, ?)', [salonId, mail])
  }
}

export async function invitationsPour(email) {
  const [rows] = await pool.query(
    `SELECT sa.code, h.nom AS hote_nom, h.email AS hote_email, s.id AS serie_id, s.titre AS serie_titre
     FROM salon_invitation i
     JOIN salon sa ON sa.id = i.salon_id
     JOIN utilisateur h ON h.id = sa.hote_id
     JOIN episode e ON e.id = sa.episode_id
     JOIN serie s ON s.id = e.serie_id
     WHERE i.email = ? AND sa.ferme = 0 AND sa.cree_le > NOW() - INTERVAL 12 HOUR
     ORDER BY sa.cree_le DESC`,
    [email]
  )
  return rows
}

export async function fermer(salonId) {
  await pool.query('UPDATE salon SET ferme = 1 WHERE id = ?', [salonId])
}

export async function changerEpisode(code, episodeId) {
  await pool.query('UPDATE salon SET episode_id = ? WHERE code = ?', [episodeId, code])
}

// Le nouvel épisode doit appartenir à la même série que la séance
export async function episodeDeLaSerie(code, episodeId) {
  const [[ok]] = await pool.query(
    `SELECT e.id
     FROM salon sa
     JOIN episode actuel ON actuel.id = sa.episode_id
     JOIN episode e ON e.serie_id = actuel.serie_id
     WHERE sa.code = ? AND e.id = ?`,
    [code, episodeId]
  )
  return Boolean(ok)
}
