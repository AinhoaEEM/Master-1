import { pool } from '../config/db.js'

export async function listerDeSerie(serieId) {
  const [rows] = await pool.query(
    'SELECT id, saison, numero, titre FROM episode WHERE serie_id = ? ORDER BY saison, numero',
    [serieId]
  )
  return rows
}

export async function trouverAvecSerie(id) {
  const [[episode]] = await pool.query(
    `SELECT e.id, e.serie_id, e.saison, e.numero, e.titre, s.titre AS serie_titre
     FROM episode e
     JOIN serie s ON s.id = e.serie_id
     WHERE e.id = ?`,
    [id]
  )
  return episode ?? null
}

export async function audios(episodeId) {
  const [rows] = await pool.query(
    'SELECT langue, url_video FROM audio WHERE episode_id = ?',
    [episodeId]
  )
  return rows
}

export async function sousTitres(episodeId) {
  const [rows] = await pool.query(
    'SELECT langue, url_vtt FROM sous_titre WHERE episode_id = ?',
    [episodeId]
  )
  return rows
}

// La durée est renseignée la première fois que quelqu'un regarde l'épisode
export async function memoriserDuree(episodeId, duree) {
  await pool.query(
    'UPDATE episode SET duree_secondes = ? WHERE id = ? AND duree_secondes IS NULL',
    [duree, episodeId]
  )
}
