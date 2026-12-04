import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const root = process.cwd();
const load = (name) =>
  yaml.load(fs.readFileSync(path.join(root, "content", name), "utf8"));

const meta = load("meta.yaml");
const featured = load("featured.yaml");
const stack = load("stack.yaml");
const timeline = load("timeline.yaml");
const notes = load("notes.yaml");
const publications = load("publications.yaml");
const honors = load("honors.yaml");

const lines = [];
lines.push(`# ${meta.name.zh} (${meta.name.en}) — 全量个人档案`);
lines.push("");
lines.push(`> ${meta.tagline.zh}`);
lines.push("");
lines.push(`**定位**：${meta.subtitle.zh}`);
lines.push(`**现状**：${meta.status.zh}`);
lines.push(
  `**链接**：${meta.links.map((l) => `${l.label.zh}: ${l.value}`).join(" | ")}`
);
lines.push("");
for (const p of meta.bio.zh) {
  lines.push(p);
  lines.push("");
}

lines.push("## 一、核心代表作");
lines.push("");
for (const f of featured) {
  lines.push(`### ${f.index}. ${f.title.zh}`);
  lines.push(`- 类别：${f.category.zh} | 状态：${f.status.zh}`);
  lines.push(`- 概述：${f.summary.zh}`);
  for (const h of f.highlights) {
    lines.push(`  - ${h.zh}`);
  }
  lines.push("");
}

lines.push("## 二、全硅基能力与项目档案（从芯片到心智）");
lines.push("");
for (const layer of stack) {
  lines.push(`### ${layer.code}. ${layer.name.zh}`);
  lines.push(`_${layer.subtitle.zh}_`);
  lines.push("");
  for (const item of layer.items) {
    lines.push(`- **${item.title.zh}**（${item.period}）：${item.summary.zh}`);
  }
  lines.push("");
}

lines.push("## 三、教育与实习经历");
lines.push("");
for (const t of timeline) {
  lines.push(`- **${t.org.zh}**｜${t.role.zh}（${t.period}）：${t.summary.zh}`);
}
lines.push("");

lines.push("## 四、文章与研究思考");
lines.push("");
const postsDir = path.join(root, "content", "posts");
if (fs.existsSync(postsDir)) {
  const files = fs
    .readdirSync(postsDir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .reverse();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(postsDir, file), "utf8");
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (m) {
      const fm = yaml.load(m[1]);
      lines.push(`- **《${fm.title}》**（${fm.date}）：${fm.summary || ""}`);
    }
  }
  lines.push("");
}
for (const n of notes) {
  lines.push(`### ${n.title.zh}`);
  lines.push(n.body.zh);
  lines.push("");
}

lines.push("## 五、论文与预印本");
lines.push("");
for (const pub of publications) {
  lines.push(
    `- [${pub.status === "published" ? "已发表" : "预印本/在投"}] **${pub.title}** — ${pub.authors}. *${pub.venue}*.`
  );
}
lines.push("");

lines.push("## 六、奖项与从零到一经历");
lines.push("");
for (const a of honors.awards) {
  lines.push(`- ${a.year}：${a.title.zh}`);
}
for (const f of honors.founding) {
  lines.push(`- ${f.period}：**${f.title.zh}** — ${f.detail.zh}`);
}
lines.push("");

const outPath = path.join(root, "PROFILE_ARCHIVE.md");
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Exported full profile archive to ${outPath}`);
