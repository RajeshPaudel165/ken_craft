// Server only. Reads the first sheet of an .xlsx file, or a .csv file, into rows of text.
import { inflateRawSync } from "node:zlib";

const MAX_UNPACKED = 20 * 1024 * 1024; // stops a tiny file expanding without limit
export const MAX_ROWS = 5000;

// An .xlsx file is a zip of XML files. Only the entries needed are unpacked.
function unzip(file: Buffer, wanted: (name: string) => boolean) {
  const end = file.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) throw new Error("not a zip file");
  const out = new Map<string, string>();
  let at = file.readUInt32LE(end + 16);
  for (let i = 0; i < file.readUInt16LE(end + 10); i++) {
    const method = file.readUInt16LE(at + 10);
    const size = file.readUInt32LE(at + 20);
    const nameLength = file.readUInt16LE(at + 28);
    const local = file.readUInt32LE(at + 42);
    const name = file.toString("utf8", at + 46, at + 46 + nameLength);
    at += 46 + nameLength + file.readUInt16LE(at + 30) + file.readUInt16LE(at + 32);
    if (!wanted(name)) continue;
    const start = local + 30 + file.readUInt16LE(local + 26) + file.readUInt16LE(local + 28);
    const data = file.subarray(start, start + size);
    out.set(name, (method === 8 ? inflateRawSync(data, { maxOutputLength: MAX_UNPACKED }) : data).toString("utf8").replace(/<(\/?)x:/g, "<$1"));
  }
  return out;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, e: string) =>
    e[0] === "#" ? String.fromCodePoint(Number(e[1] === "x" ? `0x${e.slice(2)}` : e.slice(1))) : (entities[e] ?? all),
  );
const textOf = (xml: string) => unescape([...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));

function readXlsx(file: Buffer): string[][] {
  const files = unzip(file, (n) => n === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const sheet = [...files.keys()].filter((n) => n.includes("worksheets")).sort((a, b) => a.length - b.length || a.localeCompare(b))[0];
  if (!sheet) throw new Error("no sheet");
  const shared = [...(files.get("xl/sharedStrings.xml") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));

  return [...files.get(sheet)!.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].slice(0, MAX_ROWS + 1).map(([, xml]) => {
    const row: string[] = [];
    for (const [, attrs, inner = ""] of xml.matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      // The column letters give the position, because empty cells are left out.
      const letters = attrs.match(/r="([A-Z]+)/)?.[1] ?? "";
      const column = letters ? [...letters].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : row.length;
      if (column > 100) continue;
      const type = attrs.match(/t="(\w+)"/)?.[1];
      const value = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? "";
      while (row.length < column) row.push("");
      row[column] =
        type === "s" ? (shared[Number(value)] ?? "")
        : type === "inlineStr" ? textOf(inner)
        : !type || type === "n" ? tidyNumber(value)
        : unescape(value);
    }
    return row;
  });
}

// Excel stores 12.1 as 12.100000000000001.
const tidyNumber = (v: string) => (/^-?\d+\.\d{10,}$/.test(v) ? String(Number(Number(v).toFixed(8))) : v);

function readCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length && rows.length <= MAX_ROWS; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      rows.push([...row, cell]);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

export function readSheet(file: Buffer): string[][] {
  if (file.subarray(0, 2).toString("latin1") === "PK") return readXlsx(file);
  return readCsv(file.toString("utf8").replace(/^﻿/, ""));
}
