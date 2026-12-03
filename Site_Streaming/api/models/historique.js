import { pool } from '../config/db.js'

export async function listerDe(utilisateurId) {
  const [rows] = await pool.query(
    `SELECT h.episode_id, h.position_secondes, h.date_visionnage,
            e.saison, e.numero, e.titre AS episode_titre, e.duree_secondes,
            s.id AS serie_id, s.titre, s.affiche
     FROM historique h
     JOIN episode e ON e.id = h.episode_id
     JOIN serie s ON s.id = e.serie_id
     WHERE h.utilisateur_id = ?
     ORDER BY h.date_visionnage DESC`,
    [utilisateurId]
  )
  return rows
}

export async function positionDe(utilisateurId, episodeId) {
  const [[h]] = await pool.query(
    'SELECT position_secondes FROM historique WHERE utilisateur_id = ? AND episode_id = ?',
    [utilisateurId, episodeId]
  )
  return h?.position_secondes ?? 0
}

export async function enregistrer(utilisateurId, episodeId, position) {
  await pool.query(
    `INSERT INTO historique (utilisateur_id, episode_id, position_secondes)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE position_secondes = VALUES(position_secondes),
                             date_visionnage = CURRENT_TIMESTAMP`,
    [utilisateurId, episodeId, position]
  )
}

export async function supprimer(utilisateurId, episodeId) {
  await pool.query(
    'DELETE FROM historique WHERE utilisateur_id = ? AND episode_id = ?',
    [utilisateurId, episodeId]
  )
}

export async function viderTout(utilisateurId) {
  await pool.query('DELETE FROM historique WHERE utilisateur_id = ?', [utilisateurId])
}
