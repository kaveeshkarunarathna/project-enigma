import type { CuratedTranslation } from './types';

/**
 * French (draft, needs a native speaker's read). Informal "tu", with a
 * narrow no-break space (U+202F) before ? : ; as French typography wants.
 */
export const fr: CuratedTranslation = {
  prompts: {
    'any-01': 'Quelle phrase, ce soir, t’a fait ralentir ? Que crois-tu qu’elle te faisait ?',
    'any-02': 'Si tu pouvais poser une seule question à un personnage, lequel choisirais-tu, et que lui demanderais-tu ?',
    'any-03': 'Qu’attendais-tu ce soir qui n’est pas arrivé ?',
    'any-04': 'Décris la pièce que tu as imaginée en lisant. D’où venaient ces détails ?',
    'any-05': 'Qui, dans ta vie, comprendrait le mieux ce livre ? Pourquoi cette personne ?',
    'any-06': 'Que remarques-tu maintenant que tu ne remarquais pas en commençant ce livre ?',
    'any-07': 'Avec quel personnage es-tu le plus en désaccord ? Essaie de défendre son point de vue un instant.',
    'any-08': 'Comment te sentais-tu en refermant le livre ce soir, en un mot ? D’où vient ce mot ?',
    'any-09': 'Qu’aurais-tu fait autrement dans la scène que tu viens de lire ?',
    'any-10': 'Y a-t-il une question que ce livre pose sans jamais la dire tout haut ?',
    'any-11': 'Qu’est-ce qui t’a fait continuer ce soir, même pour quelques pages de plus ?',
    'any-12': 'Si ce chapitre était un lieu que tu pouvais visiter, irais-tu ? Y resterais-tu ?',
    'any-13': 'Note un mot de ce soir que tu aimerais employer plus souvent, et pourquoi.',
    'any-14': 'Qu’est-ce que ce livre t’a appris sur la patience, jusqu’ici ?',
    'any-15': 'Quel petit détail l’auteur a-t-il placé exprès, selon toi ? À quoi pourrait-il servir ?',
    'any-16': 'Que te dirais-tu à la première page, maintenant que tu es arrivé ici ?',
    'any-17': 'Quelque chose ce soir t’a-t-il rappelé un souvenir ? Écris quelques lignes à son sujet.',
    'any-18': 'Quel est le geste le plus courageux dans les pages de ce soir ? Était-il bruyant ou discret ?',
    'any-19': 'Quel passage t’a semblé le plus vrai, même si l’histoire est inventée ?',
    'any-20': 'Si tu arrêtais ce livre pour toujours maintenant, qu’est-ce qui te manquerait ?',

    'phi-01': 'Prends une idée de ce soir et mets-la à l’épreuve d’une de tes journées ordinaires. Tient-elle ?',
    'phi-02': 'Qu’est-ce qui changerait dans ta semaine si tu croyais complètement à l’idée de ce soir ?',
    'phi-03': 'Où l’auteur se trompe-t-il, selon toi, ou est-il au moins trop sûr de lui ?',
    'phi-04': 'Écris l’idée principale de ce soir en une phrase qu’un enfant de douze ans comprendrait.',
    'phi-05': 'Qu’est-ce qui dépend de toi demain, et qu’est-ce qui n’en dépend pas ?',
    'phi-06': 'Lesquelles de tes habitudes cet auteur louerait-il ? Lesquelles questionnerait-il ?',
    'phi-07': 'À quoi ressemble une bonne vie, d’après les pages de ce soir ? Es-tu d’accord ?',
    'phi-08': 'Nomme un sentiment que tu as eu aujourd’hui. Comment ce penseur le décrirait-il ?',
    'phi-09': 'Quelle question poserais-tu à cet auteur si tu le retrouvais autour d’un café ?',
    'phi-10': 'Y a-t-il une chose que tu as acceptée sans te demander pourquoi ? Demande-le-toi maintenant.',

    'cla-01': 'Qu’est-ce qui, dans les pages de ce soir, semble ancien, et qu’est-ce qui pourrait arriver aujourd’hui ?',
    'cla-02': 'Pourquoi, selon toi, les gens ont-ils gardé ce livre vivant si longtemps ?',
    'cla-03': 'Quel personnage trouverait le mieux sa place dans ta ville aujourd’hui ? Que ferait-il en premier ?',
    'cla-04': 'Que semble croire ce livre au sujet de l’amour, ou de l’argent ?',
    'cla-05': 'Y a-t-il eu un passage lent ce soir ? À quoi pourrait-il te préparer ?',
    'cla-06': 'Qui détient le pouvoir dans cette histoire, et comment le garde-t-il ?',
    'cla-07': 'Si tu réécrivais la scène de ce soir pour un film, que garderais-tu et que couperais-tu ?',
    'cla-08': 'Qu’est-ce qui t’a surpris dans la façon dont les gens se parlaient dans ce livre ?',
    'cla-09': 'Quelle règle de ce monde aimerais-tu le plus enfreindre ?',
    'cla-10': 'De quoi l’auteur avait-il peur, selon toi, quand il a écrit ceci ?',

    'fan-01': 'Que coûte la magie dans ce monde ? Le prix est-il juste ?',
    'fan-02': 'Quel lieu de ce monde visiterais-tu en premier, et qu’emporterais-tu ?',
    'fan-03': 'Quel problème bien réel se cache dans celui-ci, inventé ?',
    'fan-04': 'Qui est la personne la plus ordinaire de cette histoire ? Pourquoi pourrait-elle compter le plus ?',
    'fan-05': 'Si tu avais un petit enchantement pour ta vie de tous les jours, lequel serait-ce ?',
    'fan-06': 'Que signifie « chez soi » pour les personnages, jusqu’ici ?',
    'fan-07': 'Quel monstre ou quel méchant comprends-tu un peu trop bien ?',
    'fan-08': 'Quelle vieille histoire ou quel mythe le chapitre de ce soir fait-il résonner pour toi ?',
    'fan-09': 'Que refuserais-tu de faire, même pour sauver ce monde ?',
    'fan-10': 'Dessine une carte rapide avec des mots : qu’y a-t-il au nord de l’endroit où se trouve l’histoire ?',

    'sci-01': 'Quelle invention de ce livre voudrais-tu avoir, et laquelle te ferait peur ?',
    'sci-02': 'Qu’est-ce que ce futur a de juste sur les gens, même si la technologie se trompe ?',
    'sci-03': 'Si ce monde devenait réel dans cinquante ans, quelle petite chose ferais-tu aujourd’hui ?',
    'sci-04': 'Qui est laissé de côté dans ce futur ? Qu’en dirait-il ?',
    'sci-05': 'Quelle question sur ce que c’est qu’être humain le chapitre de ce soir pose-t-il ?',
    'sci-06': 'Quelle règle de ce monde changerait le plus ton quotidien ?',
    'sci-07': 'Ce livre est-il plein d’espoir, ou te met-il en garde ? Où le vois-tu ?',
    'sci-08': 'Décris un son de ce monde que tu imagines mais que le livre ne mentionne jamais.',
    'sci-09': 'Qu’est-ce qui te manquerait le plus d’aujourd’hui si tu vivais dans ce futur ?',
    'sci-10': 'À quel personnage confierais-tu un vaisseau spatial ? À qui pas ?',
  },
  paths: {
    stoics: {
      version: 1,
      title: 'Premiers pas avec les stoïciens',
      subtitle: 'Une philosophie calme et pratique pour les jours ordinaires',
      description:
        'Quatre livres de penseurs qui ont écrit sur ce qui dépend de nous et ce qui n’en dépend pas. Des chapitres courts, faciles à lire un peu chaque soir.',
      notes: [
        'Un manuel qui se termine en une soirée. Les idées sur lesquelles repose le reste du parcours.',
        'Un court essai sur le temps et la façon dont nous le dépensons. Une bonne deuxième étoile.',
        'Les notes intimes qu’un empereur s’écrivait à lui-même. Lis-en quelques-unes chaque soir ; il n’y a pas d’intrigue à perdre.',
        'Des lettres à un ami, chaleureuses et pratiques. Chacune se suffit à elle-même.',
      ],
    },
    'big-questions': {
      version: 1,
      title: 'Les questions qui ont tout commencé',
      subtitle: 'Là où commence la philosophie occidentale, et là où elle va',
      description:
        'D’un procès dans l’Athènes antique à un roman sur une jeune fille qui reçoit de mystérieuses lettres, ce parcours traverse les questions que l’on n’a jamais cessé de se poser.',
      notes: [
        'Socrate qui parle à son propre procès. Court, dramatique, et la meilleure porte d’entrée vers la philosophie.',
        'Un guide clair et bienveillant des grandes questions, écrit pour les débutants.',
        'Six courtes méditations qui cherchent une seule chose dont on puisse être sûr.',
        'Un banquet où les invités parlent de l’amour, chacun à son tour.',
        'Un roman qui relie tout le parcours. Prends ton temps.',
      ],
    },
    'short-classics': {
      version: 1,
      title: 'Classiques courts pour longues soirées',
      subtitle: 'Des livres célèbres à finir en une ou deux semaines',
      description:
        'Les classiques font moins peur quand ils sont courts. Chacun se lit en quelques soirs, et chacun laisse une trace.',
      notes: [
        'Étrange dès la première ligne, et seulement quelques soirées.',
        'Des phrases simples, une longue lutte, et beaucoup de non-dits.',
        'L’amitié et l’espoir, racontés presque comme une pièce de théâtre.',
        'Un court roman qui demande ce qu’est une vie bien vécue. Une douce entrée chez Tolstoï.',
        'Un voyage rapide et drôle qui se moque de l’optimisme facile.',
      ],
    },
    'great-novels': {
      version: 1,
      title: 'Vers les grands romans',
      subtitle: 'Cinq longs classiques, une étoile à la fois',
      description:
        'Pour quand tu te sens prêt pour de plus gros livres. Le parcours commence par le plus court et mène à l’un des plus longs. Prends autant de soirs qu’il le faut.',
      notes: [
        'Écrit par une jeune femme de dix-neuf ans, et toujours troublant. Le plus court des cinq.',
        'Des dialogues vifs et drôles. Lis-les à voix haute dans ta tête.',
        'Une narratrice qui s’adresse directement à toi, et une maison pleine de secrets.',
        'Un livre tendu qui vit à l’intérieur d’un esprit tourmenté.',
        'L’étoile la plus longue de ce parcours. Ses nombreux chapitres courts le rendent plus facile qu’il n’y paraît.',
      ],
    },
    'other-worlds': {
      version: 1,
      title: 'Des portes vers d’autres mondes',
      subtitle: 'De la fantasy qui commence par une porte, une armoire ou une carte',
      description:
        'Des histoires où des gens ordinaires passent ailleurs. Un début court et inquiétant, puis des armoires, des magiciens et un héros très réticent.',
      notes: [
        'Une histoire courte et inquiétante, à propos d’une porte qui devrait rester fermée.',
        'Une porte classique vers un autre pays. Vite lu et facile à aimer.',
        'Un jeune magicien apprend que le pouvoir a un prix. Calme, profond et magnifiquement écrit.',
        'Un héros bien installé, entraîné dans un long voyage. La fin idéale de ce parcours.',
      ],
    },
    'myths-retold': {
      version: 1,
      title: 'Mythes racontés à nouveau',
      subtitle: 'Les vieux dieux et héros, racontés pour aujourd’hui',
      description:
        'Des écrivains d’aujourd’hui reviennent aux plus vieilles histoires. Commence par des récits courts, puis suis quelques vies que les mythes avaient laissées dans l’ombre.',
      notes: [
        'Des récits courts, un par soir. Des dieux rusés, bêtes et très humains.',
        'Une guerre célèbre racontée à travers une amitié profonde.',
        'Une déesse mineure devient l’héroïne de sa propre histoire.',
        'Un vieux mythe raconté par la sœur que personne n’écoutait. L’étoile la plus pensive d’ici.',
      ],
    },
    'classic-scifi': {
      version: 1,
      title: 'La science-fiction classique, en douceur',
      subtitle: 'Les livres qui nous ont appris à imaginer l’avenir',
      description:
        'D’un voyageur du temps victorien à une planète de sable. Chaque livre pose une grande question sur les gens en changeant une seule chose du monde.',
      notes: [
        'Court et étrange. Là où commence une grande partie de la science-fiction.',
        'Un monde qui brûle les livres, ce qui est une bonne raison d’en lire un.',
        'Des nouvelles liées entre elles, une par soir, sur les machines et les règles qu’on leur donne.',
        'Une planète froide, et un regard attentif sur ce que nous supposons les uns des autres.',
        'Le grand morceau. Tout un monde de politique, d’écologie et de prophétie.',
      ],
    },
    'minds-machines': {
      version: 1,
      title: 'Esprits et machines',
      subtitle: 'Ce que veut dire penser, ressentir et être une personne',
      description:
        'Des robots qui préfèrent regarder la télévision, un homme qui devient un génie et une amie artificielle qui contemple le soleil. De grandes questions racontées par des histoires très personnelles.',
      notes: [
        'Une histoire courte et drôle racontée par un robot de sécurité qui veut seulement qu’on le laisse tranquille.',
        'Racontée par des pages de journal qui changent à mesure que leur auteur change.',
        'Une enquête policière qui ne cesse de demander ce qui rend quelqu’un réel.',
        'Un livre calme et tendre, vu par les yeux d’une amie artificielle.',
      ],
    },
  },
};
