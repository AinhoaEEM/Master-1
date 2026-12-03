import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import { exigerConnexion } from '../middlewares/auth.js'
import * as ctrl from '../controllers/favoriController.js'

const r = Router()
r.use(exigerConnexion)
r.get('/', gerer(ctrl.lister))
r.put('/:serieId', gerer(ctrl.ajouter))
r.delete('/:serieId', gerer(ctrl.retirer))

export default r
