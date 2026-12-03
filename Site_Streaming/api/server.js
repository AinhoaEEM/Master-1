import { createServer } from 'http'
import express from 'express'
import cookieParser from 'cookie-parser'
import { config } from './config/index.js'
import routes from './routes/index.js'
import { demarrerWebSocket } from './websocket/index.js'

const app = express()
app.use(express.json())
app.use(cookieParser())

app.use('/api', routes)
app.use('/api', (req, res) => res.status(404).json({ erreur: 'Route introuvable' }))

const serveur = createServer(app)
demarrerWebSocket(serveur)

serveur.listen(config.port, () => console.log(`API StreamMe : http://localhost:${config.port}`))
