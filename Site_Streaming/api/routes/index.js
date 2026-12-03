import { Router } from 'express'
import auth from './auth.js'
import series from './series.js'
import episodes from './episodes.js'
import favoris from './favoris.js'
import historique from './historique.js'
import salons from './salons.js'

// Toutes les routes de l'API, sous /api
const r = Router()
r.use('/auth', auth)
r.use('/series', series)
r.use('/episodes', episodes)
r.use('/favoris', favoris)
r.use('/historique', historique)
r.use('/salons', salons)

export default r
