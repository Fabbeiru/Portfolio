// Se carga en el <head> SIN defer, antes de que se pinte la página: pone
// data-theme en <html> lo antes posible para que quien usa modo oscuro no vea
// un destello del tema claro mientras carga el resto. Es un archivo aparte
// (build/theme-init.js) y no un <script> inline porque la CSP solo permite
// scripts de 'self'.
//
// Prioridad: elección manual guardada > preferencia del sistema operativo.
(() => {
    let saved = null;
    try {
        saved = localStorage.getItem('theme');
    } catch {
        // localStorage puede estar bloqueado (modo privado estricto, etc.)
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
})();
