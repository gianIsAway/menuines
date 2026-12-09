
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

const diasSemana = [
    "domingo",
    "segunda",
    "terca",
    "quarta",
    "quinta",
    "sexta",
    "sabado"
];

let carregando = false;

// Identifica o dia atual no horário de Portugal.
function obterDiaAtual() {

    const dia = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
        timeZone: "Europe/Lisbon"
    }).format(new Date());

    const dias = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    return diasSemana[dias.indexOf(dia)];
}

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
            skipEmptyLines: true,
            transformHeader: header => header.trim()
        });

        // Descobre qual coluna deve ser utilizada.
        const diaAtual = obterDiaAtual();

        if (!resultado.meta.fields.includes(diaAtual)) {
            throw new Error("Coluna do dia não encontrada.");
        }

        // Obtém os dados do dia correspondente.
        const dados = Object.fromEntries(
            resultado.data.map(linha => [
                linha.campo?.trim(),
                linha[diaAtual]
            ])
        );

        if (!campos.every(campo => campo in dados)) {
            throw new Error("A folha está incompleta.");
        }

        // Atualiza o conteúdo do site.
        campos.forEach(campo => {
            document.getElementById(campo).textContent =
                dados[campo] ?? "";
        });

        conteudo.hidden = false;
        status.hidden = true;

        console.log("Menu carregado:", diaAtual);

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

// Carrega o menu ao abrir o site.
carregarMenu();

// Atualiza automaticamente a cada minuto.
setInterval(carregarMenu, 60000);
