const useColor = process.stdout.isTTY && process.env.NO_COLOR !== "1";

const wrap = (code: string, text: string): string =>
  useColor ? `\x1b[${code}m${text}\x1b[0m` : text;

export const color = {
  green: (s: string) => wrap("32", s),
  yellow: (s: string) => wrap("33", s),
  red: (s: string) => wrap("31", s),
  cyan: (s: string) => wrap("36", s),
  gray: (s: string) => wrap("90", s),
  bold: (s: string) => wrap("1", s),
};

export const log = {
  ok: (msg: string) => console.log(`${color.green("✔")} ${msg}`),
  skip: (msg: string) => console.log(`${color.gray("•")} ${msg} ${color.gray("(exists)")}`),
  warn: (msg: string) => console.log(`${color.yellow("⚠")} ${msg}`),
  err: (msg: string) => console.log(`${color.red("✖")} ${msg}`),
  info: (msg: string) => console.log(`${color.cyan("›")} ${msg}`),
  plain: (msg: string) => console.log(msg),
  heading: (msg: string) => console.log(`\n${color.bold(msg)}`),
};
