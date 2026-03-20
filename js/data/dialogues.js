// ============================================================
// DIALOGUES — Dialogue trees for NPCs
// ============================================================
const DIALOGUES_DATA = {
    beach_survivor: {
        name: 'Survivant',
        lines: [
            {
                text: "Oh mon Dieu, quelqu'un ! Ils sont partout... les rituels, le sang...",
                next: 1,
            },
            {
                text: "Et le pire ? Le catering est HORRIBLE. Même pas de buffet correct.",
                next: 2,
            },
            {
                text: "Le manoir est au nord. C'est là que les gros bonnets se planquent. Bonne chance !",
                choices: [
                    { text: "Merci. Je vais tous les buter.", next: 3 },
                    { text: "T'as pas une arme ?", next: 4 },
                ],
            },
            {
                text: "C'est l'attitude qu'il faut ! Allez, fonce !",
                next: null,
            },
            {
                text: "J'avais un couteau mais... j'ai préféré le garder pour le fromage. Désolé.",
                next: null,
            },
        ],
    },
    mansion_informant: {
        name: 'Informateur',
        lines: [
            {
                text: "Psst ! Par ici. Je bosse ici depuis des années. Je sais tout.",
                next: 1,
            },
            {
                text: "Le boss est en bas. Au sous-sol. Cherche la porte derrière la bibliothèque.",
                next: 2,
            },
            {
                text: "Oui, derrière la bibliothèque. Classique, je sais. Ces types n'ont aucune originalité.",
                choices: [
                    { text: "Pourquoi tu m'aides ?", next: 3 },
                    { text: "Compris. Bibliothèque.", next: 4 },
                ],
            },
            {
                text: "Parce que ça fait 5 ans qu'on me doit mon 13ème mois. LA VENGEANCE.",
                next: null,
            },
            {
                text: "Tu trouveras des munitions dans les chambres. Ils en planquent partout, les paranos.",
                next: null,
            },
        ],
    },
    tunnel_prisoner: {
        name: 'Prisonnier',
        lines: [
            {
                text: "Hé ! HÉ ! Tu viens me libérer ?! Ça fait 3 ans que je suis là !",
                next: 1,
            },
            {
                text: "Le WiFi est INEXISTANT. Tu imagines ? 3 ans sans WiFi. L'enfer.",
                next: 2,
            },
            {
                text: "La salle rituelle est au bout du tunnel. Le Grand Maître y fait ses trucs chelous.",
                choices: [
                    { text: "Ses trucs chelous ?", next: 3 },
                    { text: "Tiens bon, je reviens.", next: 4 },
                ],
            },
            {
                text: "Des chants, des bougies, des sacrifices... et du karaoké le jeudi. C'est le karaoké le pire.",
                next: null,
            },
            {
                text: "C'est ce qu'a dit le dernier gars aussi. Il est jamais revenu. Mais bon... bonne chance !",
                next: null,
            },
        ],
    },
};

// Enemy bark phrases (random selection)
const ENEMY_BARKS = [
    "Pour le Grand Maître !",
    "INTRUS !",
    "Il a un FUSIL ?!",
    "Attrapez-le !",
    "Tuez-le !",
    "Personne ne quitte l'île !",
    "Le sacrifice est LÀ !",
    "ALERTEEE !",
];
