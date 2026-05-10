import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [
      "**/.next/**",
      "**/.worktrees/**",
      "**/.superpowers/**",
      ".playwright-mcp/**"
    ]
  },
  ...nextVitals
];

export default eslintConfig;
