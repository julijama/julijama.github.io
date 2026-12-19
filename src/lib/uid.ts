// Unique ids for SVG clip paths and gradients, so a component can appear several times on a page.
let next = 0;
export const uid = (prefix: string) => `${prefix}-${++next}`;
