import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const entryId = parseInt(id);
  const userId = parseInt(session.user.id);

  if (isNaN(entryId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const existing = await prisma.watchStatus.findFirst({ where: { id: entryId, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { status, rating, notes, startDate, endDate, currentSeason, currentEpisode } = body;

  if (status && !["WANT_TO_WATCH", "WATCHING", "WATCHED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = await prisma.watchStatus.update({
    where: { id: entryId },
    data: {
      ...(status !== undefined && { status }),
      ...(rating !== undefined && { rating: rating !== null ? parseFloat(rating) : null }),
      ...(notes !== undefined && { notes }),
      ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
      ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
      ...(currentSeason !== undefined && { currentSeason }),
      ...(currentEpisode !== undefined && { currentEpisode }),
    },
    include: {
      show: { include: { genres: { include: { genre: true } } } },
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const entryId = parseInt(id);
  const userId = parseInt(session.user.id);

  if (isNaN(entryId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const existing = await prisma.watchStatus.findFirst({ where: { id: entryId, userId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const showId = existing.showId;

  // SERIALIZABLE: prevents a race where two users simultaneously delete the
  // last watch entry for the same show — both would see remaining === 0 and
  // try to delete the show. Serializable makes one retry, the other sees
  // remaining > 0 and skips the show delete.
  await prisma.$transaction(
    async (tx) => {
      await tx.watchStatus.delete({ where: { id: entryId } });

      const remaining = await tx.watchStatus.count({ where: { showId } });
      if (remaining === 0) {
        const showGenres = await tx.showGenre.findMany({ where: { showId }, select: { genreId: true } });
        const genreIds = showGenres.map((sg) => sg.genreId);

        await tx.show.delete({ where: { id: showId } });

        if (genreIds.length > 0) {
          await tx.genre.deleteMany({
            where: { id: { in: genreIds }, shows: { none: {} } },
          });
        }
      }
    },
    { isolationLevel: "Serializable" },
  );

  return NextResponse.json({ success: true });
}
