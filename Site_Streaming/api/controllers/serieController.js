import * as Serie from '../models/serie.js'
import * as Episode from '../models/episode.js'

export async function lister(req, res) {
  res.json(await Serie.lister())
}

export async function top(req, res) {
  res.json(await Serie.top())
}

export async function detail(req, res) {
  const id = Number(req.params.id)
  const serie = await Serie.trouver(id)
  if (!serie) return res.status(404).json({ erreur: 'Série introuvable' })

  const [acteurs, episodes] = await Promise.all([Serie.acteurs(id), Episode.listerDeSerie(id)])
  res.json({ ...serie, acteurs, episodes })
}
