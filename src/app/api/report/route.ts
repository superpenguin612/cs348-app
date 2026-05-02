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
    if (ids.length > 0) showWhere.genres = { some: { genreId: { in: ids } } };
  }
  if (yearMin !== null && !isNaN(parseInt(yearMin))) {
    showWhere.year = { ...((showWhere.year as object) ?? {}), gte: parseInt(yearMin) };
  }
  if (yearMax !== null && !isNaN(parseInt(yearMax))) {
    showWhere.year = { ...((showWhere.year as object) ?? {}), lte: parseInt(yearMax) };
  }
  if (type === "TV" || type === "MOVIE") showWhere.type = type;
  if (Object.keys(showWhere).length > 0) where.show = showWhere;

  // REPEATABLE READ: all three queries see the same consistent snapshot so
  // the entry list and its aggregate stats can never disagree mid-transaction.
  const [entries, statusGroups, aggregate] = await prisma.$transaction(
    [
      prisma.watchStatus.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        include: {
          show: { include: { genres: { include: { genre: true } } } },
        },
      }),
      prisma.watchStatus.groupBy({
        by: ["status"],
        where,
        orderBy: { status: "asc" },
        _count: { _all: true },
      }),
      prisma.watchStatus.aggregate({
        where,
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );

  const countByStatus: Record<string, number> = {
    WANT_TO_WATCH: 0,
    WATCHING: 0,
    WATCHED: 0,
  };
  for (const g of statusGroups) {
    const count = g._count as { _all: number };
    countByStatus[g.status] = count._all;
  }

  const stats = {
    totalEntries: (aggregate._count as { _all: number })._all,
    countByStatus,
    averageRating:
      aggregate._avg.rating !== null ? Number(aggregate._avg.rating).toFixed(1) : null,
  };

  return NextResponse.json({ entries, stats });
}
