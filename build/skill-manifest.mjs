// Also used by build-skills.mjs before dependencies are installed.
const vue3 = 'partner-ui-vue3';
export const vue3Profiles = [
  { name: vue3, profile: 'standard', skillDoc: 'SKILL.md' },
  { name: vue3 + '-octoagent', profile: 'octoagent', skillDoc: 'SKILL.octoagent.md' },
];
export const standaloneSkills = ['design-requirement-canvas'];
export const skillTargets = [
  ...vue3Profiles.map((config) => ({ name: config.name, source: vue3, config })),
  { name: 'partner-ui-review', source: 'partner-ui-review' },
  ...standaloneSkills.map((name) => ({ name, source: name, standalone: true })),
];
export const distributedSkills = skillTargets.map(({ name }) => name);
export const referenceSkills = [
  ...new Set(skillTargets.filter((skill) => !skill.standalone).map(({ source }) => source)),
];
