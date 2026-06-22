import { Note } from '../note/entities/note.entity';

export class NoteResource {
  static toResponse(note: Note): any {
    const { user, account, ..._ } = note;
    return {
      ..._,
      createdBy: user?.name,
      account: account?.fullName,
    };
  }

  static toCollection(notes: Note[]): any {
    return notes.map((note) => this.toResponse(note));
  }
}
