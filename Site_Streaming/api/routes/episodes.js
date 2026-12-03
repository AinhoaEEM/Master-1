import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import * as ctrl from '../controllers/episodeController.js'

const r = Router()
r.get('/:id', gerer(ctrl.detail))

export default r
