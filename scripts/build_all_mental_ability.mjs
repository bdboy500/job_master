import fs from "node:fs";
import path from "node:path";
import { normalizeAndValidateItem, deduplicateDataset } from "./mental_ability_utils.mjs";
import { verbalRemainingMcqs } from "./pdf_chunks/01_verbal_remaining.mjs";
import { mcqs as numericalMcqs } from "./pdf_chunks/02_numerical_ability.mjs";
import { mcqs as problemSolvingMcqs } from "./pdf_chunks/03_problem_solving.mjs";
import { spaceAbstractMechanicalMcqs } from "./pdf_chunks/04_space_abstract_mechanical.mjs";
import { spellingMiscPastBcsMcqs } from "./pdf_chunks/05_spelling_misc_past_bcs.mjs";

async function main() {
  const legacyPath = path.resolve(process.cwd(), "scripts/mental_ability_mcqs.json");
  const legacyMcqs = JSON.parse(fs.readFileSync(legacyPath, "utf8"));

  const sources = [
    ["legacy_json", legacyMcqs],
    ["01_verbal_remaining", verbalRemainingMcqs],
    ["02_numerical_ability", numericalMcqs],
    ["03_problem_solving", problemSolvingMcqs],
    ["04_space_abstract_mechanical", spaceAbstractMechanicalMcqs],
    ["05_spelling_misc_past_bcs", spellingMiscPastBcsMcqs],
  ];

  const validItems = [];
  const allErrors = [];

  for (const [name, list] of sources) {
    console.log(`Source ${name}: ${list.length} raw items`);
    list.forEach((raw, i) => {
      const { item, errors } = normalizeAndValidateItem(raw, `${name}[${i}]`);
      if (errors.length > 0) {
        allErrors.push(...errors);
      } else {
        validItems.push(item);
      }
    });
  }

  if (allErrors.length > 0) {
    console.error(`Validation failed with ${allErrors.length} errors:`);
    allErrors.slice(0, 30).forEach((e) => console.error(" -", e));
    process.exit(1);
  }

  const { unique, exactDupes, mediaUpgradeDupes } = deduplicateDataset(validItems);

  const qImgCount = unique.filter((x) => Boolean(x.questionImage)).length;
  const optImgCount = unique.filter((x) => Array.isArray(x.optionImages) && x.optionImages.some(Boolean)).length;
  const expImgCount = unique.filter((x) => Boolean(x.explanationImage)).length;

  const outPath = path.resolve(process.cwd(), "scripts/mental_ability_all.json");
  fs.writeFileSync(outPath, JSON.stringify(unique, null, 2), "utf8");

  console.log("---- Build All Mental Ability Summary ----");
  console.log(`Total valid raw items: ${validItems.length}`);
  console.log(`Removed exact/variant duplicates: ${exactDupes}`);
  console.log(`Removed diagramless/media-merged duplicates: ${mediaUpgradeDupes}`);
  console.log(`Final unique Mental Ability MCQs: ${unique.length}`);
  console.log(`With questionImage SVG: ${qImgCount}`);
  console.log(`With optionImages SVG: ${optImgCount}`);
  console.log(`With explanationImage SVG: ${expImgCount}`);
  console.log(`Saved to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
