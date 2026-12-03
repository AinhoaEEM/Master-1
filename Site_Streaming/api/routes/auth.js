import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import * as ctrl from '../controllers/authController.js'

const r = Router()
r.get('/config', ctrl.configGoogle)
r.post('/google', gerer(ctrl.connexionGoogle))
r.get('/me', gerer(ctrl.moi))
r.post('/logout', ctrl.deconnexion)

export default r
