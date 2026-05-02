import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user.id);
  const params = req.nextUrl.searchParams;

  const status = params.get("status");
  const genreIdsParam = params.get("genreIds");
  const ratingMin = params.get("ratingMin");
  const ratingMax = params.get("ratingMax");
  const yearMin = params.get("yearMin");
  const yearMax = params.get("yearMax");
  const type = params.get("type");

  const where: Prisma.WatchStatusWhereInput = { userId };

  if (status && ["WANT_TO_WATCH", "WATCHING", "WATCHED"].includes(status)) {
    where.status = status as "WANT_TO_WATCH" | "WATCHING" | "WATCHED";
  }

  if (ratingMin !== null && !isNaN(parseFloat(ratingMin))) {
    where.rating = { ...((where.rating as object) ?? {}), gte: parseFloat(ratingMin) };
  }
  if (ratingMax !== null && !isNaN(parseFloat(ratingMax))) {
    where.rating = { ...((where.rating as object) ?? {}), lte: parseFloat(ratingMax) };
  }

  const showWhere: Prisma.ShowWhereInput = {};
  if (genreIdsParam) {
    const ids = genreIdsParam.split(",").map(Number).filter((n) => !isNaN(n));
    if (ids.length > 0) {
      showWhere.genres = { some: { genreId: { in: ids } } };
    }
  }
  if (yearMin !== null && !isNaN(parseInt(yearMin))) {
    showWhere.year = { ...((showWhere.year as object) ?? {}), gte: parseInt(yearMin) };
  }
  if (yearMax !== null && !isNaN(parseInt(yearMax))) {
    showWhere.year = { ...((showWhere.year as object) ?? {}), lte: parseInt(yearMax) };
  }
  if (type === "TV" || type === "MOVIE") {
    showWhere.type = type;
  }

  if (Object.keys(showWhere).length > 0) {
    where.show = showWhere;
  }

  const entries = await prisma.watchStatus.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      show: {
        include: { genres: { include: { genre: true } } },
      },
    },
  });

  return NextResponse.json(entries);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = parseInt(session.user.id);
  const body = await req.json();
  const { showId, status, rating, notes, startDate, endDate, currentSeason, currentEpisode } = body;

  if (typeof showId !== "number") {
    return NextResponse.json({ error: "showId is required" }, { status: 400 });
  }
  if (!["WANT_TO_WATCH", "WATCHING", "WATCHED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const entry = await prisma.watchStatus.create({
    data: {
      userId,
      showId: Number(showId),
      status,
      rating: rating !== undefined && rating !== null ? parseFloat(rating) : null,
      notes: notes ?? null,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      currentSeason: currentSeason ?? null,
      currentEpisode: currentEpisode ?? null,
    },
    include: {
      show: { include: { genres: { include: { genre: true } } } },
    },
  });

  return NextResponse.json(entry, { status: 201 });
}
