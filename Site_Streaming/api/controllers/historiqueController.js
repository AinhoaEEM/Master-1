import * as Historique from '../models/historique.js'
import * as Episode from '../models/episode.js'

export async function lister(req, res) {
  res.json(await Historique.listerDe(req.utilisateurId))
}

export async function enregistrer(req, res) {
  const episodeId = Number(req.params.episodeId)
  const position = Math.max(0, Math.floor(Number(req.body.position_secondes) || 0))
  const duree = Math.floor(Number(req.body.duree_secondes) || 0)

  const episode = await Episode.trouverAvecSerie(episodeId)
  if (!episode) return res.status(404).json({ erreur: 'Épisode introuvable' })

  await Historique.enregistrer(req.utilisateurId, episodeId, position)
  if (duree > 0) await Episode.memoriserDuree(episodeId, duree)
  res.json({ ok: true })
}

export async function supprimer(req, res) {
  await Historique.supprimer(req.utilisateurId, Number(req.params.episodeId))
  res.json({ ok: true })
}

export async function vider(req, res) {
  await Historique.viderTout(req.utilisateurId)
  res.json({ ok: true })
}
