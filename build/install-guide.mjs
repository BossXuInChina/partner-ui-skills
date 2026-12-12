const requirements = {
  'partner-ui-vue3':
    '标准版（默认本地服务器）：需 Node.js 22.12 或更高版本。独立目录使用随包零安装本地开发服务（serve_sfc.mjs）和三库消费级 Studio（serve_studio.mjs），无需联网或 npm install；在已有 Vite 工程内默认直接走宿主开发服务器。',
  'partner-ui-vue3-octoagent':
    'OctoAgent 侧边栏专版（默认侧边栏单 HTML 直开）：需 Node.js 22.12 或更高版本。免触发词默认通过随包离线编译器生成带 data-vue-source 锚点的自包含单 HTML，并输出 <artifact type="text/link"> 在侧边栏直开；支持回改 .vue 源码与一键 export_project.mjs 导出 Vite 工程；随附单文件 Studio（assets/studio/studio-standalone.html）。',
  'partner-ui-review':
    '需 Node.js 22.12 或更高版本；静态复查自动复用目标工程或随包 TypeScript/Vue 编译器，浏览器检查需要 Playwright Chromium，图片对照需要 Python 3 和 Pillow。',
  'design-requirement-canvas':
    '需 Python 3.9+ 和 Node.js 20+。校验、画布生成和交接使用 Python 标准库；下游组件实现默认对接 partner-ui-vue3（标准版或 OctoAgent 专版）。',
};

const liteRequirements = {
  'partner-ui-vue3': '标准版需要 Node.js 22.12 或更高版本。随包提供零安装本地预览服务 serve_sfc.mjs，已有 Vite 工程可直接使用宿主开发服务器。',
  'partner-ui-vue3-octoagent': 'OctoAgent 侧边栏专版需要 Node.js 22.12 或更高版本。可离线生成带源码锚点的单文件 HTML，并可导出 Vite 工程。',
};

export function installGuide(name, version, { lite = false } = {}) {
  if (!requirements[name]) throw new Error(`Unknown skill: ${name}`);
  const studio = lite && name !== 'design-requirement-canvas';
  const extras = studio
    ? '\n\n## 可选的组件浏览器\n\n仅当需要三库 Studio 时，将同批 studio.zip 解压到本 Skill 的 assets/ 下，确认生成 assets/studio/index.html。运行 node scripts/serve_studio.mjs 或打开 assets/studio/studio-standalone.html。已有共享副本时，可运行 node scripts/serve_studio.mjs --root <studio目录>。'
    : '';
  const verification = lite
    ? '请用轻量版目录中的 `SHA256SUMS` 校验同批 ZIP。'
    : '校验和来源以同批 `release-manifest.json` 和 `SHA256SUMS` 为准。';
  return `# ${name} ${version} ${studio ? '轻量版' : ''}安装说明

本包是独立消费级 Skill，不需要维护仓库或同级 Skill。解压后，将直接包含 \`SKILL.md\` 的 \`${name}\` 文件夹放入所用 AI 客户端的 Skill 目录，再按客户端要求重新加载。不要只复制 \`SKILL.md\`。

## 运行环境

${(studio && liteRequirements[name]) || requirements[name]}${extras}

macOS 通常使用 \`python3\`；Windows 可使用 \`python\` 或 \`py -3\` 运行文档中的 Python 命令。路径包含空格或中文时请加引号。

详见 \`SKILL.md\`、\`README.md\` 与 \`references/\`。${verification}
`;
}
