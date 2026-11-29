import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: ["public/ffmpeg/**", "channel-worker/**", ".next/**", "out/**", "build/**"],
  },
];

export default eslintConfig;
