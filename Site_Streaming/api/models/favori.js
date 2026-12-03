import { pool } from '../config/db.js'

export async function listerDe(utilisateurId) {
  const [rows] = await pool.query(
    `SELECT s.id, s.titre, s.affiche, s.nombre_saisons,
            (SELECT COUNT(*) FROM episode e WHERE e.serie_id = s.id) AS nombre_episodes
     FROM favori f
     JOIN serie s ON s.id = f.serie_id
     WHERE f.utilisateur_id = ?
     ORDER BY s.titre`,
    [utilisateurId]
  )
  return rows
}

export async function ajouter(utilisateurId, serieId) {
  await pool.query(
    'INSERT IGNORE INTO favori (utilisateur_id, serie_id) VALUES (?, ?)',
    [utilisateurId, serieId]
  )
}

export async function retirer(utilisateurId, serieId) {
  await pool.query(
    'DELETE FROM favori WHERE utilisateur_id = ? AND serie_id = ?',
    [utilisateurId, serieId]
  )
}
