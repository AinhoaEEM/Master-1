const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// Identifiant d'un pays dans l'adresse : "États-Unis" et "Etats-Unis" donnent "etats-unis"
export const cleDe = (nom) => sansAccents(nom).trim().toLowerCase().replace(/\s+/g, '-')

// Une série peut avoir plusieurs pays séparés par des virgules ("États-Unis, Mexique")
export function paysDe(serie) {
  return (serie.pays_origine ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
}

// Liste des pays présents dans la base, avec le nombre de séries
export function listerPays(series) {
  const table = new Map()
  for (const s of series) {
    for (const nom of paysDe(s)) {
      const cle = cleDe(nom)
      const actuel = table.get(cle)
      if (!actuel) {
        table.set(cle, { cle, nom, nombre: 1 })
      } else {
        actuel.nombre += 1
        // On préfère l'écriture avec accents si elle existe
        if (nom !== sansAccents(nom) && actuel.nom === sansAccents(actuel.nom)) actuel.nom = nom
      }
    }
  }
  return [...table.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
}

export function seriesDuPays(series, cle) {
  return series.filter((s) => paysDe(s).some((p) => cleDe(p) === cle))
}
