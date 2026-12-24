import type { Collection, Product } from '../types/index.ts'

// Données de démonstration. Les couleurs correspondent, dans l'ordre, aux rendus de blender/products.py.
export const collections: Collection[] = [
  { id: 'grand-marche', name: 'Grand Marché', line: 'Le cabas à carreaux, le tabouret, le canari.', text: "Les objets qu'on voit partout au marché, redessinés un par un. Mêmes silhouettes, matières de maison.", color: '#8e1238' },
  { id: 'lagune', name: 'Lagune', line: 'Le son et le temps, au bord de l’eau.', text: 'Un casque, une enceinte, une montre. Des lignes calmes et des laques profondes, prises à la lagune Ébrié au petit matin.', color: '#0b5257' },
  { id: 'nuit-treichville', name: 'Nuit de Treichville', line: 'Ce qu’on porte et ce qu’on allume après 22 h.', text: 'Une lampe basse, des perles, un parfum à l’hibiscus. La collection commence quand la rue devient musique.', color: '#3a0b33' },
]

export const products: Product[] = [
  {
    id: 'sac-etoile', name: 'Sac Étoile', tagline: 'La pièce signature', category: 'sacs', collection: 'grand-marche', price: 285000, popularity: 98, isNew: true,
    description: "Notre logo devenu fermoir. Un rabat arrondi, une poignée tenue par deux anneaux, une couture sellier rose qui suit tout le bord.",
    details: ['Cuir de vachette grainé', 'Étoile en laiton massif poli', 'Doublure en coton', '26 × 19 × 11 cm'],
    colors: [{ name: 'Bissap', hex: '#8e1238' }, { name: 'Rose poudre', hex: '#f2c9d0' }, { name: 'Lagune', hex: '#0e5a5e' }], sizes: [], stock: 14, backdrop: '#f2c9d0', onDark: false,
  },
  {
    id: 'cabas-adjame', name: 'Cabas Adjamé', tagline: 'Les carreaux du marché', category: 'sacs', collection: 'grand-marche', price: 165000, popularity: 94, isNew: true,
    description: "Le grand sac à carreaux que tout le monde connaît, tissé serré et bordé de cuir. Il porte toujours autant.",
    details: ['Toile tissée enduite', 'Base et anses en cuir', 'Rivets en laiton', 'Porte jusqu’à 12 kg'],
    colors: [{ name: 'Rouge', hex: '#d81e4a' }, { name: 'Bleu', hex: '#1f5fbf' }, { name: 'Safran', hex: '#f5a51b' }], sizes: ['Moyen', 'Grand'], stock: 22, backdrop: '#8e1238', onDark: true,
  },
  {
    id: 'montre-lagune', name: 'Montre Lagune', tagline: 'Douze heures, une étoile', category: 'accessoires', collection: 'lagune', price: 340000, popularity: 88, isNew: true,
    description: "Un cadran d'un vert presque noir, des index dorés, et l'étoile à midi. Rien d'autre sur le cadran.",
    details: ['Boîtier acier 40 mm, lunette dorée', 'Verre saphir', 'Mouvement automatique', 'Étanche à 50 m'],
    colors: [{ name: 'Lagune', hex: '#0e5a5e' }, { name: 'Bissap', hex: '#8e1238' }, { name: 'Café', hex: '#2b1a17' }], sizes: [], stock: 8, backdrop: '#a9d2cf', onDark: false,
  },
  {
    id: 'casque-zouglou', name: 'Casque Zouglou', tagline: 'Le son pour soi', category: 'son', collection: 'lagune', price: 195000, popularity: 96, isNew: true,
    description: "Des coques laquées, un arceau qui se fait oublier. La réduction de bruit coupe le gbaka, pas la conversation : un appui et la voix revient.",
    details: ['Réduction de bruit active', '38 heures d’autonomie', 'Coussinets remplaçables', '262 g'],
    colors: [{ name: 'Safran', hex: '#f5a51b' }, { name: 'Bissap', hex: '#8e1238' }, { name: 'Coton', hex: '#f3eef0' }], sizes: [], stock: 31, backdrop: '#f3cf86', onDark: false,
  },
  {
    id: 'enceinte-maquis', name: 'Enceinte Maquis', tagline: 'Pour toute la cour', category: 'son', collection: 'lagune', price: 420000, popularity: 81, isNew: false,
    description: "Une enceinte de salon qui n'a pas peur du volume. Le bouton doré règle tout, sans application à installer.",
    details: ['120 W, deux voies', 'Bluetooth et entrée ligne', 'Caisse laquée à la main', '58 cm, 11 kg'],
    colors: [{ name: 'Lagune', hex: '#0e5a5e' }, { name: 'Bissap', hex: '#8e1238' }, { name: 'Coton', hex: '#f3eef0' }], sizes: [], stock: 6, backdrop: '#d9e6e4', onDark: false,
  },
  {
    id: 'lunettes-cocody', name: 'Lunettes Cocody', tagline: 'Midi, sans plisser les yeux', category: 'accessoires', collection: 'nuit-treichville', price: 92000, popularity: 90, isNew: false,
    description: "Une monture épaisse taillée dans la masse, des verres fumés prune. Pensées pour le soleil de treize heures.",
    details: ['Acétate 6 mm', 'Verres catégorie 3, UV400', 'Étoiles en laiton', 'Étui en cuir inclus'],
    colors: [{ name: 'Bissap', hex: '#8e1238' }, { name: 'Safran', hex: '#f5a51b' }, { name: 'Café', hex: '#2b1a17' }], sizes: [], stock: 40, backdrop: '#e7a9b6', onDark: false,
  },
  {
    id: 'tabouret-baoule', name: 'Tabouret Baoulé', tagline: 'L’assise d’honneur', category: 'maison', collection: 'grand-marche', price: 240000, popularity: 76, isNew: false,
    description: "Une assise courbe posée sur une colonne et quatre montants. On s'y assoit, on y pose un livre, on finit par le garder toute sa vie.",
    details: ['Bois massif huilé', 'Bagues en laiton', 'Hauteur 44 cm', 'Supporte 130 kg'],
    colors: [{ name: 'Miel', hex: '#c98b52' }, { name: 'Acajou', hex: '#5a2c1c' }, { name: 'Bissap', hex: '#8e1238' }], sizes: [], stock: 9, backdrop: '#e9e4e6', onDark: false,
  },
  {
    id: 'lampe-ebrie', name: 'Lampe Ébrié', tagline: 'Une lumière basse', category: 'maison', collection: 'nuit-treichville', price: 178000, popularity: 85, isNew: true,
    description: "Un dôme laqué qui retient la lumière et la rend chaude. Elle éclaire la table, jamais les visages.",
    details: ['Métal laqué', 'Variateur tactile', 'Ampoule LED 2 200 K fournie', 'Hauteur 41 cm'],
    colors: [{ name: 'Bissap', hex: '#8e1238' }, { name: 'Lagune', hex: '#0e5a5e' }, { name: 'Coton', hex: '#f3eef0' }], sizes: [], stock: 17, backdrop: '#5c0b26', onDark: true,
  },
  {
    id: 'canari-korhogo', name: 'Canari Korhogo', tagline: 'La jarre qui garde frais', category: 'maison', collection: 'grand-marche', price: 125000, popularity: 72, isNew: false,
    description: "Le canari gardait l'eau fraîche avant les frigos. Le nôtre garde ce que vous voulez, avec sa ceinture de perles d'argile.",
    details: ['Terre cuite tournée', 'Décor posé à la main', 'Anneau de col en laiton', 'Hauteur 38 cm'],
    colors: [{ name: 'Latérite', hex: '#b9502f' }, { name: 'Kaolin', hex: '#f3e4dc' }, { name: 'Fumé', hex: '#1f2f3a' }], sizes: [], stock: 12, backdrop: '#f1d5c6', onDark: false,
  },
  {
    id: 'collier-akan', name: 'Collier Akan', tagline: 'Trois rangs de perles', category: 'accessoires', collection: 'nuit-treichville', price: 210000, popularity: 79, isNew: true,
    description: "Trois rangs qui descendent, des perles dorées, une perle de verre toutes les quatre. L'étoile ferme la marche.",
    details: ['Laiton doré à l’or fin', 'Perles de verre', 'Longueur réglable', 'Pochette en coton'],
    colors: [{ name: 'Bissap', hex: '#8e1238' }, { name: 'Lagune', hex: '#0e5a5e' }, { name: 'Bleu', hex: '#1f5fbf' }], sizes: [], stock: 11, backdrop: '#0e5a5e', onDark: true,
  },
  {
    id: 'sandales-plateau', name: 'Sandales Plateau', tagline: 'Du bureau au bord de mer', category: 'accessoires', collection: 'grand-marche', price: 78000, popularity: 92, isNew: false,
    description: "Une bride large, une semelle épaisse qui ne claque pas. Assez nettes pour le Plateau, assez souples pour Bassam.",
    details: ['Bride en cuir gansée', 'Semelle intérieure en cuir', 'Semelle extérieure en gomme', 'Taille normalement'],
    colors: [{ name: 'Bissap', hex: '#8e1238' }, { name: 'Safran', hex: '#f5a51b' }, { name: 'Lagune', hex: '#0e5a5e' }], sizes: ['37', '38', '39', '40', '41', '42', '43', '44'], stock: 48, backdrop: '#f5b63f', onDark: false,
  },
  {
    id: 'flacon-bissap', name: 'Parfum Bissap', tagline: 'Hibiscus, gingembre, fumée', category: 'accessoires', collection: 'nuit-treichville', price: 115000, popularity: 87, isNew: false,
    description: "Il ouvre sur l'hibiscus glacé, passe par le gingembre et finit sur un fond de braise. Il tient toute la nuit.",
    details: ['Eau de parfum', 'Flacon rechargeable', 'Bouchon en laiton', 'Vaporisateur'],
    colors: [{ name: 'Hibiscus', hex: '#a10f3f' }, { name: 'Gingembre', hex: '#e08a1b' }, { name: 'Menthe', hex: '#1b7a72' }], sizes: ['50 ml', '100 ml'], stock: 26, backdrop: '#f0b9c4', onDark: false,
  },
]
