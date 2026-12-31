// Gestes animés, par identifiant d'exercice (voir exercises.js). Repère : 200 x 162, sol à y = 150.
const TAU = Math.PI * 2
const wave = (t, shift = 0) => Math.sin((t + shift) * TAU)

const plank = (height, arm, ankle = [38, 141]) => ({ plank: { height, ankle }, arm })

const stand = { hip: [100, 92], lean: 0, leg: { to: [100, 146] } }
const benchPress = [
  { hip: [112, 105], lean: -90, arm: { to: [76, 69] }, leg: { to: [142, 146] } },
  { hip: [112, 105], lean: -90, arm: { to: [84, 94] }, leg: { to: [142, 146] } },
]
const squat = (arms) => [
  { hip: [100, 92], lean: 3, arm: arms[0], leg: { to: [100, 146] } },
  { hip: [79, 121], lean: 36, arm: arms[1], leg: { to: [100, 146] } },
]
const lunge = (arm) => [
  { hip: [98, 92], lean: 0, arm, leg: { to: [102, 146], toe: 90 }, leg2: { to: [94, 146], toe: 90 } },
  { hip: [98, 119], lean: 4, arm, leg: { to: [123, 146], toe: 90 }, leg2: { to: [73, 141], toe: 25 } },
]
const curl = [
  { ...stand, arm: { angles: [0, 8] } },
  { ...stand, arm: { angles: [6, 145] } },
]
const hinge = (bar) => [
  { hip: [100, 92], lean: 0, arm: { to: [bar[0], 91] }, leg: { to: [98, 146] } },
  { hip: [77, 99], lean: 76, arm: { to: bar }, leg: { to: [98, 146] } },
]

// Cycle de jambe : interpole en boucle une liste de [cuisse, tibia].
const cycle = (keys, t) => {
  const position = (((t % 1) + 1) % 1) * keys.length
  const i = Math.floor(position)
  const k = position - i
  const next = keys[(i + 1) % keys.length]
  return keys[i].map((v, j) => v + (next[j] - v) * k)
}
const RUN = [[30, 12], [6, -14], [-20, -38], [-8, -95], [28, -72], [48, -18]]
const WALK = [[24, 20], [8, 2], [-8, -12], [-22, -38], [-2, -50], [22, -8]]
const gait = (keys, lean, swing, elbow, hop) => (t) => ({
  hip: [100, 92],
  lean,
  grounded: hop * Math.abs(wave(t)),
  arm: { angles: [-swing * Math.cos(t * TAU), -swing * Math.cos(t * TAU) + elbow] },
  arm2: { angles: [swing * Math.cos(t * TAU), swing * Math.cos(t * TAU) + elbow] },
  leg: { angles: cycle(keys, t) },
  leg2: { angles: cycle(keys, t + 0.5) },
})

const FLOOR_BENCH = { type: 'bench', x: [50, 120], y: 112 }

// props : décor. grip : objet tenu. work : partie qui travaille, mise en couleur.
// Pour la vue en 3D : w = largeur d'une planche, z = son décalage de côté, pair = deux barres de chaque côté, hands = écart des mains,
// flare = écart des coudes, axis = direction de l'haltère, stacked = corps de côté, rise = hauteur de la caméra, margin = place en plus.
export const MOVES = {
  1: {
    hands: 19, flare: 9,
    frames: benchPress, grip: 'barbell', props: [FLOOR_BENCH], work: ['torso'],
    steps: ['Allongé, pieds à plat, omoplates serrées contre le banc.', 'Descends la barre jusqu’au bas des pectoraux, coudes à environ 45° du buste.', 'Pousse jusqu’à tendre les bras, sans décoller les fesses.'],
    avoid: 'Écarter les coudes à 90° ou faire rebondir la barre. Lourd et seul : garde les barres de sécurité.',
  },
  2: {
    frames: [
      { hip: [108, 119], lean: -55, arm: { to: [78, 59] }, leg: { to: [140, 146] } },
      { hip: [108, 119], lean: -55, arm: { to: [90, 88] }, leg: { to: [140, 146] } },
    ],
    grip: 'dumbbell', props: [{ type: 'line', from: [71, 104], to: [106, 129] }, { type: 'line', from: [104, 129], to: [124, 129] }, { type: 'line', from: [102, 129], to: [102, 150], thin: true }], work: ['torso'],
    steps: ['Dossier incliné à environ 30°, omoplates serrées, pieds au sol.', 'Descends les haltères de chaque côté du haut des pectoraux.', 'Pousse vers le haut en rapprochant légèrement les haltères.'],
    avoid: 'Trop incliner le banc : les épaules prennent alors tout le travail.',
  },
  3: {
    hands: 20, flare: 4,
    frames: [
      { hip: [96, 118], lean: -2, arm: { to: [104, 44] }, leg: { to: [120, 146] } },
      { hip: [96, 118], lean: -14, arm: { to: [103, 79] }, leg: { to: [120, 146] } },
    ],
    grip: 'bar', props: [{ type: 'line', from: [80, 125], to: [112, 125] }, { type: 'line', from: [94, 125], to: [94, 150], thin: true }, { type: 'cable', from: [112, -8] }], work: ['torso'],
    steps: ['Assis, cuisses calées, mains un peu plus larges que les épaules.', 'Sors la poitrine et tire la barre vers le haut des pectoraux.', 'Remonte lentement jusqu’à tendre les bras.'],
    avoid: 'Tirer derrière la nuque ou se balancer pour finir la répétition.',
  },
  4: {
    frames: [
      { hip: [82, 98], lean: 64, arm: { to: [116, 119] }, leg: { to: [96, 146] } },
      { hip: [82, 98], lean: 64, arm: { to: [103, 102] }, leg: { to: [96, 146] } },
    ],
    grip: 'barbell', work: ['torso'],
    steps: ['Penche le buste, dos plat, genoux légèrement fléchis.', 'Tire la barre vers le nombril, coudes près du corps.', 'Serre les omoplates, puis redescends en contrôlant.'],
    avoid: 'Arrondir le dos ou se redresser à chaque répétition.',
  },
  5: {
    frames: [
      { ...stand, arm: { to: [109, 50] } },
      { ...stand, arm: { to: [101, 17] } },
    ],
    grip: 'barbell', work: ['shoulder', 'arm'],
    steps: ['Debout, barre au niveau des clavicules, abdos et fessiers serrés.', 'Pousse à la verticale en reculant légèrement la tête au passage.', 'Finis bras tendus, barre au-dessus du milieu du pied.'],
    avoid: 'Cambrer le bas du dos pour aider la poussée.',
  },
  6: {
    frames: curl, grip: 'dumbbell', work: ['arm'],
    steps: ['Debout, bras le long du corps, paumes vers l’avant.', 'Monte les haltères en gardant les coudes fixes.', 'Redescends en 2 à 3 secondes, jusqu’à tendre les bras.'],
    avoid: 'Balancer le buste ou avancer les coudes.',
  },
  7: {
    hands: 7, flare: 0,
    frames: [
      { hip: [92, 92], lean: 10, arm: { angles: [6, 118] }, leg: { to: [92, 146] } },
      { hip: [92, 92], lean: 10, arm: { angles: [4, 6] }, leg: { to: [92, 146] } },
    ],
    grip: 'bar', props: [{ type: 'cable', from: [128, -8] }], work: ['arm'],
    steps: ['Face à la poulie haute, coudes collés au buste.', 'Tends les avant-bras vers le bas sans bouger les coudes.', 'Marque un temps bras tendus, puis remonte lentement.'],
    avoid: 'Écarter les coudes ou pousser avec le poids du corps.',
  },
  8: {
    hands: 18, flare: 3,
    frames: squat([{ by: [-3, 2], side: 1 }, { by: [-3, 2], side: 1 }]), grip: 'barbell', work: ['leg'],
    steps: ['Barre sur le haut du dos, pieds à largeur d’épaules, pointes un peu ouvertes.', 'Descends en reculant les fesses, genoux dans l’axe des pieds.', 'Va au moins jusqu’aux cuisses à l’horizontale si ton dos reste plat, puis pousse dans tout le pied.'],
    avoid: 'Rentrer les genoux, décoller les talons ou arrondir le dos.',
  },
  9: {
    frames: [
      { hip: [72, 126], lean: -45, arm: { to: [72, 122] }, leg: { to: [109, 89], toe: 225 } },
      { hip: [72, 126], lean: -45, arm: { to: [72, 122] }, leg: { to: [94, 104], toe: 225 } },
    ],
    margin: 12, grip: 'platform', props: [{ type: 'line', from: [35, 101], to: [66, 133] }, { type: 'line', from: [64, 133], to: [84, 133] }, { type: 'line', from: [80, 146], to: [150, 76], thin: true }], work: ['leg'],
    steps: ['Dos et fesses plaqués au siège, pieds à largeur d’épaules.', 'Fléchis jusqu’à environ 90°, genoux dans l’axe des pieds.', 'Pousse avec tout le pied sans verrouiller les genoux.'],
    avoid: 'Décoller le bassin en bas : le dos s’arrondit sous la charge.',
  },
  10: {
    frames: lunge({ angles: [0, 3] }), grip: 'dumbbell', work: ['leg'],
    steps: ['Debout, un haltère dans chaque main, fais un grand pas.', 'Descends à la verticale jusqu’à frôler le sol avec le genou arrière.', 'Pousse dans le talon avant pour revenir.'],
    avoid: 'Faire un pas trop court ou laisser le genou avant partir vers l’intérieur.',
  },
  11: {
    hands: 12, flare: 2,
    frames: [
      { hip: [74, 111], lean: 53, arm: { to: [104, 125] }, leg: { to: [97, 146] } },
      { hip: [98, 92], lean: 0, arm: { to: [103, 91] }, leg: { to: [97, 146] } },
    ],
    grip: 'plates', work: ['leg', 'torso'],
    steps: ['Barre au-dessus du milieu du pied, tibias proches, dos plat.', 'Gaine, puis pousse le sol avec les jambes en gardant la barre contre toi.', 'Finis debout, fessiers serrés, et redescends par les hanches.'],
    avoid: 'Arrondir le dos ou tirer avec les bras. Commence léger pour apprendre le geste.',
  },
  12: {
    frames: [
      { hip: [84, 108], lean: -8, arm: { to: [82, 107] }, leg: { angles: [86, 2] } },
      { hip: [84, 108], lean: -8, arm: { to: [82, 107] }, leg: { angles: [86, 84] } },
    ],
    props: [{ type: 'line', from: [72, 115], to: [108, 115] }, { type: 'line', from: [73, 114], to: [66, 68] }, { type: 'line', from: [86, 115], to: [86, 150], thin: true }, { type: 'roller' }], work: ['leg'],
    steps: ['Genoux alignés avec l’axe de la machine, dos calé.', 'Tends les jambes sans à-coup.', 'Garde une seconde en haut, puis freine la descente.'],
    avoid: 'Lancer la charge ou décoller les fesses du siège.',
  },
  13: {
    frames: [
      { hip: [96, 103], lean: 90, arm: { to: [142, 124] }, leg: { angles: [-90, -88] } },
      { hip: [96, 103], lean: 90, arm: { to: [142, 124] }, leg: { angles: [-90, -190] } },
    ],
    props: [{ type: 'bench', x: [66, 140], y: 111 }, { type: 'roller', behind: true }], work: ['leg'],
    steps: ['Allongé sur le ventre, rouleau juste au-dessus des talons.', 'Ramène les talons vers les fesses, bassin plaqué.', 'Redescends lentement, presque jambes tendues.'],
    avoid: 'Lever les hanches pour aider.',
  },
  14: {
    pose: gait(RUN, 8, 32, 85, 5), duration: 0.9, props: [{ type: 'line', from: [58, 153], to: [150, 153], w: 36 }, { type: 'line', from: [150, 153], to: [156, 88], thin: true, pair: 17 }, { type: 'line', from: [144, 86], to: [160, 90], w: 36 }], work: ['leg'],
    steps: ['Buste légèrement penché, regard loin devant.', 'Petites foulées rapides, pied posé sous le bassin.', 'Bras fléchis à 90°, épaules relâchées.'],
    avoid: 'Se tenir aux barres ou attaquer fort du talon loin devant soi.',
  },
  15: {
    pose: (t) => {
      const foot = (s) => ({ to: [96 + 17 * Math.cos((t + s) * TAU), 135 + 7 * wave(t, s)], toe: 90 })
      return { hip: [92, 90], lean: 4, arm: { to: [118 - 11 * Math.cos(t * TAU), 70] }, arm2: { to: [118 + 11 * Math.cos(t * TAU), 70] }, leg: foot(0), leg2: foot(0.5) }
    },
    duration: 1.8, props: [{ type: 'pedals' }, { type: 'handles', pivot: [122, 118] }, { type: 'line', from: [66, 152], to: [146, 152], w: 30 }, { type: 'line', from: [122, 152], to: [122, 118], thin: true }], work: ['leg'],
    steps: ['Debout bien droit, pieds à plat sur les pédales.', 'Pousse et tire les poignées en même temps que les jambes.', 'Garde un rythme régulier, où tu peux encore parler.'],
    avoid: 'S’affaisser sur les poignées.',
  },
  16: {
    hands: 7,
    frames: [
      { hip: [80, 122], lean: 24, arm: { to: [132, 103] }, leg: { to: [116, 128], toe: 135 } },
      { hip: [64, 122], lean: 12, arm: { to: [108, 101] }, leg: { to: [116, 128], toe: 135 } },
      { hip: [63, 122], lean: -20, arm: { to: [66, 104] }, leg: { to: [116, 128], toe: 135 } },
      { hip: [64, 122], lean: 12, arm: { to: [108, 101] }, leg: { to: [116, 128], toe: 135 } },
    ],
    duration: 2.8, grip: 'bar', props: [{ type: 'line', from: [36, 134], to: [150, 134], thin: true }, { type: 'seat' }, { type: 'wheel', at: [156, 118], r: 16 }, { type: 'cable', from: [150, 104] }], work: ['leg', 'torso'],
    steps: ['Pousse d’abord avec les jambes, bras tendus.', 'Ouvre ensuite le buste, puis tire la poignée vers le bas des côtes.', 'Reviens dans l’ordre inverse : bras, buste, jambes.'],
    avoid: 'Tirer avec les bras avant d’avoir poussé avec les jambes.',
  },
  17: {
    view: 'front',
    pose: (t) => {
      const jump = 7 * Math.max(0, wave(t, 0.5))
      return { hip: [100, 92 - jump], arm: { by: [15, 32] }, leg: { to: [104, 146 - jump] } }
    },
    duration: 0.7, props: [{ type: 'rope' }], work: ['leg'],
    steps: ['Coudes près du corps, la corde tourne avec les poignets.', 'Saute bas, juste assez pour laisser passer la corde.', 'Atterris souplement sur l’avant du pied.'],
    avoid: 'Sauter trop haut ou tourner avec les épaules.',
  },
  18: {
    pose: gait(WALK, 3, 22, 35, 0), duration: 1.2, work: ['leg'],
    steps: ['Buste droit, regard devant.', 'Pose le talon, déroule le pied, pousse avec les orteils.', 'Balance les bras pour garder le rythme.'],
    avoid: 'Allonger trop le pas : accélère plutôt la cadence.',
  },
  19: {
    frames: [plank(110, { to: [126, 147] }), plank(135, { to: [126, 147] })], work: ['torso', 'arm'],
    steps: ['Mains un peu plus larges que les épaules, corps droit de la tête aux talons.', 'Descends la poitrine près du sol, coudes à environ 45° du buste.', 'Pousse en gardant abdos et fessiers serrés.'],
    avoid: 'Laisser tomber le bassin ou lever les fesses.',
  },
  20: {
    view: 'front',
    frames: [
      { hip: [100, 86], arm: { to: [127, 14] }, leg: { by: [0, 54] } },
      { hip: [100, 61], arm: { to: [127, 14] }, leg: { by: [0, 54] } },
    ],
    props: [{ type: 'pullbar' }], work: ['torso'],
    steps: ['Suspendu, paumes vers l’avant, mains plus larges que les épaules.', 'Abaisse les épaules, puis tire les coudes vers les côtes.', 'Passe le menton au-dessus de la barre et redescends bras tendus.'],
    avoid: 'Se balancer ou faire des demi-répétitions. Trop dur : fais seulement la descente, lentement.',
  },
  21: {
    frames: [
      { shoulder: [101, 55], lean: 6, arm: { to: [101, 92] }, leg: { angles: [8, -95] } },
      { shoulder: [109, 75], lean: 24, arm: { to: [101, 92] }, leg: { angles: [8, -95] } },
    ],
    props: [{ type: 'line', from: [72, 95], to: [132, 95], pair: 16 }, { type: 'line', from: [76, 95], to: [76, 150], thin: true, pair: 16 }, { type: 'line', from: [128, 95], to: [128, 150], thin: true, pair: 16 }], work: ['arm', 'torso'],
    steps: ['Bras tendus sur les barres, épaules basses.', 'Descends jusqu’à avoir les bras à l’horizontale, buste un peu penché.', 'Pousse jusqu’à tendre les bras.'],
    avoid: 'Descendre trop bas ou laisser les épaules remonter vers les oreilles.',
  },
  22: {
    frames: squat([{ angles: [12, 16] }, { angles: [84, 86] }]), work: ['leg'],
    steps: ['Pieds à largeur d’épaules, bras devant pour l’équilibre.', 'Descends en reculant les fesses, poitrine haute.', 'Remonte en poussant dans tout le pied.'],
    avoid: 'Rentrer les genoux ou décoller les talons.',
  },
  23: {
    frames: lunge({ angles: [-32, 48] }), work: ['leg'],
    steps: ['Mains sur les hanches, fais un grand pas devant.', 'Descends à la verticale jusqu’à frôler le sol avec le genou arrière.', 'Pousse dans le talon avant pour revenir.'],
    avoid: 'Pencher le buste ou laisser le genou avant partir vers l’intérieur.',
  },
  24: {
    hands: 8, flare: 9,
    frames: [
      { hip: [112, 140], lean: -90, arm: { by: [-14, -7] }, leg: { to: [146, 146] }, nod: 0 },
      { hip: [112, 140], lean: -74, nod: 14, arm: { by: [-8, -14] }, leg: { to: [146, 146] } },
    ],
    work: ['torso'],
    steps: ['Sur le dos, genoux fléchis, mains près des tempes.', 'Souffle et décolle les épaules en enroulant le haut du dos.', 'Redescends lentement sans relâcher les abdos.'],
    avoid: 'Tirer sur la nuque ou décoller le bas du dos.',
  },
  25: {
    frames: [
      { shoulder: [100, 51], lean: 0, arm: { to: [103, 14] }, leg: { angles: [2, 0] } },
      { shoulder: [99, 51], lean: -10, arm: { to: [103, 14] }, leg: { angles: [90, 84] } },
    ],
    props: [{ type: 'pullpoint' }], work: ['torso'],
    steps: ['Suspendu, bras tendus, épaules actives.', 'Monte les jambes devant toi en enroulant le bassin.', 'Redescends lentement pour éviter le balancement.'],
    avoid: 'Prendre de l’élan. Trop dur : monte les genoux fléchis.',
  },
  26: {
    pose: (t) => plank(129 + 0.8 * wave(t), { angles: [0, 90] }, [40, 141]),
    duration: 4, work: ['torso'],
    steps: ['Avant-bras au sol, coudes sous les épaules.', 'Aligne tête, bassin et talons, abdos et fessiers serrés.', 'Tiens en respirant normalement.'],
    avoid: 'Creuser le dos. Arrête la série dès que le bassin tombe.',
  },
  27: {
    frames: [
      { hip: [100, 92], lean: 0, arm: { to: [103, 91] }, leg: { to: [100, 146], toe: 90 } },
      { hip: [86, 124], lean: 70, arm: { to: [124, 147] }, leg: { to: [98, 146], toe: 90 } },
      plank(110, { to: [124, 147] }),
      plank(135, { to: [124, 147] }),
      plank(110, { to: [124, 147] }),
      { hip: [86, 124], lean: 70, arm: { to: [124, 147] }, leg: { to: [98, 146], toe: 90 } },
      { hip: [97, 97], lean: 8, arm: { to: [138, 58] }, leg: { to: [99, 146], toe: 90 } },
      { hip: [100, 80], lean: 0, arm: { to: [104, 5] }, leg: { to: [100, 134], toe: 40 } },
      { hip: [99, 95], lean: 3, arm: { to: [136, 62] }, leg: { to: [100, 146], toe: 90 } },
    ],
    duration: 6, work: ['leg', 'torso'],
    steps: ['Accroupis-toi et pose les mains au sol.', 'Lance les pieds en arrière, fais une pompe, puis ramène les pieds.', 'Saute, bras au-dessus de la tête, et enchaîne.'],
    avoid: 'Laisser le dos se creuser en planche quand la fatigue arrive.',
  },
  28: {
    pose: (t) => {
      // k : 0 = jambe tendue derrière, 1 = genou sous la poitrine.
      const leg = (k) => ({ angles: [-64 + 119 * k, -64 - 11 * k - 28 * Math.sin(k * Math.PI)] })
      const k = (1 - Math.cos(t * TAU)) / 2
      return { hip: [90, 115], lean: 82, arm: { to: [127, 147] }, leg: leg(k), leg2: leg(1 - k) }
    },
    duration: 1, work: ['torso', 'leg'],
    steps: ['Position de pompe, bras tendus, corps gainé.', 'Ramène un genou vers la poitrine, puis change de jambe.', 'Garde le bassin bas et stable, en accélérant peu à peu.'],
    avoid: 'Lever les fesses ou rebondir.',
  },
  29: {
    view: 'front',
    frames: [
      { hip: [100, 92], arm: { angles: [12, 8] }, leg: { to: [104, 146] } },
      { hip: [100, 95], arm: { angles: [158, 168] }, leg: { to: [128, 146] } },
    ],
    duration: 1.1, work: ['leg', 'shoulder'],
    steps: ['Debout, pieds joints, bras le long du corps.', 'Saute en écartant les pieds et en levant les bras.', 'Reviens en atterrissant souplement.'],
    avoid: 'Atterrir jambes raides.',
  },
  30: {
    frames: [
      { hip: [100, 92], lean: 2, arm: { angles: [40, 44] }, leg: { to: [100, 146] }, leg2: { angles: [24, 20] } },
      { hip: [78, 124], lean: 44, arm: { angles: [88, 88] }, leg: { to: [100, 146] }, leg2: { angles: [96, 92] } },
    ],
    work: ['leg'],
    steps: ['Debout sur une jambe, l’autre tendue devant, bras en avant.', 'Descends en contrôlant, talon au sol.', 'Remonte en poussant dans tout le pied.'],
    avoid: 'Se laisser tomber en bas. Pour apprendre, descends sur une chaise ou tiens un appui.',
  },
  31: {
    frames: [
      { hip: [96, 91], lean: 120, arm: { to: [128, 147] }, leg: { to: [82, 141], toe: 20 } },
      { hip: [103, 92], lean: 150, arm: { to: [128, 147] }, leg: { to: [82, 141], toe: 20 } },
    ],
    work: ['shoulder', 'arm'],
    steps: ['Mains au sol, fesses hautes, corps en V inversé.', 'Plie les coudes et descends la tête un peu en avant des mains.', 'Pousse pour revenir au V.'],
    avoid: 'Baisser les fesses : l’exercice redevient une pompe classique.',
  },
  32: {
    frames: [
      { shoulder: [99, 51], lean: 0, arm: { to: [104, 14] }, leg: { angles: [6, -34] } },
      { shoulder: [94, 23], lean: -8, arm: { to: [104, 14] }, leg: { angles: [10, -34] } },
    ],
    props: [{ type: 'pullpoint' }], work: ['torso', 'arm'],
    steps: ['Suspendu, paumes vers toi, mains à largeur d’épaules.', 'Tire les coudes vers le bas jusqu’au menton au-dessus de la barre.', 'Redescends lentement, bras tendus.'],
    avoid: 'Donner des coups de jambes ou s’arrêter à mi-descente.',
  },
  33: {
    hands: 2, flare: 10,
    frames: [plank(111, { to: [118, 147] }), plank(135, { to: [118, 147] })], props: [{ type: 'diamond' }], work: ['arm', 'torso'],
    steps: ['Mains sous la poitrine, pouces et index en losange.', 'Descends en gardant les coudes près du corps.', 'Pousse jusqu’à tendre les bras, corps gainé.'],
    avoid: 'Écarter les coudes. Trop dur : pose les genoux.',
  },
  34: {
    frames: benchPress, grip: 'dumbbell', props: [FLOOR_BENCH], work: ['torso'],
    steps: ['Allongé, omoplates serrées, un haltère dans chaque main.', 'Descends de chaque côté de la poitrine, coudes à environ 45°.', 'Pousse en rapprochant les haltères au-dessus de toi.'],
    avoid: 'Descendre d’un coup : freine pendant 2 à 3 secondes.',
  },
  35: {
    frames: [
      { hip: [84, 100], lean: 78, arm: { to: [119, 128] }, arm2: { to: [126, 123] }, leg: { to: [96, 146], toe: 90 }, leg2: { angles: [0, -90] } },
      { hip: [84, 100], lean: 78, arm: { to: [101, 99] }, arm2: { to: [126, 123] }, leg: { to: [96, 146], toe: 90 }, leg2: { angles: [0, -90] } },
    ],
    grip: 'dumbbell', oneHand: true, props: [{ type: 'bench', x: [52, 138], y: 131, w: 19, z: -7 }], work: ['torso'],
    steps: ['Un genou et une main sur le banc, dos plat.', 'Tire l’haltère vers la hanche, coude près du corps.', 'Redescends bras tendu sans tourner le buste.'],
    avoid: 'Hausser l’épaule ou faire pivoter le dos.',
  },
  36: {
    axis: [1, 0, 0],
    view: 'front',
    frames: [
      { hip: [100, 92], arm: { angles: [8, 12] }, leg: { to: [107, 146] } },
      { hip: [100, 92], arm: { angles: [84, 92] }, leg: { to: [107, 146] } },
    ],
    grip: 'dumbbell', work: ['shoulder'],
    steps: ['Debout, un haltère dans chaque main, coudes à peine fléchis.', 'Monte les bras sur les côtés jusqu’à hauteur d’épaules.', 'Redescends lentement, sans relâcher en bas.'],
    avoid: 'Prendre de l’élan ou monter les épaules vers les oreilles. Va léger.',
  },
  37: {
    frames: curl, grip: 'hammer', work: ['arm'],
    steps: ['Debout, paumes face à face.', 'Monte les haltères en gardant les pouces vers le haut et les coudes fixes.', 'Redescends en 2 à 3 secondes.'],
    avoid: 'Balancer le buste pour finir la série.',
  },
  38: {
    view: 'front',
    frames: [
      { hip: [100, 92], arm: { to: [130, 47] }, leg: { to: [107, 146] } },
      { hip: [100, 92], arm: { to: [114, 18] }, leg: { to: [107, 146] } },
    ],
    grip: 'dumbbell', work: ['shoulder', 'arm'],
    steps: ['Haltères à hauteur d’oreilles, avant-bras à la verticale.', 'Pousse vers le haut, abdos serrés.', 'Redescends en contrôlant jusqu’aux oreilles.'],
    avoid: 'Cambrer le bas du dos.',
  },
  39: {
    hands: 5,
    frames: [
      { ...stand, arm: { angles: [172, 180] } },
      { ...stand, arm: { angles: [172, 305] } },
    ],
    grip: 'dumbbell', work: ['arm'],
    steps: ['Haltère au-dessus de la tête, bras tendus, tenu à deux mains.', 'Plie les coudes pour descendre l’haltère derrière la tête.', 'Tends les bras sans bouger les coudes.'],
    avoid: 'Écarter les coudes ou creuser le dos.',
  },
  40: {
    frames: [
      { shoulder: [83, 77], lean: -6, arm: { to: [79, 114] }, leg: { to: [134, 146], toe: 150 } },
      { shoulder: [86, 97], lean: -6, arm: { to: [79, 114] }, leg: { to: [134, 146], toe: 150 } },
    ],
    props: [{ type: 'bench', x: [36, 82], y: 117 }], work: ['arm'],
    steps: ['Mains au bord du banc, fesses juste devant, jambes allongées.', 'Descends jusqu’à avoir les bras presque à l’horizontale.', 'Pousse pour tendre les bras, dos près du banc.'],
    avoid: 'Descendre trop bas : ça tire fort sur l’avant des épaules.',
  },
  41: {
    frames: hinge([110, 126]), grip: 'dumbbell', work: ['leg'],
    steps: ['Debout, haltères devant les cuisses, genoux à peine fléchis.', 'Recule les fesses, dos plat, haltères près des jambes.', 'Arrête quand l’arrière des cuisses tire, puis pousse les hanches vers l’avant.'],
    avoid: 'Arrondir le dos ou transformer le geste en squat.',
  },
  42: {
    frames: [
      { shoulder: [66, 143], lean: -90, arm: { to: [104, 146] }, leg: { to: [132, 146], toe: 90 }, nod: 0 },
      { shoulder: [66, 141], lean: -121, arm: { to: [104, 146] }, leg: { to: [132, 146], toe: 90 }, nod: 31 },
    ],
    work: ['leg'],
    steps: ['Sur le dos, genoux fléchis, pieds à plat.', 'Pousse dans les talons pour monter le bassin.', 'Serre les fessiers une seconde, puis redescends.'],
    avoid: 'Cambrer le dos en haut : aligne épaules, bassin et genoux.',
  },
  43: {
    frames: [
      { hip: [87, 131.5], lean: 57, arm: { to: [124, 147] }, leg: { angles: [-57, -135] } },
      { hip: [90.7, 141.5], lean: 81, arm: { to: [124, 147] }, leg: { angles: [-81, -142] } },
    ],
    work: ['torso', 'arm'],
    steps: ['Genoux au sol, corps droit des genoux à la tête.', 'Descends la poitrine près du sol, coudes à environ 45° du buste.', 'Pousse en gardant les fessiers serrés.'],
    avoid: 'Plier aux hanches. Quand tu en fais 15 propres, passe aux pompes classiques.',
  },
  44: {
    frames: [
      { hip: [92, 98], lean: 5, arm: { angles: [-32, 48] }, leg: { to: [112, 146], toe: 90 }, leg2: { to: [58, 116], toe: -60 } },
      { hip: [90, 121], lean: 12, arm: { angles: [-32, 48] }, leg: { to: [112, 146], toe: 90 }, leg2: { to: [58, 116], toe: -60 } },
    ],
    props: [{ type: 'bench', x: [30, 68], y: 121 }], work: ['leg'],
    steps: ['Le dessus du pied arrière sur un banc ou une chaise, l’autre pied loin devant.', 'Descends à la verticale jusqu’à avoir la cuisse avant à l’horizontale.', 'Pousse dans le talon avant.'],
    avoid: 'Pousser avec la jambe arrière, ou rapprocher trop le pied avant du banc.',
  },
  45: {
    frames: [
      { hip: [100, 92], lean: 0, arm: { angles: [3, 6] }, leg: { to: [100, 146], toe: 90 } },
      { hip: [102, 85], lean: 0, arm: { angles: [3, 6] }, leg: { to: [102, 139], toe: 40 } },
    ],
    duration: 2.6, work: ['calf'],
    steps: ['Debout, pieds à largeur de hanches, une main au mur si besoin.', 'Monte sur l’avant des pieds, le plus haut possible.', 'Garde une seconde, puis redescends lentement.'],
    avoid: 'Rebondir en bas. Trop facile : fais-le sur une jambe ou au bord d’une marche.',
  },
  46: {
    pose: (t) => ({ hip: [100, 142], lean: -76, arm: { angles: [-104, -104] }, leg: { angles: [102 + wave(t), 102 + wave(t)], toe: 100 } }),
    duration: 4, work: ['torso'],
    steps: ['Sur le dos, plaque le bas du dos au sol.', 'Décolle les épaules et les jambes tendues, bras derrière la tête.', 'Tiens la position en respirant par petites bouffées.'],
    avoid: 'Laisser le dos se creuser. Trop dur : plie les genoux ou ramène les bras devant.',
  },
  47: {
    frames: [
      { hip: [94, 143], lean: 90, arm: { angles: [90, 90] }, leg: { angles: [-90, -90], toe: -80 } },
      { hip: [94, 143], lean: 76, nod: 6, arm: { angles: [104, 106] }, leg: { angles: [-101, -103], toe: -95 } },
    ],
    work: ['torso'],
    steps: ['Sur le ventre, bras tendus devant.', 'Décolle en même temps les bras, la poitrine et les jambes.', 'Garde une à deux secondes, puis redescends.'],
    avoid: 'Lancer le mouvement ou casser la nuque vers l’arrière : regarde le sol.',
  },
  48: {
    pose: (t) => ({ shoulder: [117, 110 + 0.6 * wave(t)], lean: 171, arm: { to: [118, 147] }, leg: { angles: [189, 189] } }),
    duration: 4, props: [{ type: 'line', from: [90, -4], to: [90, 152], w: 90 }], work: ['shoulder', 'arm'],
    steps: ['À quatre pattes dos au mur, pose les pieds contre le mur et marche vers le haut.', 'Rapproche les mains du mur, ventre face au mur, corps gainé.', 'Pousse fort dans le sol, épaules près des oreilles, et tiens.'],
    avoid: 'Creuser le dos ou monter fatigué. Redescends en marchant avec les pieds, avant de lâcher.',
  },
  49: {
    frames: [
      { hip: [112.6, 134.4], lean: -81.6, arm: { to: [86, 93] }, leg: { to: [166, 142], toe: 165 } },
      { hip: [117.4, 119.5], lean: -64, arm: { to: [86, 93] }, leg: { to: [166, 142], toe: 165 } },
    ],
    rise: 0.03, props: [{ type: 'line', from: [46, 90], to: [126, 90], w: 52 }, { type: 'line', from: [52, 90], to: [52, 150], thin: true, pair: 22 }, { type: 'line', from: [120, 90], to: [120, 150], thin: true, pair: 22 }], work: ['torso', 'arm'],
    steps: ['Allongé sous une table solide, attrape le bord, corps droit, talons au sol.', 'Tire la poitrine vers le bord en serrant les omoplates.', 'Redescends lentement, bras tendus.'],
    avoid: 'Une table légère ou bancale : teste-la d’abord. Trop dur : plie les genoux.',
  },
  50: {
    stacked: true,
    pose: (t) => ({ ...plank(127 + 0.7 * wave(t), { angles: [0, 90] }, [40, 142]), arm2: { angles: [178, 180] } }),
    duration: 4, work: ['torso'],
    steps: ['Sur le côté, avant-bras au sol, coude sous l’épaule.', 'Monte le bassin : corps droit de la tête aux pieds.', 'Tiens, puis change de côté.'],
    avoid: 'Laisser descendre le bassin. Trop dur : pose le genou du bas.',
  },
}

// Fin de séance.
export const CELEBRATION = {
  view: 'front',
  frames: [
    { hip: [100, 98], arm: { angles: [60, 130] }, leg: { to: [110, 146] } },
    { hip: [100, 78], arm: { angles: [142, 160] }, leg: { to: [116, 128] } },
  ],
  duration: 1.2,
  work: [],
}
