import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import { exigerConnexion } from '../middlewares/auth.js'
import * as ctrl from '../controllers/salonController.js'

const r = Router()
r.use(exigerConnexion)
r.post('/', gerer(ctrl.creer))
r.get('/invitations', gerer(ctrl.invitations)) // avant /:code
r.get('/:code', gerer(ctrl.detail))
r.post('/:code/invitations', gerer(ctrl.inviter))
r.delete('/:code', gerer(ctrl.fermer))

export default r
