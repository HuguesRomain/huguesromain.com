import type { SimpleIcon } from "simple-icons";
import {
  siClaude,
  siDocker,
  siExpo,
  siFastapi,
  siGithubactions,
  siGo,
  siJavascript,
  siModelcontextprotocol,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPosthog,
  siPrisma,
  siPython,
  siRadixui,
  siRailway,
  siReact,
  siReactquery,
  siRedis,
  siSentry,
  siStripe,
  siSymfony,
  siTailwindcss,
  siTemporal,
  siTypescript,
} from "simple-icons";

const stackIconMap: Record<string, SimpleIcon> = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Python: siPython,
  Go: siGo,
  PHP: siPhp,
  React: siReact,
  "Next.js": siNextdotjs,
  "React Native / Expo": siExpo,
  "TanStack Query": siReactquery,
  "Tailwind CSS": siTailwindcss,
  "Radix UI": siRadixui,
  FastAPI: siFastapi,
  NestJS: siNestjs,
  Symfony: siSymfony,
  "Node.js": siNodedotjs,
  "PostgreSQL / Supabase": siPostgresql,
  Prisma: siPrisma,
  Redis: siRedis,
  "Claude Agent SDK": siClaude,
  MCP: siModelcontextprotocol,
  Temporal: siTemporal,
  Docker: siDocker,
  "Temporal Cloud": siTemporal,
  Stripe: siStripe,
  Railway: siRailway,
  "EAS / Expo": siExpo,
  "GitHub Actions": siGithubactions,
  Sentry: siSentry,
  PostHog: siPosthog,
};

export function getStackIcon(item: string): SimpleIcon | null {
  return stackIconMap[item] ?? null;
}

export function getStackInitial(item: string): string {
  return item.charAt(0).toUpperCase();
}
