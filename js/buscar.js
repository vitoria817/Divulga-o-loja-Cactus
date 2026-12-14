

//função que devolve a lista de sapatos cadastrados:
async function carregarsapatos(){
    const respostaSapato = await fech ("/sapatos");//pede a lista ao servidor, onde devolve a lista do banco no server.
    const sapatosCards = await respostaSapato.json();
    
    console.log("sapatosCards");
}
    carregarsapatos();

    //depois de puxar do servdiro cria os cards:
    function criarCards(calcados){
        const card = createElement("div"); //cria uma div 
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
    async function carregarCalcados(){
        const respostaSapato = await fech ("/sapatos");//pede a lista ao servidor, onde devolve a lista do banco no server.
        const sapatosCards = await respostaSapato.json();
        
        const lista = document.getElementById("lista-sapatos");

        sapatosCards.forEach (sapatosCards =>{
            const card= criarCards(calcados);//usa a função criarCards para para montar o card
            lista.appendChild(card); //coloca o card dentro do espaço vazio.

        });
    }
        carregarCalcados();