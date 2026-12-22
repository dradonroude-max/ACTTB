// =========================================================
// ACTT — NEWS DATA
// =========================================================

export interface NewsItem {
  date: string;
  dateLabel: string;
  category?: string;
  title: string;
  body: string[];
  author?: string;
  image?: string;
  imageFit?: "cover" | "contain";
  images?: string[];
  theme?: "halloween" | "default";
}

export const news: NewsItem[] = [
  {
    date: "2026-12-22",
    dateLabel: "22 déc. 2026",
    category: "Vie du club",
    title: "🎄 Fermeture pendant les vacances de Noël",
    body: [
      "Bonjour à tous,",
      "Le PING sera fermé pendant les vacances de Noël et du Nouvel An, soit du samedi 19 décembre au 4 janvier 2027.",
      "Je vous souhaite de très bonnes fêtes de fin d'année.",
      "Sportivement,",
    ],
    author: "Éric",
    image: "/images/news/fermeture-noel-2026.jpeg",
  },
  {
    date: "2026-12-22",
    dateLabel: "22 déc. 2026",
    category: "Vie du club",
    title: "🌲🎁 Pot de Noël au club",
    body: [
      "Un grand merci à tous pour ce beau moment partagé lors de notre pot de Noël au club.",
      "Échanges et bonne humeur étaient au rendez-vous pour clôturer l'année ensemble.",
      "Nous vous souhaitons de belles fêtes de fin d'année.",
      "À très bientôt pour la reprise des entraînements. 🏓",
    ],
    author: "Éric",
    image: "/images/gallery/photo-68.jpg",
  },
  {
    date: "2026-11-28",
    dateLabel: "28 nov. 2026",
    category: "Solidarité",
    title: "🎁 Un Noël pour tous : les boîtes de Noël solidaires",
    body: [
      "Le ping de Camphin participe à cette belle action : UN NOËL POUR TOUS.",
      "Pour quelques euros, vous pouvez si vous le souhaitez réunir dans une boîte à chaussures quelques petites attentions (un truc chaud, un truc bon, un loisir, un produit de beauté et un mot doux) qui seront remises aux personnes en grande difficulté le soir de Noël.",
      "N'hésitez pas à contacter le président Éric Rambure si vous souhaitez transmettre votre petit cadeau. Merci de préciser homme / femme / enfant afin de distribuer les boîtes aux bénéficiaires avec cohérence.",
      "Chaque geste compte ! Merci pour eux.",
    ],
    author: "Éric",
    image: "/images/news/boites-de-noel.webp",
    imageFit: "contain",
  },
  {
    date: "2026-10-21",
    dateLabel: "21 oct. 2026",
    category: "Événement",
    theme: "halloween",
    title: "🎃 Soirée Halloween pour les jeunes pongistes !",
    body: [
      "Le club de ping de Camphin-en-Carembault invite ses jeunes pongistes adhérents à venir fêter Halloween.",
      "Rendez-vous le jeudi 29 octobre à partir de 18h !",
      "Nous vous attendons avec votre masque ou votre chapeau afin de partager bonbons, rires, sorts et potion magique... sans oublier votre raquette !",
    ],
    author: "Éric",
    images: [
      "/images/news/halloween-invitation.jpg",
      "/images/news/halloween-masques.jpg",
    ],
  },
  {
    date: "2026-10-18",
    dateLabel: "18 oct. 2026",
    category: "Événement",
    title: "Remise du chèque Octobre Rose",
    body: [
      "Dans le cadre de la campagne Octobre rose, le club a remis ce matin la somme collectée lors de nos entraînements.",
      "Un grand merci à tous pour votre générosité et votre engagement.",
      "Merci aux adhérents qui ont participé à la marche organisée par la mairie en soutien à la lutte contre le cancer du sein.",
    ],
    author: "Éric",
    image: "/images/news/OR26.jpg",
  },
  {
    date: "2026-10-04",
    dateLabel: "4 oct. 2026",
    category: "Vie du club",
    title: "Octobre Rose : tous en rose le 13 octobre",
    body: [
      "Le PING s'associe à Octobre Rose. Tous en tee-shirt rose lors de l'entraînement du mardi 13 octobre prochain.",
      "Libre à chacun de participer à la grande marche du 17 octobre et d'apporter sa contribution à l'association Eollis de Phalempin, qui accompagne les personnes touchées par la maladie.",
    ],
    author: "Éric",
  },
];
