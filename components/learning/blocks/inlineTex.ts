import katex from "katex";

// Text with $...$ maths in it: each $...$ becomes typeset maths, the rest is kept as it is.
export function inlineTex(text: string) {
  return text.replace(/\$([^$]+)\$/g, (_, t: string) => katex.renderToString(t, { throwOnError: false, strict: false }));
}
