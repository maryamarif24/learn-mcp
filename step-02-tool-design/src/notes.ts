import { z } from "zod";

const noteSchema = z.object({
  id: z.string().uuid(),
  customer: z.string(),
  content: z.string(),
  createdAt: z.string()
});

const noteMetadataSchema = z.object({
  customer: z.string(),
  createdAt: z.string()
});

export type Note = z.infer<typeof noteSchema>;

export type NoteSummary = {
  id: string;
  customer: string;
  createdAt: string;
};

export class InvalidStoredNoteError extends Error {
  constructor() {
    super("A stored note has invalid data.");
    this.name = "InvalidStoredNoteError";
  }
}

export async function createNote(
  notes: KVNamespace,
  customer: string,
  content: string
): Promise<Note> {
  const note: Note = {
    id: crypto.randomUUID(),
    customer,
    content,
    createdAt: new Date().toISOString()
  };

  await notes.put(`note:${note.id}`, JSON.stringify(note), {
    metadata: {
      customer: note.customer,
      createdAt: note.createdAt
    }
  });

  return note;
}

export async function getNote(
  notes: KVNamespace,
  id: string
): Promise<Note | null> {
  const stored = await notes.get(`note:${id}`);

  if (stored === null) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new InvalidStoredNoteError();
  }

  const result = noteSchema.safeParse(parsed);

  if (!result.success) {
    throw new InvalidStoredNoteError();
  }

  return result.data;
}

export async function listNotes(
  notes: KVNamespace,
  limit: number,
  cursor?: string
): Promise<{
  notes: NoteSummary[];
  nextCursor?: string;
}> {
  const result = await notes.list<{
    customer: string;
    createdAt: string;
  }>({
    prefix: "note:",
    limit,
    cursor
  });

  const summaries: NoteSummary[] = result.keys.map((key) => {
    const metadataResult = noteMetadataSchema.safeParse(key.metadata);

    if (!metadataResult.success) {
      throw new InvalidStoredNoteError();
    }

    return {
      id: key.name.slice("note:".length),
      customer: metadataResult.data.customer,
      createdAt: metadataResult.data.createdAt
    };
  });

  return {
    notes: summaries,
    ...(result.list_complete ? {} : { nextCursor: result.cursor })
  };
}

export async function deleteNote(
  notes: KVNamespace,
  id: string
): Promise<boolean> {
  const key = `note:${id}`;
  const existing = await notes.get(key);

  if (existing === null) {
    return false;
  }

  await notes.delete(key);
  return true;
}
