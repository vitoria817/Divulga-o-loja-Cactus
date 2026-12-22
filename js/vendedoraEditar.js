    //cria os cards:
    function criarCards(calcados){
        const card = document.createElement("div"); //cria uma div 
        card.className = "card-calcados";

    //cards dos sapatos após o cadastro deles, aparecem em buscar: com botão de excluir.
             card.innerHTML = `
    <img class="card-foto" src="${calcados.imagem_url}" alt="${calcados.nome}">
    <div class="card-info">
        <h3 class="card-nome">${calcados.nome}</h3>
        <p class="card-descricao">${calcados.descricao}</p>
        <div class="card-cores">
            ${(calcados.cores || []).map(cor => `<span class="bolinha-cor cor-${cor}" title="${cor}"></span>`).join("")}
        </div>
        <p class="card-preco">${Number(calcados.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
        <button class="btn-excluir" type="button" data-id="${calcados.id}">Excluir</button>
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
        //conseguir apagar o card com o botão excluir 
        const apagarListaSapato = document.querySelectorAll(".btn-excluir");

apagarListaSapato.forEach(function (botao) {

    //parte que apaga do banco e o card do server:
    botao.addEventListener("click", async function () {
        const id = botao.dataset.id;
        const resposta = await fetch("/sapatos/" + id, { method: "DELETE" });

        if (resposta.ok) {
            const card = botao.closest(".card-calcados");
            card.remove();
        } else {
            alert("Erro ao excluir");
        }
    });

});
    }
        carregarCalcados();

        