
// LINKS DAS FOLHAS DO GOOGLE SHEETS

const PLANILHAS = {
    carta: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=978685385&single=true&output=csv",
    diarias: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=0&single=true&output=csv",
    bebidas: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=311357820&single=true&output=csv",
    vinhos: "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?gid=1573042195&single=true&output=csv"
};

const camposDiarias = [
    "dia", "sopa", "preco_semana", "preco_fim_semana",
    "peixe", "premium", "rodape"
];

let carregando = false;


// FUNÇÃO PARA LER QUALQUER FOLHA

async function lerPlanilha(url) {

    const resposta = await fetch(url, {
        cache: "no-store"
    });

    if (!resposta.ok) {
        throw new Error("Falha ao carregar a folha.");
    }

    const csv = await resposta.text();

    const resultado = Papa.parse(csv, {
        header: true,
        skipEmptyLines: "greedy",
        transformHeader: header => header.trim()
    });

    return resultado;
}


// IDENTIFICAR O DIA ATUAL EM PORTUGAL

function obterDiaAtual() {

    const dia = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Europe/Lisbon"
    }).format(new Date());

    const dias = {
        Sun: "domingo",
        Mon: "segunda",
        Tue: "terca",
        Wed: "quarta",
        Thu: "quinta",
        Fri: "sexta",
        Sat: "sabado"
    };

    return dias[dia];
}


// CARREGAR AS DIÁRIAS

function formatarPrecoDiaria(valor) {
    const texto = String(valor ?? "").trim();
    if (!texto) return "";
    return texto.includes("€") ? texto : `${texto} €`;
}

async function carregarDiarias() {

    const status = document.getElementById("status");
    const conteudo = document.getElementById("conteudo");

    try {

        const resultado = await lerPlanilha(
            PLANILHAS.diarias
        );

        const diaAtual = obterDiaAtual();

        if (!resultado.meta.fields?.includes(diaAtual)) {
            throw new Error("Coluna do dia não encontrada.");
        }

        const dados = Object.fromEntries(
            resultado.data.map(linha => [
                linha.campo?.trim(),
                linha[diaAtual]
            ])
        );

        if (!camposDiarias.every(campo => campo in dados)) {
            throw new Error("A folha está incompleta.");
        }

        const fragmento = document.createDocumentFragment();

        for (const linha of resultado.data) {
            const campo = linha.campo?.trim() || "";
            const valor = String(linha[diaAtual] ?? "").trim();
            if (!campo.startsWith("prato:") || !valor) continue;
            const nome = campo.slice(6).trim();
            if (!nome) continue;
            fragmento.appendChild(criarProduto({
                nome,
                preco: formatarPrecoDiaria(valor),
                descricao: dados[`acompanhamento:${nome}`] ?? ""
            }));
        }

        camposDiarias.forEach(campo => {
            document.getElementById(campo).textContent =
                campo.startsWith("preco_")
                    ? formatarPrecoDiaria(dados[campo])
                    : dados[campo] ?? "";
        });
        document.getElementById("lista-diarias").replaceChildren(fragmento);

        conteudo.hidden = false;
        status.hidden = true;

    } catch (erro) {

        console.error("Erro nas diárias:", erro);

        status.hidden = false;

        status.textContent = conteudo.hidden
            ? "Menu diário temporariamente indisponível."
            : "Não foi possível confirmar a atualização.";

    }
}


// CRIAR UM PRODUTO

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

    cabecalho.append(nome, preco);
    item.appendChild(cabecalho);

    if (produto.descricao?.trim()) {

        const descricao = document.createElement("p");

        descricao.className = "item-descricao";
        descricao.textContent = produto.descricao;

        item.appendChild(descricao);

    }

    return item;
}


// CARREGAR CARTA, BEBIDAS OU VINHOS

async function carregarCarta(tipo) {

    const container = document.getElementById(
        `lista-${tipo}`
    );

    try {

        const resultado = await lerPlanilha(
            PLANILHAS[tipo]
        );

        const colunas = [
            "categoria",
            "nome",
            "descricao",
            "preco",
            "ativo",
            "ordem"
        ];

        if (!colunas.every(coluna =>
            resultado.meta.fields?.includes(coluna)
        )) {
            throw new Error("Colunas incorretas.");
        }

        // Mostra apenas os produtos ativos.

        const produtos = resultado.data
            .filter(produto =>
                produto.nome?.trim() &&
                produto.ativo?.trim().toUpperCase() === "SIM"
            )
            .sort((a, b) => {

                const ordemA = a.ordem?.trim()
                    ? Number(a.ordem)
                    : Infinity;

                const ordemB = b.ordem?.trim()
                    ? Number(b.ordem)
                    : Infinity;

                return ordemA - ordemB;

            });

        // Agrupa os produtos por categoria.

        const categorias = new Map();

        produtos.forEach(produto => {

            const categoria =
                produto.categoria?.trim() || "Outros";

            if (!categorias.has(categoria)) {
                categorias.set(categoria, []);
            }

            categorias.get(categoria).push(produto);

        });

        const fragmento = document.createDocumentFragment();

        // Cria automaticamente cada categoria.

        categorias.forEach((itens, categoria) => {

            const secao = document.createElement("div");
            secao.className = "categoria";

            const titulo = document.createElement("h2");

            titulo.className = "categoria-titulo";
            titulo.textContent = categoria;

            secao.appendChild(titulo);

            itens.forEach(produto => {
                secao.appendChild(criarProduto(produto));
            });

            fragmento.appendChild(secao);

        });

        if (produtos.length === 0) {

            const mensagem = document.createElement("p");

            mensagem.className = "mensagem-menu";
            mensagem.textContent =
                "Consulte a nossa equipa para mais informações.";

            fragmento.appendChild(mensagem);

        }

        container.replaceChildren(fragmento);
        container.dataset.carregado = "true";

    } catch (erro) {

        console.error(`Erro em ${tipo}:`, erro);

        if (container.dataset.carregado !== "true") {

            container.textContent =
                "Carta temporariamente indisponível.";

        }

    }
}


// ATUALIZAR TODAS AS FOLHAS

async function atualizarTudo() {

    if (carregando) return;

    carregando = true;

    try {

        await Promise.allSettled([
            carregarCarta("carta"),
            carregarDiarias(),
            carregarCarta("bebidas"),
            carregarCarta("vinhos")
        ]);

    } finally {

        carregando = false;

    }
}


// DESTACAR A SECÇÃO ATUAL NA NAVEGAÇÃO

const links = document.querySelectorAll(".navegacao a");
const secoes = document.querySelectorAll(".secao-menu");

function atualizarNavegacao() {

    let secaoAtual = "carta";

    secoes.forEach(secao => {

        const posicao = secao.getBoundingClientRect();

        if (posicao.top <= 110) {
            secaoAtual = secao.id;
        }

    });

    links.forEach(link => {

        link.classList.toggle(
            "ativo",
            link.getAttribute("href") === `#${secaoAtual}`
        );

    });
}

window.addEventListener(
    "scroll",
    atualizarNavegacao,
    { passive: true }
);


// INICIAR O SITE

atualizarTudo();
atualizarNavegacao();

// Verifica atualizações a cada minuto.

setInterval(atualizarTudo, 60000);
