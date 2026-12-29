'use client';
import { useEffect } from 'react';

/** Liga as animações da loja: elementos que surgem na rolagem e o vento na arara. Sem JavaScript ou com movimento reduzido, tudo já aparece parado. */
export function Movimento() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const raiz = document.documentElement, visto = (e: Element) => e.setAttribute('data-viu', '');
    const olho = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { visto(x.target); olho.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const buscar = (n: ParentNode) => n.querySelectorAll('[data-surge]:not([data-viu])').forEach(e => olho.observe(e));
    // O que já está na tela não some para reaparecer.
    document.querySelectorAll('[data-surge]').forEach(e => { if (e.getBoundingClientRect().top < innerHeight) visto(e); });
    raiz.dataset.anima = ''; buscar(document);
    const novos = new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n instanceof Element) { if (n.matches('[data-surge]:not([data-viu])')) olho.observe(n); buscar(n); } })));
    novos.observe(document.body, { childList: true, subtree: true });

    let antes = scrollY, vento = 0, quadro = 0;
    const soprar = () => {
      const v = scrollY - antes; antes = scrollY;
      vento += (Math.max(-5, Math.min(5, v * 0.09)) - vento) * 0.14;
      const parou = Math.abs(vento) < 0.02 && !v; if (parou) vento = 0;
      document.querySelectorAll<HTMLElement>('.arara').forEach(a => a.style.setProperty('--vento', `${vento.toFixed(3)}deg`));
      quadro = parou ? 0 : requestAnimationFrame(soprar);
    };
    const rolou = () => { if (!quadro && raiz.dataset.parado === undefined) quadro = requestAnimationFrame(soprar); };
    addEventListener('scroll', rolou, { passive: true });
    return () => { olho.disconnect(); novos.disconnect(); removeEventListener('scroll', rolou); cancelAnimationFrame(quadro); delete raiz.dataset.anima; };
  }, []);
  return null;
}
