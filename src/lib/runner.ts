export type PackageRunner = "npx" | "pnpm" | "bunx";

export function rewriteRunner(command: string, runner: PackageRunner): string {
  if (runner === "npx") return command;
  return command
    .replace(/\bnpx\s+/g, runner === "pnpm" ? "pnpm dlx " : "bunx ")
    .replace(/\bnpm\s+(i|install)\s+/g, runner === "pnpm" ? "pnpm add " : "bun add ");
}
