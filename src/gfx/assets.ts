// Loads shapes and surfaces. Everything comes from one folder next to the page.
import type { GL } from './gl.js';
export const BASE = document.documentElement.dataset.base ?? './';
export interface Shape { name: string; i0: number; n: number; l0: number; ln: number; e: number; rad: number; lo: number[]; hi: number[] }
export class Assets {
  shapes: Shape[] = []; id: Record<string, number> = {}; vao!: WebGLVertexArrayObject; private tx = new Map<string, WebGLTexture>(); private wait = new Map<string, Promise<void>>();
  constructor(readonly gl: GL) {}
  async load(step: (k: number) => void): Promise<void> {
    const gl = this.gl, r = await fetch(BASE + 'svet.bin'); if (!r.ok) throw new Error('svet.bin ' + r.status); const total = 420000; let got = 0; const rd = r.body!.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ transform(c, k) { got += c.length; step(Math.min(1, got / total)); k.enqueue(c); } })), raw = new Uint8Array(await new Response(rd).arrayBuffer()), z = raw[0] === 0x1f && raw[1] === 0x8b, buf = z ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw.buffer;
    const v = new DataView(buf); let o = 0; const jl = v.getUint32(0, true); const js = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))) as [string, ...number[]][]; o = 4 + jl; const vl = v.getUint32(o, true), vb = new Uint8Array(buf, o + 4, vl); o += 4 + vl; const il = v.getUint32(o, true), ib = new Uint16Array(buf.slice(o + 4, o + 4 + il * 2)), I = new Uint32Array(il);
    js.forEach((q, k) => { const [name, v0, , i0, n, l0, ln, e, rad, ...bb] = q as [string, ...number[]]; for (let i = i0; i < i0 + n; i++) I[i] = ib[i] + v0; for (let i = l0; i < l0 + ln; i++) I[i] = ib[i] + v0; this.shapes.push({ name, i0, n, l0, ln, e, rad, lo: bb.slice(0, 3), hi: bb.slice(3, 6) }); this.id[name] = k; });
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); for (const [l, n, t, of] of [[0, 3, gl.SHORT, 0], [1, 3, gl.BYTE, 8], [2, 4, gl.UNSIGNED_BYTE, 12], [3, 4, gl.UNSIGNED_BYTE, 16]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, true, 20, of); } gl.bindVertexArray(null);
  }
  /** Which part; the number stays the same for the whole run. */
  part(n: string): number { return this.id[n] ?? -1; }
  tex(n: string): WebGLTexture | null { return this.tx.get(n) ?? null; }
  need(names: string[]): Promise<void[]> { return Promise.all(names.map(n => { let p = this.wait.get(n); if (!p) { p = this.one(n); this.wait.set(n, p); p.catch(() => this.wait.delete(n)); } return p; })); }
  has(names: string[]): boolean { return names.every(n => this.tx.has(n)); }
  /** Gives the memory back. */
  drop(names: string[]): void { for (const n of names) { const t = this.tx.get(n); if (t) { this.gl.deleteTexture(t); this.tx.delete(n); this.wait.delete(n); } } }
  private async one(n: string): Promise<void> {
    const gl = this.gl, r = await fetch(BASE + n + '.webp'); if (!r.ok) throw new Error(n + ' ' + r.status); const im = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = gl.createTexture()!; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (n === 'detail') { const S = im.width, L = im.height / S, c = document.createElement('canvas'); c.width = S; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(im, 0, 0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(S) + 1, gl.RGBA8, S, S, L); const d = x.getImageData(0, 0, S, im.height).data; gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, S, S, L, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); c.width = 1; }
    else { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameteri(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    im.close(); this.tx.set(n, t);
  }
}
