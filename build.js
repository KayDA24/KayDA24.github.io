// Optional: refresh the pre-rendered HTML after editing content.js.
// The browser also reads content.js directly, so content edits work without a build.
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const { renderCV } = require('./script.js');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('content.js', 'utf8'), sandbox);
const content = sandbox.window.SITE_CONTENT;
const revision = crypto.createHash('sha256').update(['content.js','script.js','icons.js','styles.css'].map(path => fs.readFileSync(path)).join('\n')).digest('hex').slice(0,12);
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Research, projects, and a personal reading log.">
  <meta name="theme-color" content="#315c9f">
  <title>DoKyun Kwon · Personal CV</title>
  <link rel="canonical" href="https://kayda24.github.io/">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="styles.css?v=${revision}">
</head>
<body>
<div id="site-root">${renderCV(content)}</div>
<script src="content.js?v=${revision}" defer></script>
<script src="icons.js?v=${revision}" defer></script>
<script src="script.js?v=${revision}" defer></script>
</body>
</html>
`;
fs.writeFileSync('index.html', html);
console.log(`Built ${content.papers.length} papers, ${content.projects.length} projects, ${content.awards.length} awards, and ${content.education.length} education entries.`);
