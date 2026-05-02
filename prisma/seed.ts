import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Genres
  const genreNames = [
    "Action",
    "Drama",
    "Comedy",
    "Sci-Fi",
    "Horror",
    "Thriller",
    "Animation",
    "Documentary",
    "Crime",
    "Fantasy",
  ];

  const genres: Record<string, number> = {};
  for (const name of genreNames) {
    const genre = await prisma.genre.upsert({
      where: { name },
      create: { name },
      update: {},
    });
    genres[name] = genre.id;
  }

  console.log("Genres seeded:", genreNames.length);

  // Shows
  const showsData = [
    {
      title: "Breaking Bad",
      type: "TV" as const,
      year: 2008,
      description:
        "A chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine to secure his family's future.",
      totalSeasons: 5,
      totalEpisodes: 62,
      tmdbId: 1396,
      posterUrl: "https://image.tmdb.org/t/p/w300/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
      genreNames: ["Drama", "Crime", "Thriller"],
      seasons: [
        { seasonNumber: 1, episodeCount: 7, releaseYear: 2008 },
        { seasonNumber: 2, episodeCount: 13, releaseYear: 2009 },
        { seasonNumber: 3, episodeCount: 13, releaseYear: 2010 },
        { seasonNumber: 4, episodeCount: 13, releaseYear: 2011 },
        { seasonNumber: 5, episodeCount: 16, releaseYear: 2012 },
      ],
    },
    {
      title: "The Office",
      type: "TV" as const,
      year: 2005,
      description:
        "A mockumentary on a group of typical office workers, where the workday consists of ego clashes, romantic subplots, and constant discussions about the managers.",
      totalSeasons: 9,
      totalEpisodes: 201,
      tmdbId: 2316,
      posterUrl: "https://image.tmdb.org/t/p/w300/7DJKHzAi83BmQrWLrYYOqcoKfhR.jpg",
      genreNames: ["Comedy", "Drama"],
      seasons: [
        { seasonNumber: 1, episodeCount: 6, releaseYear: 2005 },
        { seasonNumber: 2, episodeCount: 22, releaseYear: 2005 },
        { seasonNumber: 3, episodeCount: 25, releaseYear: 2006 },
        { seasonNumber: 4, episodeCount: 19, releaseYear: 2007 },
        { seasonNumber: 5, episodeCount: 28, releaseYear: 2008 },
        { seasonNumber: 6, episodeCount: 26, releaseYear: 2009 },
        { seasonNumber: 7, episodeCount: 26, releaseYear: 2010 },
        { seasonNumber: 8, episodeCount: 24, releaseYear: 2011 },
        { seasonNumber: 9, episodeCount: 25, releaseYear: 2012 },
      ],
    },
    {
      title: "Stranger Things",
      type: "TV" as const,
      year: 2016,
      description:
        "When a young boy disappears, his mother, a police chief, and his friends must confront terrifying supernatural forces in order to get him back.",
      totalSeasons: 4,
      totalEpisodes: 34,
      tmdbId: 66732,
      posterUrl: "https://image.tmdb.org/t/p/w300/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
      genreNames: ["Drama", "Sci-Fi", "Horror", "Fantasy"],
      seasons: [
        { seasonNumber: 1, episodeCount: 8, releaseYear: 2016 },
        { seasonNumber: 2, episodeCount: 9, releaseYear: 2017 },
        { seasonNumber: 3, episodeCount: 8, releaseYear: 2019 },
        { seasonNumber: 4, episodeCount: 9, releaseYear: 2022 },
      ],
    },
    {
      title: "Black Mirror",
      type: "TV" as const,
      year: 2011,
      description:
        "An anthology series exploring a twisted, high-tech near-future where humanity's greatest innovations and darkest instincts collide.",
      totalSeasons: 6,
      totalEpisodes: 27,
      tmdbId: 42009,
      posterUrl: "https://image.tmdb.org/t/p/w300/7PRddO7z7MCBMznr1Lnn0Kby2bN.jpg",
      genreNames: ["Drama", "Sci-Fi", "Thriller"],
      seasons: [
        { seasonNumber: 1, episodeCount: 3, releaseYear: 2011 },
        { seasonNumber: 2, episodeCount: 3, releaseYear: 2013 },
        { seasonNumber: 3, episodeCount: 6, releaseYear: 2016 },
        { seasonNumber: 4, episodeCount: 6, releaseYear: 2017 },
        { seasonNumber: 5, episodeCount: 3, releaseYear: 2019 },
        { seasonNumber: 6, episodeCount: 6, releaseYear: 2023 },
      ],
    },
    {
      title: "Inception",
      type: "MOVIE" as const,
      year: 2010,
      description:
        "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
      totalSeasons: null,
      totalEpisodes: null,
      tmdbId: 27205,
      posterUrl: "https://image.tmdb.org/t/p/w300/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
      genreNames: ["Action", "Sci-Fi", "Thriller"],
      seasons: [],
    },
    {
      title: "The Dark Knight",
      type: "MOVIE" as const,
      year: 2008,
      description:
        "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      totalSeasons: null,
      totalEpisodes: null,
      tmdbId: 155,
      posterUrl: "https://image.tmdb.org/t/p/w300/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
      genreNames: ["Action", "Crime", "Drama", "Thriller"],
      seasons: [],
    },
  ];

  for (const showData of showsData) {
    const { genreNames: showGenreNames, seasons, ...showFields } = showData;

    const show = await prisma.show.upsert({
      where: { tmdbId: showFields.tmdbId },
      create: showFields,
      update: showFields,
    });

    // Link genres
    for (const genreName of showGenreNames) {
      const genreId = genres[genreName];
      if (genreId) {
        await prisma.showGenre.upsert({
          where: { showId_genreId: { showId: show.id, genreId } },
          create: { showId: show.id, genreId },
          update: {},
        });
      }
    }

    // Create seasons for TV shows
    for (const season of seasons) {
      await prisma.season.upsert({
        where: { showId_seasonNumber: { showId: show.id, seasonNumber: season.seasonNumber } },
        create: { showId: show.id, ...season },
        update: {},
      });
    }
  }

  console.log("Shows seeded:", showsData.length);
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
