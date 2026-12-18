import "server-only";
import { decryptValue, encryptValue } from "@/lib/crypto";
import { withUserDataKey } from "@/lib/crypto/key-store";
import { getWitaIsoWeek } from "@/lib/week";
import { storedTagsSchema } from "@/lib/validation/notes";
import { db } from "@/src/prisma/db";

export type DecryptedNote = {
  id: string;
  content: string;
  tags: string[];
  isoYear: number;
  isoWeek: number;
  happenedAt: Date;
  editedAt: Date | null;
};

export async function createNote(userId: string, content: string, tags: string[]): Promise<void> {
  const happenedAt = new Date();
  const { isoYear, isoWeek } = getWitaIsoWeek(happenedAt);

  await withUserDataKey(userId, async (key) => {
    const encryptedContent = encryptValue(content, key);
    const encryptedTags = encryptValue(JSON.stringify(tags), key);
    await db.orm.public.Note.create({
      userId,
      isoYear,
      isoWeek,
      happenedAt,
      contentCiphertext: encryptedContent.ciphertext,
      contentIv: encryptedContent.iv,
      contentAuthTag: encryptedContent.authTag,
      tagsCiphertext: encryptedTags.ciphertext,
      tagsIv: encryptedTags.iv,
      tagsAuthTag: encryptedTags.authTag,
    });
  });
}

export async function getNotesForUser(userId: string): Promise<DecryptedNote[]> {
  const rows = await db.orm.public.Note
    .select(
      "id", "userId", "isoYear", "isoWeek", "happenedAt",
      "contentCiphertext", "contentIv", "contentAuthTag",
      "tagsCiphertext", "tagsIv", "tagsAuthTag", "editedAt",
    )
    .where({ userId })
    .orderBy((note) => note.happenedAt.desc())
    .all();

  return withUserDataKey(userId, async (key) => rows.map((note) => {
    const content = decryptValue({
      ciphertext: note.contentCiphertext,
      iv: note.contentIv,
      authTag: note.contentAuthTag,
    }, key);
    const tagsValue = decryptValue({
      ciphertext: note.tagsCiphertext,
      iv: note.tagsIv,
      authTag: note.tagsAuthTag,
    }, key);
    const tags = storedTagsSchema.parse(JSON.parse(tagsValue));

    return {
      id: note.id,
      content,
      tags,
      isoYear: note.isoYear,
      isoWeek: note.isoWeek,
      happenedAt: note.happenedAt,
      editedAt: note.editedAt,
    };
  }));
}

export async function updateNote(userId: string, id: string, content: string, tags: string[]): Promise<boolean> {
  const encrypted = await withUserDataKey(userId, async (key) => ({
    content: encryptValue(content, key),
    tags: encryptValue(JSON.stringify(tags), key),
  }));
  const updated = await db.orm.public.Note.where({ id, userId }).update({
    contentCiphertext: encrypted.content.ciphertext,
    contentIv: encrypted.content.iv,
    contentAuthTag: encrypted.content.authTag,
    tagsCiphertext: encrypted.tags.ciphertext,
    tagsIv: encrypted.tags.iv,
    tagsAuthTag: encrypted.tags.authTag,
    editedAt: new Date(),
  });
  return Boolean(updated);
}

export async function deleteNote(userId: string, id: string): Promise<void> {
  await db.orm.public.Note.where({ id, userId }).delete();
}
