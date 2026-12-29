'use client';
/** Escolhe a versão da foto que scripts/demo.mjs deixou pronta. */
export default function imagem({ src, width }: { src: string; width: number }) { return width >= 1500 ? src : src.replace(/\.webp$/, `-${width}.webp`); }
