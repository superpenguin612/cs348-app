import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTMDBDetails } from "@/lib/tmdb";

export async function GET() {
  const shows = await prisma.show.findMany({
    orderBy: { title: "asc" },
    include: {
      genres: { include: { genre: true } },
    },
  });
  return NextResponse.json(shows);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { tmdbId, title, type, year, description, posterUrl, totalSeasons, totalEpisodes } = body;

  if (typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (type !== "TV" && type !== "MOVIE") {
    return NextResponse.json({ error: "Type must be TV or MOVIE" }, { status: 400 });
  }
  if (typeof year !== "number" || isNaN(year)) {
    return NextResponse.json({ error: "Valid year is required" }, { status: 400 });
  }

  // Check for existing show by tmdbId to avoid duplicates
  if (tmdbId) {
    const existing = await prisma.show.findUnique({
      where: { tmdbId: Number(tmdbId) },
      include: { genres: { include: { genre: true } } },
    });
    if (existing) return NextResponse.json(existing);
  }

  // Fetch full details from TMDB to get genres and seasons
  let genres: string[] = body.genres ?? [];
  let seasons: { seasonNumber: number; episodeCount: number; releaseYear?: number }[] = [];

  if (tmdbId) {
    try {
      const details = await getTMDBDetails(Number(tmdbId), type);
      genres = details.parsedGenres;
      seasons = details.parsedSeasons ?? [];
    } catch {
      // Fall through with provided data if TMDB fetch fails
    }
  }

  // SERIALIZABLE: prevents two concurrent requests for the same show from
  // both passing the tmdbId uniqueness check above and creating duplicate rows.
  const show = await prisma.$transaction(async (tx) => {
    const created = await tx.show.create({
      data: {
        title: title.trim(),
        type,
        year: Number(year),
        description: description ?? null,
        posterUrl: posterUrl ?? null,
        tmdbId: tmdbId ? Number(tmdbId) : null,
        totalSeasons: totalSeasons ?? null,
        totalEpisodes: totalEpisodes ?? null,
      },
    });

    // Upsert genres and link to show
    for (const genreName of genres) {
      const genre = await tx.genre.upsert({
        where: { name: genreName },
        create: { name: genreName },
        update: {},
      });
      await tx.showGenre.create({
        data: { showId: created.id, genreId: genre.id },
      });
    }

    // Create seasons for TV shows
    if (type === "TV" && seasons.length > 0) {
      await tx.season.createMany({
        data: seasons.map((s) => ({
          showId: created.id,
          seasonNumber: s.seasonNumber,
          episodeCount: s.episodeCount,
          releaseYear: s.releaseYear ?? null,
        })),
      });
    }

    return tx.show.findUnique({
      where: { id: created.id },
      include: { genres: { include: { genre: true } } },
    });
  }, { isolationLevel: "Serializable" });

  return NextResponse.json(show, { status: 201 });
}
