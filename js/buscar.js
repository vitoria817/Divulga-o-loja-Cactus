function pegarFavoritos() {
    try {
        return JSON.parse(localStorage.getItem("favoritos")) || [];
    } catch {
        return [];
    }
}
//cria os cards:
    function criarCards(calcados){
        const card = document.createElement("div"); //cria uma div 
        card.className = "card-calcados";

    //cards dos sapatos após o cadastro deles, aparecem em buscar:
              card.innerHTML = `
            <img class="card-foto" src="${calcados.imagem_url}" alt="${calcados.nome}">
            <button class="btn-favorito ${pegarFavoritos().includes(calcados.id) ? "ativo" : ""}" type="button" data-id="${calcados.id}">★</button>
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
  //Depois o JavaScript junta tudo, puxa do servidor, cria os cards e coloca na página: 
  let sapatosCards = [];
    async function carregarCalcados(){
        const respostaSapato = await fetch ("/sapatos");//pede a lista ao servidor, onde devolve a lista do banco no server.
        sapatosCards = await respostaSapato.json();
        
        const lista = document.getElementById("lista-sapatos");

        sapatosCards.forEach (calcados =>{
            const card= criarCards(calcados);//usa a função criarCards para para montar o card
            lista.appendChild(card); //coloca o card dentro do espaço vazio.

        });
    }
        carregarCalcados();

//Parte da barra de pesquisa dos cards;
const CardsPesquisa = document.querySelector("#lista-sapatos");
const inputPesquisaCard = document.querySelector(".pesquisa-input");
const botaoPesquisa= document.querySelector(".pesquisa-button");


botaoPesquisa.addEventListener("click", () => {
   const filtrar = sapatosCards.filter(i =>
     i.nome.toLocaleLowerCase().includes(inputPesquisaCard.value.toLocaleLowerCase()))
    console.log(filtrar);

    CardsPesquisa.innerHTML = ""; // vai limpar os card para que no no filtrar apareça só oq foi escrito na lupa

    filtrar.forEach(calcados => {//tras o card pesquisado
    CardsPesquisa.appendChild(criarCards(calcados));
});
});
// Filtragem de cor e preço
const filtroPreco = document.getElementById("filtro-preco");
const filtroCor = document.getElementById("filtro-cor");
let categoriaAtiva = "todos"; // guarda qual categoria está selecionada

function aplicarFiltrosPrecoCor() {
    //lê o que a pessoa escolheu
    const texto = inputPesquisaCard.value.toLowerCase();
    const precoEscolhido = document.querySelector('input[name="preco"]:checked').value; //"100-150" ou "todos"
    const coresEscolhidas = [...document.querySelectorAll('input[name="cor"]:checked')]
        .map(input => input.value); // ex: ["preto", "rosa"]

    //separa o "100-150" em mínimo e máximo (se for "todos", não filtra)
    let minimo = 0;
    let maximo = Infinity;
    if (precoEscolhido !== "todos") {
        const [min, max] = precoEscolhido.split("-").map(Number);
        minimo = min;
        maximo = max;
    }

    // o sapato só passa se passar em nome, preço e cor
    const filtrados = sapatosCards.filter(calcados => {
        const preco = Number(calcados.preco);

        const passouNome = calcados.nome.toLowerCase().includes(texto);
        const passouPreco = preco >= minimo && preco <= maximo;
        const passouCor = coresEscolhidas.length === 0 ||
            (calcados.cores || []).some(cor => coresEscolhidas.includes(cor));

                const passouCategoria = categoriaAtiva === "todos" ||
            (calcados.categoria || "").toLowerCase() === categoriaAtiva;

        return passouNome && passouPreco && passouCor && passouCategoria;
    });

    //limpa a lista e mostra só os que passaram
    CardsPesquisa.innerHTML = "";
    filtrados.forEach(calcados => {
        CardsPesquisa.appendChild(criarCards(calcados));
    });

    //deixa os botões Preço e Cor verdes quando tem filtro ativo
    filtroPreco.dataset.ativo = precoEscolhido !== "todos";
    filtroCor.dataset.ativo = coresEscolhidas.length > 0;
}

// quando marcar uma opção de preço ou cor, aplica o filtro
document.querySelectorAll('input[name="preco"], input[name="cor"]')
    .forEach(input => input.addEventListener("change", aplicarFiltrosPrecoCor));

    // faz a lupa também respeitar preço e cor
botaoPesquisa.addEventListener("click", aplicarFiltrosPrecoCor);


// marca o botão clicado e filtra, de categorias
const botoesCategoria = document.querySelectorAll(".categorias button");
botoesCategoria.forEach(botao => {
    botao.addEventListener("click", () => {
        botoesCategoria.forEach(b => b.classList.remove("ativo"));
        botao.classList.add("ativo");
        categoriaAtiva = botao.dataset.categoria.toLowerCase();
        aplicarFiltrosPrecoCor();
    });
});
    //FAVORITAR:
document.getElementById("lista-sapatos").addEventListener("click", function (evento) {
    const botao = evento.target.closest(".btn-favorito");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    let favoritos = pegarFavoritos();

    if (favoritos.includes(id)) {
        favoritos = favoritos.filter(f => f !== id);
    } else {
        favoritos.push(id);
    }

    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    botao.classList.toggle("ativo");
});
//vai ampliar a iamgem do sapato, para o cliente ver ele mais detalhado
const modal = document.getElementById("modal-imagem");
const modalFoto = document.getElementById("modal-foto");

document.getElementById("lista-sapatos").addEventListener("click", function (evento) {
    const foto = evento.target.closest(".card-foto");
    if (!foto) return;

    modalFoto.src = foto.src;
    modalFoto.alt = foto.alt;
    modal.classList.add("aberto");
});

// clicar em qualquer lugar da janela fecha
modal.addEventListener("click", () => modal.classList.remove("aberto"));