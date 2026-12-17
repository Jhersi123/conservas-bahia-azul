
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const base = "https://jhersi123.github.io/conservas-bahia-azul/";

const paginas = [
    ["index.html", "Conservas Bahía Azul | Conservas de pescado del Perú",
     "Conservas de caballa, jurel y atún para familias, bodegas y distribuidores."],

    ["nosotros.html", "Nosotros | Conservas Bahía Azul",
     "Conoce nuestra propuesta empresarial, identidad y compromiso con el mar peruano."],

    ["catalogo.html", "Catálogo mayorista | Conservas Bahía Azul",
     "Consulta nuestros productos y calcula cotizaciones con descuentos por volumen."],

    ["galeria.html", "Galería | Conservas Bahía Azul",
     "Descubre nuestra galería de productos e ilustraciones de la industria pesquera."],

    ["testimonios.html", "Testimonios | Conservas Bahía Azul",
     "Experiencias comerciales ilustrativas de consumidores y distribuidores."],

    ["faq.html", "Preguntas frecuentes | Conservas Bahía Azul",
     "Resuelve tus dudas sobre conservas, presentaciones y pedidos mayoristas."],

    ["contacto.html", "Contacto | Conservas Bahía Azul",
     "Solicita información comercial y conoce nuestras opciones de atención."]
];

function escapar(texto) {
    return texto.replace(/&/g, "&amp;")
                .replace(/"/g, "&quot;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
}

const resultados = paginas.map(([archivo, titulo, descripcion]) => {
    const ruta = path.join(root, archivo);
    let html = fs.readFileSync(ruta, "utf8");

    if (!/<\/head>/i.test(html)) {
        throw new Error(`HTML incompleto: ${archivo}`);
    }

    const url = archivo === "index.html" ? base : base + archivo;

    html = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
        head = head
            .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
            .replace(/<meta\b[^>]*\bname=["']description["'][^>]*>/gi, "")
            .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, "")
            .replace(/<meta\b[^>]*\bproperty=["']og:(title|description|url|image|type|locale|site_name)["'][^>]*>/gi, "");

        return head.replace(/<\/head>/i, () => `
    <title>${escapar(titulo)}</title>
    <meta name="description" content="${escapar(descripcion)}">
    <link rel="canonical" href="${url}">
    <meta property="og:title" content="${escapar(titulo)}">
    <meta property="og:description" content="${escapar(descripcion)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${base}img/empresa/hero.jpg">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="es_PE">
    <meta property="og:site_name" content="Conservas Bahía Azul">
</head>`);
    });

    return { ruta, archivo, html, url };
});

for (const pagina of resultados) {
    fs.writeFileSync(pagina.ruta, pagina.html, "utf8");
    console.log(`SEO actualizado: ${pagina.archivo}`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${resultados.map(p => `  <url><loc>${p.url}</loc></url>`).join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap);

fs.writeFileSync(
    path.join(root, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`
);

fs.writeFileSync(path.join(root, ".nojekyll"), "");

console.log("SEO completado en siete páginas.");
