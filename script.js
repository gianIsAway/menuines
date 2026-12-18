// Four Kitchens — menu multilingue (PT / EN / ES / FR)
// As traduções dos produtos são lidas das colunas *_en, *_es e *_fr do Google Sheets.

const PLANILHAS = {
    carta: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=978685385&single=true&output=csv",
    diarias: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=0&single=true&output=csv",
    bebidas: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=311357820&single=true&output=csv",
    vinhos: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=1573042195&single=true&output=csv"
};

let idiomaAtual = "pt";
let carregando = false;

const TEXTOS = {
 pt: {
  navCarta:"Carta",navDiarias:"Diárias",navBebidas:"Bebidas",navVinhos:"Vinhos",
  cartaTitulo:"Carta da Casa",diariasTitulo:"Menu Diário",bebidasTitulo:"Carta de Bebidas",vinhosTitulo:"Carta de Vinhos",
  alergeniosTitulo:"Alergénios e intolerâncias alimentares",
  alergeniosTexto:"Caso tenha alguma alergia ou intolerância alimentar, por favor, informe a nossa equipa antes de efetuar o seu pedido.",
  loadingCarta:"A carregar a carta...",loadingMenu:"A carregar o menu...",loadingBebidas:"A carregar as bebidas...",loadingVinhos:"A carregar a carta de vinhos...",
  diariasRodape:"Peça a nossa carta e bom apetite!",obrigado:"Obrigado pela sua visita.",bomApetite:"Bom apetite!",
  voltar:"Voltar ao início da carta ↑",erroDiarias:"Menu diário temporariamente indisponível.",erroAtualizacao:"Não foi possível confirmar a atualização.",
  erroCarta:"Carta temporariamente indisponível.",semInfo:"Consulte a nossa equipa para mais informações.",
  avisoSugestoes:"Sugestões disponíveis exclusivamente durante o mês de dezembro."
 },
 en: {
  navCarta:"Menu",navDiarias:"Daily Menu",navBebidas:"Drinks",navVinhos:"Vinhos",
  cartaTitulo:"House Menu",diariasTitulo:"Daily Menu",bebidasTitulo:"Drinks Menu",vinhosTitulo:"Carta de Vinhos",
  alergeniosTitulo:"Allergens and food intolerances",
  alergeniosTexto:"If you have any food allergies or intolerances, please inform our team before placing your order.",
  loadingCarta:"Loading menu...",loadingMenu:"Loading daily menu...",loadingBebidas:"Loading drinks...",loadingVinhos:"Loading wine list...",
  diariasRodape:"Ask for our menu and enjoy your meal!",obrigado:"Thank you for your visit.",bomApetite:"Enjoy your meal!",
  voltar:"Back to the top of the menu ↑",erroDiarias:"Daily menu temporarily unavailable.",erroAtualizacao:"Unable to confirm the update.",
  erroCarta:"Menu temporarily unavailable.",semInfo:"Please ask our team for more information.",
  avisoSugestoes:"Chef's specials available exclusively during December."
 },
 es: {
  navCarta:"Carta",navDiarias:"Menú diario",navBebidas:"Bebidas",navVinhos:"Vinhos",
  cartaTitulo:"Carta de la casa",diariasTitulo:"Menú diario",bebidasTitulo:"Carta de bebidas",vinhosTitulo:"Carta de Vinhos",
  alergeniosTitulo:"Alérgenos e intolerancias alimentarias",
  alergeniosTexto:"Si tiene alguna alergia o intolerancia alimentaria, informe a nuestro equipo antes de realizar su pedido.",
  loadingCarta:"Cargando la carta...",loadingMenu:"Cargando el menú diario...",loadingBebidas:"Cargando las bebidas...",loadingVinhos:"Cargando la carta de vinos...",
  diariasRodape:"Pida nuestra carta y ¡buen provecho!",obrigado:"Gracias por su visita.",bomApetite:"¡Buen provecho!",
  voltar:"Volver al inicio de la carta ↑",erroDiarias:"Menú diario temporalmente no disponible.",erroAtualizacao:"No se pudo confirmar la actualización.",
  erroCarta:"Carta temporalmente no disponible.",semInfo:"Consulte a nuestro equipo para más información.",
  avisoSugestoes:"Sugerencias de la Chef disponibles exclusivamente durante diciembre."
 },
 fr: {
  navCarta:"Carte",navDiarias:"Menu du jour",navBebidas:"Boissons",navVinhos:"Vinhos",
  cartaTitulo:"Carte de la maison",diariasTitulo:"Menu du jour",bebidasTitulo:"Carte des boissons",vinhosTitulo:"Carta de Vinhos",
  alergeniosTitulo:"Allergènes et intolérances alimentaires",
  alergeniosTexto:"Si vous avez une allergie ou une intolérance alimentaire, veuillez en informer notre équipe avant de passer commande.",
  loadingCarta:"Chargement de la carte...",loadingMenu:"Chargement du menu du jour...",loadingBebidas:"Chargement des boissons...",loadingVinhos:"Chargement de la carte des vins...",
  diariasRodape:"Demandez notre carte et bon appétit !",obrigado:"Merci de votre visite.",bomApetite:"Bon appétit !",
  voltar:"Retour en haut de la carte ↑",erroDiarias:"Menu du jour temporairement indisponible.",erroAtualizacao:"Impossible de confirmer la mise à jour.",
  erroCarta:"Carte temporairement indisponible.",semInfo:"Veuillez demander plus d'informations à notre équipe.",
  avisoSugestoes:"Suggestions de la Cheffe disponibles exclusivement pendant le mois de décembre."
 }
};

function t(chave) { return TEXTOS[idiomaAtual]?.[chave] || TEXTOS.pt[chave] || chave; }

function aplicarIdioma(idioma) {
    idiomaAtual = ["pt","en","es","fr"].includes(idioma) ? idioma : "pt";
    const langAttr = {pt:"pt-PT",en:"en",es:"es",fr:"fr"}[idiomaAtual];
    document.documentElement.lang = langAttr;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const chave = el.dataset.i18n;
        if (TEXTOS[idiomaAtual][chave]) el.textContent = TEXTOS[idiomaAtual][chave];
    });
    document.querySelectorAll(".idioma").forEach(btn => {
        const ativo = btn.dataset.lang === idiomaAtual;
        btn.classList.toggle("ativo", ativo);
        btn.setAttribute("aria-pressed", String(ativo));
    });
    atualizarTudo();
}

document.querySelectorAll(".idioma").forEach(btn => {
    btn.addEventListener("click", () => aplicarIdioma(btn.dataset.lang));
});

async function lerPlanilha(url) {
    const resposta = await fetch(url, {cache:"no-store"});
    if (!resposta.ok) throw new Error("Falha ao carregar a folha.");
    const csv = await resposta.text();
    return Papa.parse(csv, {header:true,skipEmptyLines:"greedy",transformHeader:header=>header.trim()});
}

function traduzirRegisto(registo) {
    if (idiomaAtual === "pt") return {...registo};
    const sufixo = `_${idiomaAtual}`;
    return {
        ...registo,
        categoria: registo[`categoria${sufixo}`]?.trim() || registo.categoria,
        nome: registo[`nome${sufixo}`]?.trim() || registo.nome,
        descricao: registo[`descricao${sufixo}`]?.trim() || registo.descricao
    };
}

async function carregarDiarias() {
    const status = document.getElementById("status");
    const conteudo = document.getElementById("conteudo");
    try {
        const resultado = await lerPlanilha(PLANILHAS.diarias);
        const colunas = ["categoria","nome","descricao","preco","ativo","ordem"];
        if (!colunas.every(c => resultado.meta.fields?.includes(c))) throw new Error("Colunas incorretas nas diárias.");
        const produtos = resultado.data
            .filter(p => p.nome?.trim() && p.ativo?.trim().toUpperCase() === "SIM")
            .map(traduzirRegisto)
            .sort((a,b) => Number(a.ordem || 9999)-Number(b.ordem || 9999));
        const fragmento = document.createDocumentFragment();
        const categorias = new Map();
        for (const p of produtos) {
            const categoria = p.categoria?.trim() || "Pratos à escolha";
            if (!categorias.has(categoria)) categorias.set(categoria, []);
            categorias.get(categoria).push(p);
        }
        for (const [categoria,itens] of categorias) {
            const secao = document.createElement("section");
            secao.className = categoria === (idiomaAtual==="en"?"Full Menu":idiomaAtual==="es"?"Menú completo":idiomaAtual==="fr"?"Menu complet":"Menu completo") ? "menu-completo" : "prato";
            const titulo = document.createElement("h2");
            titulo.textContent = categoria;
            secao.appendChild(titulo);
            const menuCompleto = secao.className === "menu-completo";
            if (menuCompleto) {
                const descricoes = [...new Set(itens.map(p=>p.descricao?.trim()).filter(Boolean))];
                if (descricoes.length) {
                    const explicacao = document.createElement("p");
                    explicacao.className = "item-descricao";
                    explicacao.style.textAlign = "center";
                    explicacao.style.margin = "0 0 15px";
                    explicacao.textContent = descricoes.join(" / ");
                    secao.appendChild(explicacao);
                }
            }
            for (const p of itens) {
                const valor = String(p.preco ?? "").trim();
                secao.appendChild(criarProduto({...p,descricao:menuCompleto?"":p.descricao,preco:valor && !valor.includes("€")?valor+" €":valor}));
            }
            fragmento.appendChild(secao);
        }
        document.getElementById("lista-diarias").replaceChildren(fragmento);
        conteudo.hidden = false;
        status.hidden = true;
    } catch (erro) {
        console.error("Erro nas diárias:",erro);
        status.hidden = false;
        status.textContent = conteudo.hidden ? t("erroDiarias") : t("erroAtualizacao");
    }
}

function criarProduto(produto) {
    const item = document.createElement("article");
    item.className = "item-menu";
    const cabecalho = document.createElement("div");
    cabecalho.className = "item-cabecalho";
    const nome = document.createElement("h3");
    nome.className = "item-nome";
    nome.textContent = produto.nome;
    const preco = document.createElement("span");
    preco.className = "item-preco";
    preco.textContent = produto.preco || "";
    cabecalho.append(nome,preco);
    item.appendChild(cabecalho);
    if (produto.descricao?.trim()) {
        const descricao = document.createElement("p");
        descricao.className = "item-descricao";
        descricao.textContent = produto.descricao;
        item.appendChild(descricao);
    }
    return item;
}

async function carregarCarta(tipo) {
    const container = document.getElementById(`lista-${tipo}`);
    try {
        const resultado = await lerPlanilha(PLANILHAS[tipo]);
        const colunas = ["categoria","nome","descricao","preco","ativo","ordem"];
        if (!colunas.every(c => resultado.meta.fields?.includes(c))) throw new Error("Colunas incorretas.");
        const produtos = resultado.data
            .filter(p => p.nome?.trim() && p.ativo?.trim().toUpperCase() === "SIM")
            .map(traduzirRegisto)
            .sort((a,b) => {
                const ordemA = a.ordem?.trim() ? Number(a.ordem) : Infinity;
                const ordemB = b.ordem?.trim() ? Number(b.ordem) : Infinity;
                return ordemA-ordemB;
            });
        const categorias = new Map();
        produtos.forEach(produto => {
            const categoria = produto.categoria?.trim() || "Outros";
            if (!categorias.has(categoria)) categorias.set(categoria,[]);
            categorias.get(categoria).push(produto);
        });
        const fragmento = document.createDocumentFragment();
        categorias.forEach((itens,categoria) => {
            const secao = document.createElement("div");
            secao.className = "categoria";
            const titulo = document.createElement("h2");
            titulo.className = "categoria-titulo";
            titulo.textContent = categoria;
            secao.appendChild(titulo);
            if (tipo==="carta" && ["Sugestões da Chef","Chef's Specials","Sugerencias de la Chef","Suggestions de la Cheffe"].includes(categoria)) {
                const aviso = document.createElement("p");
                aviso.className = "aviso-sugestoes";
                aviso.textContent = t("avisoSugestoes");
                secao.appendChild(aviso);
            }
            itens.forEach(produto => secao.appendChild(criarProduto(produto)));
            fragmento.appendChild(secao);
        });
        if (produtos.length===0) {
            const mensagem=document.createElement("p");
            mensagem.className="mensagem-menu";
            mensagem.textContent=t("semInfo");
            fragmento.appendChild(mensagem);
        }
        container.replaceChildren(fragmento);
        container.dataset.carregado="true";
    } catch (erro) {
        console.error(`Erro em ${tipo}:`,erro);
        if (container.dataset.carregado!=="true") container.textContent=t("erroCarta");
    }
}

async function atualizarTudo() {
    if (carregando) return;
    carregando=true;
    try {
        await Promise.allSettled([
            carregarCarta("carta"),carregarDiarias(),carregarCarta("bebidas"),carregarCarta("vinhos")
        ]);
    } finally { carregando=false; }
}

const links=document.querySelectorAll(".navegacao a");
const secoes=document.querySelectorAll(".secao-menu");
function atualizarNavegacao() {
    let secaoAtual="carta";
    secoes.forEach(secao=>{
        const posicao=secao.getBoundingClientRect();
        if(posicao.top<=110) secaoAtual=secao.id;
    });
    links.forEach(link=>link.classList.toggle("ativo",link.getAttribute("href")===`#${secaoAtual}`));
}
window.addEventListener("scroll",atualizarNavegacao,{passive:true});
atualizarTudo();
atualizarNavegacao();
setInterval(atualizarTudo,60000);
