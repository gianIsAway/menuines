
const URL_PLANILHA = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR7IVUT7caI0wC42lFBxYjv7HpYysTHyryiWGmmNKgXaxqx6oE1lsO9-KIj8EXpTRakIBg19RhR6QRx/pub?output=csv";

const campos = [
    "dia",
    "sopa",
    "preco_menu",
    "peixe",
    "carne",
    "especial",
    "acompanhamentos",
    "preco_especial",
    "premium",
    "rodape"
];

let carregando = false;

async function carregarMenu() {

    if (carregando) return;
    carregando = true;

    const status = document.getElementById("status");
    const conteudo = document.getElementById("conteudo");

    try {

        const resposta = await fetch(URL_PLANILHA, {
            cache: "no-store"
        });

        if (!resposta.ok) {
            throw new Error("Falha ao carregar a folha.");
        }

        const csv = await resposta.text();

        const resultado = Papa.parse(csv, {
            header: true,
            skipEmptyLines: true
        });

        const dados = Object.fromEntries(
            resultado.data.map(linha => [
                linha.campo?.trim(),
                linha.valor
            ])
        );

        if (!campos.every(campo => campo in dados)) {
            throw new Error("A folha está incompleta.");
        }

        campos.forEach(campo => {
            document.getElementById(campo).textContent =
                dados[campo] ?? "";
        });

        conteudo.hidden = false;
        status.hidden = true;

    } catch (erro) {

        console.error("Erro:", erro);

        status.hidden = false;

        status.textContent = conteudo.hidden
            ? "Menu temporariamente indisponível. Tente novamente."
            : "Não foi possível confirmar a atualização do menu.";

    } finally {

        carregando = false;

    }
}

// Carrega o menu ao abrir a página.
carregarMenu();

// Verifica atualizações a cada 60 segundos.
setInterval(carregarMenu, 60000);
