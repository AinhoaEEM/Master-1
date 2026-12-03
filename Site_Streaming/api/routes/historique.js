import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import { exigerConnexion } from '../middlewares/auth.js'
import * as ctrl from '../controllers/historiqueController.js'

const r = Router()
r.use(exigerConnexion)
r.get('/', gerer(ctrl.lister))
r.delete('/', gerer(ctrl.vider))
r.put('/:episodeId', gerer(ctrl.enregistrer))
r.delete('/:episodeId', gerer(ctrl.supprimer))

export default r
