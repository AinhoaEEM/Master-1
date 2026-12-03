// Enveloppe un contrôleur : toute erreur devient une réponse 500 propre
export const gerer = (controleur) => async (req, res) => {
  try {
    await controleur(req, res)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erreur: 'Erreur serveur' })
  }
}
