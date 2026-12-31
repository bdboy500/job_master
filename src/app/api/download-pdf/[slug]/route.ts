import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const PDF_DIR = "/tmp/jm_bangla_out";

const ALLOWED_FILES = new Map<string, string>([
  [
    "bangla-language-lecture-03-shobder-shrenibibhag",
    "bangla-language-lecture-03-shobder-shrenibibhag.pdf",
  ],
  [
    "bangla-language-lecture-04-somas-o-biporit-shobdo",
    "bangla-language-lecture-04-somas-o-biporit-shobdo.pdf",
  ],
  [
    "bangla-language-lecture-05-dhatu-prokriti-prottoy-somarthok",
    "bangla-language-lecture-05-dhatu-prokriti-prottoy-somarthok.pdf",
  ],
  [
    "bangla-language-lecture-06-pod-o-paribhashik-shobdo",
    "bangla-language-lecture-06-pod-o-paribhashik-shobdo.pdf",
  ],
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const filename = ALLOWED_FILES.get(slug);
  if (!filename) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(PDF_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const data = fs.readFileSync(filePath);

  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(stat.size),
      "Cache-Control": "no-store",
    },
  });
}
