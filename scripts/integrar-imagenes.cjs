// Se ejecuta desde la raíz de conservas-bahia-azul.
// Conserva todas las funciones existentes; solo sustituye los marcadores visuales
// enviados en las sesiones 03 y 04 y enlaza paginas.css.
const fs = require("node:fs");
const path = require("node:path");

const raiz = process.cwd();
const marca = "BA-IMAGENES-SESION05";
const rutas = ["index.html", "catalogo.html", "js/catalogo.js"];
const esc = s => s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
function foto(stem, alt, ancho, alto, hero=false) {
    return '<picture class="foto"><source type="image/webp" srcset="'+stem+'-400.webp 400w, '+stem+'.webp '+ancho+'w" sizes="(min-width:1024px) '+(hero?'42vw':'25vw')+', (min-width:768px) 48vw, 92vw"><img src="'+stem+'.jpg" srcset="'+stem+'-400.jpg 400w, '+stem+'.jpg '+ancho+'w" sizes="(min-width:1024px) '+(hero?'42vw':'25vw')+', (min-width:768px) 48vw, 92vw" width="'+ancho+'" height="'+alto+'" alt="'+esc(alt)+'" '+(hero?'fetchpriority="high"':'loading="lazy"')+' decoding="async"></picture>';
}
function exigir(s, regex, reemplazo, nombre) {
    if (!regex.test(s)) throw new Error("No se encontró "+nombre+". No se modificó ningún archivo.");
    return s.replace(regex, reemplazo);
}
function css(s) {
    if (s.includes("css/paginas.css")) return s;
    return exigir(s, /<\/head>/i, '    <link rel="stylesheet" href="css/paginas.css">\n</head>', "head");
}
try {
    const archivos = Object.fromEntries(rutas.map(f => [f,fs.readFileSync(path.join(raiz,f),"utf8")]));
    const resultados = {...archivos};
    if (!fs.existsSync(path.join(raiz,"img/empresa/hero.webp"))) throw new Error("Copia primero las carpetas del ZIP en la raíz del proyecto.");
    if (!archivos["index.html"].includes(marca)) {
        let s=css(archivos["index.html"]);
        s=exigir(s, /<div\s+class=["']hero-placeholder["']>\s*<span>[\s\S]*?<\/small>\s*<\/div>/i, foto("img/empresa/hero","Ilustración de referencia de tres conservas con etiquetas Bahía Azul",1200,675,true), "hero-placeholder");
        const imagenes={aceite:["caballa-aceite","Lata de caballa en aceite"],salsa:["caballa-tomate","Lata de caballa en salsa de tomate"],familiar:["atun-familiar","Lata familiar de atún en agua"],mayorista:["caja-aceite","Caja mayorista de conservas en aceite"]};
        for (const [clave,[stem,alt]] of Object.entries(imagenes)) {
            const re=new RegExp('(<div\\s+class=["\']categoria-visual\\s+'+clave+'["\']>)[\\s\\S]*?(<\\/div>)','i');
            s=exigir(s,re,(_m,a,b)=>a+foto("img/productos/"+stem,"Ilustración de referencia: "+alt,500,500)+b,"categoría "+clave);
        }
        s=exigir(s, /(<div\s+class=["']calidad-visual["']>)[\s\S]*?(<\/div>)/i, (_m,a,b)=>a+foto("img/galeria/puerto-chimbote","Ilustración del puerto pesquero inspirado en Chimbote",435,435)+b,"calidad-visual");
        s=exigir(s, /<\/main>/i, '    <p class="contenedor pie-foto">Imágenes: ilustraciones de referencia generadas con IA. <a href="galeria.html#creditos">Ver créditos</a>.</p>\n    <!-- '+marca+' -->\n</main>', "main");
        resultados["index.html"]=s;
    }
    if (!archivos["catalogo.html"].includes(marca)) {
        let s=css(archivos["catalogo.html"]);
        s=exigir(s, /(<p\s+id=["']estado-catalogo["'])/i, '<p class="pie-foto">Ilustraciones de referencia generadas con IA. Los precios y las presentaciones indicados en el catálogo son los datos académicos. <a href="galeria.html#creditos">Ver créditos</a>.</p>\n$1',"estado-catalogo");
        s=exigir(s, /<\/main>/i, '<!-- '+marca+' -->\n</main>',"main");
        resultados["catalogo.html"]=s;
    }
    if (!archivos["js/catalogo.js"].includes(marca)) {
        let s=archivos["js/catalogo.js"];
        const insercion=`// ${marca}
        // Los datos JSON determinan el archivo, no el texto de la etiqueta de la imagen.
        const foto = document.createElement("picture");
        foto.className = "foto";
        const fuente = document.createElement("source");
        fuente.type = "image/webp";
        const ruta = producto.imagen.replace(/\\.webp$/i, "");
        fuente.srcset = ruta + "-400.webp 400w, " + ruta + ".webp 500w";
        fuente.sizes = "(min-width:1024px) 31vw, (min-width:768px) 46vw, 92vw";
        const img = document.createElement("img");
        img.src = ruta + ".jpg";
        img.srcset = ruta + "-400.jpg 400w, " + ruta + ".jpg 500w";
        img.sizes = fuente.sizes;
        img.width = 500;
        img.height = 500;
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = "Ilustración de referencia: " + producto.nombre + ", " + producto.peso;
        img.addEventListener("error", () => visual.replaceChildren(marca, informacion), { once: true });
        foto.append(fuente, img);
        visual.append(foto);`;
        s=exigir(s,/visual\.append\(\s*marca\s*,\s*informacion\s*\);/,insercion,"visual.append(marca, informacion)");
        resultados["js/catalogo.js"]=s;
    }
    for (const f of rutas) {
        if (archivos[f] !== resultados[f]) {
            fs.writeFileSync(path.join(raiz,f),resultados[f],"utf8");
            console.log("Actualizado: "+f);
        } else console.log("Ya integrado: "+f);
    }
    console.log("Integración terminada. Ejecuta npm run build y abre Live Server.");
} catch(error) {
    console.error("No se pudo integrar: "+error.message);
    process.exitCode=1;
}
