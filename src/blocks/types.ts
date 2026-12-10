export type Block = { id: string; type: string; data: Record<string, unknown> };

/** An image is a path under /public (or a remote Blogger URL) plus alt text. */
export type Img = { src: string; alt: string };
