    //cria os cards:
    function criarCards(calcados){
        const card = document.createElement("div"); //cria uma div 
        card.className = "card-calcados";

    //cards dos sapatos após o cadastro deles, aparecem em buscar:
              card.innerHTML = `
            <img class="card-foto" src="${calcados.imagem_url}" alt="${calcados.nome}">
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