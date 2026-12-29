import { E1_THEORY_BLOCKS } from "./en4_e1_theory.mjs";
import { E1_MCQ_BLOCKS } from "./en4_e1_mcqs.mjs";

// English Language — Lecture 01: Parts of Speech (Noun)
// Theme: Maroon dominant cover

export const E1_DOC = {
  id: "E1",
  slug: "english-language-lecture-01-parts-of-speech-noun",
  theme: "maroon",
  subject: "English Language",
  lectureNum: "01",
  title: "Parts of Speech (Noun)",
  coverTopPill: "BCS • Bank • Primary • NTRCA & All Govt. Jobs",
  coverItems: [
    "Parts of Speech & Classification of Noun",
    "Proper, Common, Collective, Material & Abstract",
    "Countable, Uncountable & Identification Rules",
    "BCS, Non-Cadre, Primary & NTRCA Questions",
  ],
  endText: "THE END",
  blocks: [...E1_THEORY_BLOCKS, ...E1_MCQ_BLOCKS],
};
