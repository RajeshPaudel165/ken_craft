import assert from "node:assert/strict";
import { test } from "node:test";
import { crc32, deflateRawSync } from "node:zlib";

const { parseImport } = await import("@/lib/product-input");
const { readSheet } = await import("@/lib/sheet");

const header = "style_number,name,department,sku,wholesale_price,collections,new_arrival";

test("rows with the same style make one product", () => {
  const rows = readSheet(Buffer.from(`${header}\nA1,"Ring, wide",Ladies Rings,A1-6,12.50,"cz, opal",yes\nA1,,,A1-7,13,,\n`));
  const { products, errors } = parseImport(rows);
  assert.deepEqual(errors, []);
  assert.equal(products.length, 1);
  assert.equal(products[0].name, "Ring, wide");
  assert.equal(products[0].department, "ladies-rings");
  assert.deepEqual(products[0].collections, ["cz", "opal"]);
  assert.deepEqual(products[0].variants.map((v) => v.price), [12.5, 13]);
});

test("bad rows are reported, not saved", () => {
  const { products, errors } = parseImport(readSheet(Buffer.from(`${header}\nA1,Ring,Nowhere,A1,5,,\nB1,Ring,Kids,B1,free,,\n../x,Ring,Kids,C1,5,,\n`)));
  assert.equal(products.length, 0);
  assert.equal(errors.length, 3);
});

test("a missing column is explained", () => {
  assert.match(parseImport([["name"], ["Ring"]]).errors[0], /style_number/);
});

// A minimal .xlsx: a zip holding the shared strings and one sheet.
function zip(files) {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = deflateRawSync(Buffer.from(text));
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(8, 8);
    head.writeUInt32LE(crc32(text), 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt16LE(name.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    locals.push(head, Buffer.from(name), data);
    central.push(entry, Buffer.from(name));
    offset += 30 + name.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...central, end]);
}

test("reads an Excel file, keeping empty cells in place", () => {
  const rows = readSheet(
    zip({
      "xl/sharedStrings.xml": "<sst><si><t>name</t></si><si><r><t>Opal </t></r><r><t>&amp; CZ</t></r></si></sst>",
      "xl/worksheets/sheet1.xml":
        '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row><row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2"/><c r="C2"><v>12.100000000000001</v></c></row></sheetData></worksheet>',
    }),
  );
  assert.deepEqual(rows, [["name"], ["Opal & CZ", "", "12.1"]]);
});

test("SKU-only CSV maps categories, measurements and inventory", () => {
  const { products, errors } = parseImport(readSheet(Buffer.from(
    "SKU ID,Category,Description,Price,Inventory,Height,Weight,Dimension\nA,Women Rings,Band,15,0,3 mm,2 g,18 mm\nB,Men Rings,Signet,20,7,,,\n"
  )));
  assert.deepEqual(errors, []);
  assert.deepEqual(products.map(p => [p.style, p.department, p.variants[0].stock]), [["A", "ladies-rings", "out"], ["B", "men-rings", "in"]]);
  const { height, weight, dimensions, inventory } = products[0].variants[0];
  assert.deepEqual([height, weight, dimensions, inventory], ["3 mm", "2 g", "18 mm", 0]);
  assert.equal(products[1].variants[0].inventory, 7);
});

test("invalid counts and conflicting categories block import", () => {
  const columns = ["style_number", "sku", "category", "price", "inventory"];
  const row = ["A", "A1", "Kids", "12", "4"];
  assert.match(parseImport([columns, [...row.slice(0, 4), "-1"]]).errors[0], /Inventory/);
  assert.match(parseImport([columns, row, ["A", "A2", "Chain", "12", "5"]]).errors[0], /category/);
});

test("reads namespaced Item Info exports and keeps all source fields per size", () => {
  const sheet = zip({
    "xl/worksheets/sheet1.xml": '<x:worksheet><x:sheetData><x:row><x:c r="A1" t="inlineStr"><x:is><x:t>Item #</x:t></x:is></x:c></x:row></x:sheetData></x:worksheet>',
  });
  assert.deepEqual(readSheet(sheet), [["Item #"]]);
  const columns = ["Item #", "Item Description", "Avg Weight", "Unit Price", "VM Code 12", "VM Code 18", "Today Gram Price-Price Code0"];
  const result = parseImport([columns,
    ["BL001-08", "Men's bracelet", "25", "0.5", "Bracelet", "custom", "3.25"],
    ["BL001", "Men's bracelet", "0", "", "Bracelet", "", "3.25"],
    ["WO123", "", "", "12", "Ring", "", ""],
  ]);
  assert.deepEqual(result.errors, []);
  const [bali, opal] = result.products;
  assert.equal(bali.department, "men-bracelets");
  assert.equal(bali.variants[0].stock, "out");
  assert.equal(bali.variants[1].price, 81.25);
  assert.equal(bali.variants[1].itemFields["VM Code 18"], "custom");
  assert.deepEqual(opal.collections, ["white-opal", "opal"]);
  assert.equal(opal.variants[0].price, 12);
  assert.equal(opal.name, "WO123");
});

test("the bundled catalog has no private fields and all listed photos exist", async () => {
  const { readFileSync, existsSync } = await import("node:fs");
  const items = JSON.parse(readFileSync("src/lib/items.json", "utf8"));
  const variants = items.flatMap(p => p.variants);
  assert.equal(new Set(variants.map(v => v.sku)).size, variants.length);
  assert.ok(variants.every(v => !("price" in v || "itemFields" in v || "inventory" in v)));
  assert.ok(items.every(p => p.images.every(image => existsSync("public" + image))));
});
