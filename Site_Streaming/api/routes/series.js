import { Router } from 'express'
import { gerer } from '../middlewares/erreurs.js'
import * as ctrl from '../controllers/serieController.js'

const r = Router()
r.get('/', gerer(ctrl.lister))
r.get('/top', gerer(ctrl.top)) // avant /:id
r.get('/:id', gerer(ctrl.detail))

export default r
