export const ALL_LANGUAGES = [
    "English",
    "French",
    "Spanish",
    "Portuguese",
    "Italian",
    "Swedish",
    "Dutch",
    "Turkish",
    "German",
    "Danish",
];

export const MYSTERY_PHRASES = [
    { text: "A warm cup of tea makes a rainy afternoon feel much calmer.", language: "English" },
    { text: "The quiet library on the corner stays open until nine every evening.", language: "English" },
    { text: "La boulangerie du quartier ouvre très tôt chaque matin.", language: "French" },
    { text: "Nous avons passé un merveilleux week-end près de la mer.", language: "French" },
    { text: "Me encanta escuchar música suave mientras camino por la ciudad.", language: "Spanish" },
    { text: "Mañana por la tarde vamos a cocinar juntos en casa.", language: "Spanish" },
    { text: "O café da manhã na padaria estava quentinho e delicioso.", language: "Portuguese" },
    { text: "Acho que vamos caminhar pela praia antes do pôr do sol.", language: "Portuguese" },
    { text: "Stasera cuciniamo la pasta fresca con pomodori e basilico.", language: "Italian" },
    { text: "Questa piccola piazza diventa bellissima al tramonto.", language: "Italian" },
    { text: "Vi dricker kaffe och pratar om sommaren vid sjön.", language: "Swedish" },
    { text: "Det börjar bli kallt ute, glöm inte din varma jacka.", language: "Swedish" },
    { text: "We fietsen elke ochtend langs de gracht naar ons werk.", language: "Dutch" },
    { text: "Het regent vandaag zachtjes, dus we blijven lekker binnen.", language: "Dutch" },
    { text: "Akşam yemeğinden sonra sahilde kısa bir yürüyüş yapalım.", language: "Turkish" },
    { text: "Sabah erken kalkıp taze bir fincan kahve içmeyi seviyorum.", language: "Turkish" },
    { text: "Am Wochenende fahren wir mit dem Zug in die Berge.", language: "German" },
    { text: "Dieses kleine Buch ist wirklich spannend und leicht zu lesen.", language: "German" },
    { text: "Det blæser lidt i dag, men solen skinner stadig over byen.", language: "Danish" },
    { text: "Jeg glæder mig til at besøge min familie på fredag.", language: "Danish" },
];

function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export function buildGameRounds(roundCount = 7) {
    return shuffle(MYSTERY_PHRASES)
        .slice(0, roundCount)
        .map((phrase) => {
            const distractors = shuffle(
                ALL_LANGUAGES.filter((lang) => lang !== phrase.language)
            ).slice(0, 3);
            return {
                ...phrase,
                options: shuffle([phrase.language, ...distractors]),
            };
        });
}