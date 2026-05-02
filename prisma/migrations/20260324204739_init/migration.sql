-- CreateEnum
CREATE TYPE "ShowType" AS ENUM ('TV', 'MOVIE');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('WANT_TO_WATCH', 'WATCHING', 'WATCHED');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(30) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shows" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "type" "ShowType" NOT NULL,
    "year" INTEGER NOT NULL,
    "description" TEXT,
    "totalSeasons" INTEGER,
    "totalEpisodes" INTEGER,
    "posterUrl" VARCHAR(500),
    "tmdbId" INTEGER,

    CONSTRAINT "shows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "genres" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "genres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "show_genres" (
    "showId" INTEGER NOT NULL,
    "genreId" INTEGER NOT NULL,

    CONSTRAINT "show_genres_pkey" PRIMARY KEY ("showId","genreId")
);

-- CreateTable
CREATE TABLE "seasons" (
    "id" SERIAL NOT NULL,
    "showId" INTEGER NOT NULL,
    "seasonNumber" INTEGER NOT NULL,
    "episodeCount" INTEGER NOT NULL,
    "releaseYear" INTEGER,

    CONSTRAINT "seasons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "watch_statuses" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "showId" INTEGER NOT NULL,
    "status" "Status" NOT NULL,
    "rating" DECIMAL(3,1),
    "notes" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "currentSeason" INTEGER,
    "currentEpisode" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "watch_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "showId" INTEGER NOT NULL,
    "seasonId" INTEGER,
    "rating" INTEGER NOT NULL,
    "reviewText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_username_idx" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "shows_tmdbId_key" ON "shows"("tmdbId");

-- CreateIndex
CREATE INDEX "shows_title_idx" ON "shows"("title");

-- CreateIndex
CREATE INDEX "shows_type_idx" ON "shows"("type");

-- CreateIndex
CREATE INDEX "shows_year_idx" ON "shows"("year");

-- CreateIndex
CREATE INDEX "shows_tmdbId_idx" ON "shows"("tmdbId");

-- CreateIndex
CREATE UNIQUE INDEX "genres_name_key" ON "genres"("name");

-- CreateIndex
CREATE UNIQUE INDEX "seasons_showId_seasonNumber_key" ON "seasons"("showId", "seasonNumber");

-- CreateIndex
CREATE INDEX "watch_statuses_userId_idx" ON "watch_statuses"("userId");

-- CreateIndex
CREATE INDEX "watch_statuses_status_idx" ON "watch_statuses"("status");

-- CreateIndex
CREATE INDEX "watch_statuses_rating_idx" ON "watch_statuses"("rating");

-- CreateIndex
CREATE UNIQUE INDEX "watch_statuses_userId_showId_key" ON "watch_statuses"("userId", "showId");

-- CreateIndex
CREATE INDEX "reviews_showId_idx" ON "reviews"("showId");

-- CreateIndex
CREATE INDEX "reviews_userId_idx" ON "reviews"("userId");

-- AddForeignKey
ALTER TABLE "show_genres" ADD CONSTRAINT "show_genres_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "show_genres" ADD CONSTRAINT "show_genres_genreId_fkey" FOREIGN KEY ("genreId") REFERENCES "genres"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seasons" ADD CONSTRAINT "seasons_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_statuses" ADD CONSTRAINT "watch_statuses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "watch_statuses" ADD CONSTRAINT "watch_statuses_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_showId_fkey" FOREIGN KEY ("showId") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "seasons"("id") ON DELETE SET NULL ON UPDATE CASCADE;
