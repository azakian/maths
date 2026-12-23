export interface Element {
  /** JSXGraph element type: point, glider, segment, circle, angle, functiongraph, tangent... */
  type: string;
  /** Numbers, names of earlier elements, or expressions such as "X(M)" */
  parents: unknown[];
  nom?: string;
  /** Raw JSXGraph attributes, applied last */
  options?: Record<string, unknown>;
}

export interface Config {
  elements: Element[];
  x: [number, number];
  y: [number, number];
  axes: boolean;
  repereOrthonorme: boolean;
}
