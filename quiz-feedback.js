(function (root, factory) {
    const api = factory();
    root.MJCQuizFeedback = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis === "undefined" ? this : globalThis, function () {
    const tiers = [
        {
            id: "excellent",
            minCorrect: 8,
            characters: [
                { name: "David", reference: "1 Samuel 17", story: "a affronté Goliath avec courage" },
                { name: "Salomon", reference: "1 Rois 3", story: "a demandé la sagesse" },
                { name: "Esther", reference: "Esther 4", story: "a agi avec courage pour son peuple" },
                { name: "Daniel", reference: "Daniel 6", story: "est resté fidèle dans l’épreuve" },
                { name: "Joseph", reference: "Genèse 41", story: "a persévéré jusqu’à devenir un guide" },
                { name: "Josué", reference: "Josué 1", story: "a conduit le peuple avec détermination" }
            ],
            openings: ["Eh", "Aïe champion", "On dit quoi", "Gbê est mieux que drap, voici"],
            jokes: [
                "même le chrono a demandé une pause au maquis",
                "tu as répondu plus vite qu’un wôrô-wôrô qui voit le feu passer au vert",
                "Goliath aurait déjà demandé le corrigé",
                "aujourd’hui, même le garba prend des notes",
                "ta série est plus propre qu’un gbaka sorti du lavage",
                "le tableau de score a voulu vérifier s’il ne s’était pas trompé",
                "même le maître du quiz a dit « y a pas drap »",
                "tu as mis les questions dans le gbê, sans palabre"
            ],
            endings: [
                "Garde ce niveau, le groupe te regarde !",
                "On va laisser un peu de points aux autres aussi 😄.",
                "Tu peux savourer la victoire, mais demain le quiz revient !",
                "Ça, c’est un score qui mérite un bon attiéké-poisson."
            ]
        },
        {
            id: "good",
            minCorrect: 5,
            characters: [
                { name: "Ruth", reference: "Ruth 1", story: "est restée fidèle à son engagement" },
                { name: "Déborah", reference: "Juges 4", story: "a guidé son peuple avec courage" },
                { name: "Abraham", reference: "Genèse 12", story: "a avancé avec confiance" },
                { name: "Pierre", reference: "Jean 21", story: "a appris et s’est relevé après ses erreurs" },
                { name: "Timothée", reference: "1 Timothée 4", story: "a grandi dans la foi et le service" },
                { name: "Samuel", reference: "1 Samuel 3", story: "a appris à écouter l’appel de Dieu" }
            ],
            openings: ["Eh", "Doucement", "On dit quoi", "Ça avance bien"],
            jokes: [
                "tu es sur la bonne route, même si le gbaka fait encore quelques arrêts",
                "le garba est chaud, et tes réponses commencent à l’être aussi",
                "tu as marqué des points sans faire palabre avec le chrono",
                "encore un petit effort et le quiz va t’appeler patron du maquis",
                "tu avances bien : même le wôrô-wôrô connaît déjà ton itinéraire",
                "les bonnes réponses sont là, elles arrivent comme les clients à midi",
                "tu as tenu la route; le prochain arrêt, c’est le haut du classement",
                "le quiz te respecte déjà, mais il garde encore quelques questions"
            ],
            endings: [
                "Continue comme ça, tu progresses pour de vrai.",
                "Demain, on remet ça sans se mettre la pression !",
                "Encore un peu de pratique et ça va faire gbê.",
                "Pas de drap : chaque bonne réponse compte."
            ]
        },
        {
            id: "progress",
            minCorrect: 1,
            characters: [
                { name: "Moïse", reference: "Exode 3–4", story: "a avancé malgré ses hésitations" },
                { name: "Gédéon", reference: "Juges 6", story: "a découvert son courage pas à pas" },
                { name: "Jonas", reference: "Jonas 3", story: "a reçu une nouvelle occasion de faire mieux" },
                { name: "Thomas", reference: "Jean 20", story: "a posé ses questions avant de croire" },
                { name: "Marthe", reference: "Luc 10", story: "a appris à s’arrêter pour écouter" },
                { name: "Zachée", reference: "Luc 19", story: "a choisi de changer de direction" }
            ],
            openings: ["Yako", "Eh", "Aïe", "Gbê est mieux que drap"],
            jokes: [
                "quelques réponses ont pris un gbaka dans la mauvaise direction",
                "le chrono a couru plus vite que le wôrô-wôrô à l’heure de pointe",
                "les questions t’ont fait palabre, mais elles ne t’ont pas bloqué",
                "au maquis, on reprend une commande; ici aussi, tu auras une nouvelle manche demain",
                "le garba est là, les points vont suivre avec un peu d’entraînement",
                "tu as déjà repéré les questions pièges; elles ne feront plus les malines",
                "même les grands ont commencé par apprendre, sans se décourager",
                "le score est encore en échauffement, comme un gbaka au premier démarrage"
            ],
            endings: [
                "Chaque jour, tu peux gagner en confiance.",
                "On ne lâche rien : demain est une nouvelle manche.",
                "Pas de drap, la progression est déjà lancée !",
                "Un peu de révision et tu vas surprendre le classement."
            ]
        },
        {
            id: "rebound",
            minCorrect: 0,
            characters: [
                { name: "Thomas", reference: "Jean 20", story: "a avancé en cherchant à comprendre" },
                { name: "Jonas", reference: "Jonas 3", story: "a eu une nouvelle occasion de repartir" },
                { name: "Gédéon", reference: "Juges 6", story: "a grandi en confiance malgré ses doutes" },
                { name: "Moïse", reference: "Exode 3–4", story: "a appris à avancer sans être parfait" },
                { name: "Pierre", reference: "Jean 21", story: "s’est relevé après un faux départ" },
                { name: "Zachée", reference: "Luc 19", story: "a su prendre une nouvelle direction" }
            ],
            openings: ["Yako", "Eh", "Aucun drap", "Doucement"],
            jokes: [
                "aujourd’hui, les bonnes réponses ont pris congé sans prévenir",
                "le quiz t’a fait un gbê, mais demain tu reviens avec le renfort",
                "même le garba a besoin d’un peu de temps pour bien cuire",
                "les questions ont gagné cette manche, pas toute la saison",
                "le wôrô-wôrô a raté le départ; demain, on reprend le trajet",
                "pas de points aujourd’hui, mais tu as trouvé quoi réviser",
                "le tableau de score est calme; prépare-toi à le réveiller demain",
                "ce n’est qu’un faux départ, pas la fin du match"
            ],
            endings: [
                "Revois quelques réponses et reviens demain, sans pression.",
                "On apprend aussi en se trompant : la prochaine manche t’attend.",
                "Demain, nouvelle tentative. Y a pas drap !",
                "La régularité va faire la différence."
            ]
        }
    ];

    const notPlayedJokes = [
        "le quiz t’attend encore : même David a dû entrer sur le terrain pour affronter Goliath",
        "la première manche est prête; viens marquer tes premiers points, sans palabre",
        "le tableau de score est encore au repos, comme le maquis avant midi",
        "ton défi de la semaine est là; le wôrô-wôrô du classement n’attend que toi"
    ];

    function hash(value) {
        let result = 2166136261;
        for (let index = 0; index < value.length; index += 1) {
            result ^= value.charCodeAt(index);
            result = Math.imul(result, 16777619);
        }
        return result >>> 0;
    }

    function getTier(correct) {
        return tiers.find((tier) => correct >= tier.minCorrect) || tiers[tiers.length - 1];
    }

    function getFeedback(result, player, usedMessages, usedCharacters) {
        const played = Boolean(result);
        const correct = played ? Math.max(0, Number(result.correct) || 0) : 0;
        const score = played ? Math.max(0, Number(result.score) || 0) : 0;
        const tier = getTier(correct);
        const name = String(player?.name || "joueur").replace(/[\r\n]+/g, " ").trim();
        const playerId = String(player?.id || name);
        const resultId = played
            ? String(result.id || result.dayKey || result.createdAt || `${correct}-${score}`)
            : "not-played";
        const seed = hash(`${playerId}|${resultId}|${correct}|${score}`);
        const messages = usedMessages || new Set();
        const characters = usedCharacters || new Set();
        const combinations = tier.characters.length * tier.openings.length *
            (played ? tier.jokes.length : notPlayedJokes.length) * tier.endings.length;

        for (let attempt = 0; attempt < combinations; attempt += 1) {
            let choice = (seed + attempt) % combinations;
            const character = tier.characters[choice % tier.characters.length];
            choice = Math.floor(choice / tier.characters.length);
            const opening = tier.openings[choice % tier.openings.length];
            choice = Math.floor(choice / tier.openings.length);
            const joke = played ? tier.jokes[choice % tier.jokes.length] : notPlayedJokes[choice % notPlayedJokes.length];
            choice = Math.floor(choice / (played ? tier.jokes.length : notPlayedJokes.length));
            const ending = tier.endings[choice % tier.endings.length];
            const message = played
                ? `${opening}, ${name} ! ${correct}/10 et ${score} points : ${character.name} (${character.reference}) ${character.story}; ${joke}. ${ending}`
                : `${opening}, ${name} ! ${character.name} (${character.reference}) ${character.story}; ${joke}. ${ending}`;
            if (messages.has(message)) continue;
            if (characters.has(character.name) && attempt < tier.characters.length) continue;
            messages.add(message);
            characters.add(character.name);
            return { tier: tier.id, character, joke: message };
        }

        const character = tier.characters[seed % tier.characters.length];
        const fallback = `${name}, ${correct}/10 et ${score} points : ${character.name} (${character.reference}) ${character.story}; ${tier.jokes[seed % tier.jokes.length]}.`;
        return { tier: tier.id, character, joke: fallback };
    }

    return { getFeedback };
});
