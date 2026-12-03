import { pool } from '../config/db.js'

export async function lister() {
  const [rows] = await pool.query(
    'SELECT id, titre, affiche, banniere, pays_origine FROM serie ORDER BY titre'
  )
  return rows
}

export async function top() {
  const [rows] = await pool.query(
    `SELECT id, titre, affiche, banniere
     FROM serie
     WHERE rang_top IS NOT NULL
     ORDER BY rang_top
     LIMIT 3`
  )
  return rows
}

export async function trouver(id) {
  const [[serie]] = await pool.query('SELECT * FROM serie WHERE id = ?', [id])
  return serie ?? null
}

export async function acteurs(serieId) {
  const [rows] = await pool.query(
    `SELECT a.id, a.nom
     FROM acteur a
     JOIN serie_acteur sa ON sa.acteur_id = a.id
     WHERE sa.serie_id = ?
     ORDER BY a.nom`,
    [serieId]
  )
  return rows
}
