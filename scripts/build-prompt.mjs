import assert from "node:assert/strict";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32 } from "node:zlib";
import { validateLibrary } from "./validate-prompt-library.mjs";

const root = new URL("../prompt/", import.meta.url);
const library = JSON.parse(await readFile(new URL("data/library.json", root), "utf8"));
const ids = await validateLibrary(library);

function zip(files) {
  const localEntries = [];
  const centralEntries = [];
  let offset = 0;
  for (const [name, contents] of files) {
    const filename = Buffer.from(name, "utf8");
    const checksum = crc32(contents);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(33, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(contents.length, 18);
    local.writeUInt32LE(contents.length, 22);
    local.writeUInt16LE(filename.length, 26);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    local.copy(central, 6, 4, 28);
    central.writeUInt32LE(offset, 42);
    localEntries.push(local, filename, contents);
    centralEntries.push(central, filename);
    offset += local.length + filename.length + contents.length;
  }
  const directory = Buffer.concat(centralEntries);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localEntries, directory, end]);
}

for (const { id } of library.skills) {
  const directory = fileURLToPath(new URL(`skills/${id}/`, root));
  const paths = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => relative(directory, join(entry.parentPath, entry.name)))
    .sort();
  assert(paths.includes("SKILL.md") && paths.includes("LICENSE.txt"), `${id}: missing skill files`);
  const files = await Promise.all(paths.map(async (file) => [`${id}/${file.split(sep).join("/")}`, await readFile(join(directory, file))]));
  const markdown = files.find(([file]) => file === `${id}/SKILL.md`)[1].toString("utf8");
  const frontmatter = markdown.match(/^---\r?\n([\s\S]+?)\r?\n---/);
  assert(frontmatter?.[1].split(/\r?\n/).includes(`name: ${id}`), `${id}: invalid skill name`);
  assert(/^description: .{1,1024}$/m.test(frontmatter[1]), `${id}: invalid skill description`);
  await writeFile(new URL(`skills/${id}.zip`, root), zip(files));
}

console.log(`Validated ${ids.size} assets and built ${library.skills.length} skill archive(s).`);
