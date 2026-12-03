import * as Favori from '../models/favori.js'
import * as Serie from '../models/serie.js'

export async function lister(req, res) {
  res.json(await Favori.listerDe(req.utilisateurId))
}

export async function ajouter(req, res) {
  const serie = await Serie.trouver(Number(req.params.serieId))
  if (!serie) return res.status(404).json({ erreur: 'Série introuvable' })
  await Favori.ajouter(req.utilisateurId, serie.id)
  res.json({ ok: true })
}

export async function retirer(req, res) {
  await Favori.retirer(req.utilisateurId, Number(req.params.serieId))
  res.json({ ok: true })
}
