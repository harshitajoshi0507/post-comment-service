/*
  Warnings:

  - A unique constraint covering the columns `[createdAt,id]` on the table `Comment` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[createdAt,id]` on the table `Post` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Comment_createdAt_id_unique" ON "Comment"("createdAt", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Post_createdAt_id_unique" ON "Post"("createdAt", "id");
