import chalk from "chalk";
import { Note } from "./model/Note.js";

export async function addNote(title, owner) {
  await Note.create({ title, owner });

  console.log(chalk.green("good"));
}

export async function getNotes() {
  const notes = await Note.find();

  return notes;
}

export async function removeNote(id, owner) {
  const result = await Note.deleteOne({ _id: id, owner });

  if (result.matchedCount === 0) {
    throw new Error(
      "Note not found or you do not have permission to delete it"
    );
  }

  console.log(chalk.bgRed("delete is good"));
}

export async function editeNote(id, title, owner) {
  const result = await Note.updateOne({ _id: id, owner }, { title });

  if (result.matchedCount === 0) {
    throw new Error("Note not found or you do not have permission to edit it");
  }

  console.log(chalk.bgRed("edit is good"));
}

export async function printNotes() {
  const notes = await getNotes();

  console.log(chalk.bgBlue("notes is g"));

  notes.forEach((note) => {
    console.log(chalk.blue(`id: ${note.id}, title: ${note.title}`));
  });
}


