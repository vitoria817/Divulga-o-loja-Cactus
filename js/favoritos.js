const listaFavoritos = document.getElementById("lista-favoritos");
const semFavoritos = document.getElementById("sem-favoritos");

function pegarFavoritos() {
    try {
        return JSON.parse(localStorage.getItem("favoritos")) || [];
    } catch {
        return [];
    }
}

function criarCardFavorito(calcados) {
    const card = document.createElement("div");
    card.className = "card-calcados";

    card.innerHTML = `
        <img class="card-foto" src="${calcados.imagem_url}" alt="${calcados.nome}">
        <button class="btn-favorito ativo" type="button" data-id="${calcados.id}">★</button>
        <div class="card-info">
            <h3 class="card-nome">${calcados.nome}</h3>
            <p class="card-descricao">${calcados.descricao}</p>
            <div class="card-cores">
                ${(calcados.cores || []).map(cor => `<span class="bolinha-cor cor-${cor}" title="${cor}"></span>`).join("")}
            </div>
            <p class="card-preco">${Number(calcados.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
        </div>
    `;

    return card;
}

async function carregarFavoritos() {
    const ids = pegarFavoritos();

    const resposta = await fetch("/sapatos");
    const todos = await resposta.json();

    // só os sapatos cujo id está na lista de favoritos
    const favoritos = todos.filter(calcados => ids.includes(calcados.id));

    listaFavoritos.innerHTML = "";
    favoritos.forEach(calcados => listaFavoritos.appendChild(criarCardFavorito(calcados)));

    semFavoritos.style.display = favoritos.length === 0 ? "block" : "none";
}

// clicar na estrela aqui tira o sapato dos favoritos
listaFavoritos.addEventListener("click", function (evento) {
    const botao = evento.target.closest(".btn-favorito");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const favoritos = pegarFavoritos().filter(f => f !== id);
    localStorage.setItem("favoritos", JSON.stringify(favoritos));

    botao.closest(".card-calcados").remove();
    semFavoritos.style.display = favoritos.length === 0 ? "block" : "none";
});

carregarFavoritos();