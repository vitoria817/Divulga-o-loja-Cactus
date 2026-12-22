// código secreto do navegador: identifica "quem escreveu"
function pegarToken() {
    let token = localStorage.getItem("clienteToken");
    if (!token) {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        token = [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
        localStorage.setItem("clienteToken", token);
    }
    return token;
}
const clienteToken = pegarToken();

const estrelas = document.querySelectorAll(".estrela");
let notaEscolhida = 0; // guarda quantas estrelas a pessoa marcou

estrelas.forEach(estrela => {
    estrela.addEventListener("click", () => {
        notaEscolhida = Number(estrela.dataset.valor);

        // acende da 1ª até a clicada e apaga o resto
        estrelas.forEach(e => {
            e.classList.toggle("ativa", Number(e.dataset.valor) <= notaEscolhida);
        });
    });
});

const botaoEnviar = document.querySelector(".botaoAvaliar");
const campoComentario = document.querySelector(".inputAvalicao");

botaoEnviar.addEventListener("click", async () => {
    // não deixa enviar sem escolher estrelas
    if (notaEscolhida === 0) {
        alert("Escolha de 1 a 5 estrelas");
        return;
    }

    const resposta = await fetch("/avaliacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            estrelas: notaEscolhida,
            comentario: campoComentario.value,
            cliente_token: clienteToken
        })
    });

    if (resposta.ok) {
        alert("Avaliação enviada, obrigada!");

        // limpa a tela
        campoComentario.value = "";
        notaEscolhida = 0;
        estrelas.forEach(e => e.classList.remove("ativa"));

        carregarAvaliacoes();
    } else {
        alert("Erro ao enviar avaliação");
    }
});

//avaliações
const listaAvaliacoes = document.getElementById("lista-avaliacoes");

async function carregarAvaliacoes() {
    const resposta = await fetch("/avaliacoes", {
        headers: { "x-cliente-token": clienteToken }
    });
    const avaliacoes = await resposta.json();

    listaAvaliacoes.innerHTML = "";

    avaliacoes.forEach(avaliacao => {
        const card = document.createElement("div");
        card.className = "card-avaliacao";

        const estrelasTexto = document.createElement("p");
        estrelasTexto.className = "card-avaliacao-estrelas";
        estrelasTexto.textContent = "★".repeat(avaliacao.nota) + "☆".repeat(5 - avaliacao.nota);

        const comentario = document.createElement("p");
        comentario.className = "card-avaliacao-comentario";
        comentario.textContent = avaliacao.comentario || "";

        card.appendChild(estrelasTexto);
        card.appendChild(comentario);

        // botão de apagar só aparece nos comentários de quem está olhando
        if (avaliacao.minha) {
            const botaoApagar = document.createElement("button");
            botaoApagar.className = "btn-excluir-avaliacao";
            botaoApagar.type = "button";
            botaoApagar.textContent = "Excluir";

            botaoApagar.addEventListener("click", async () => {
                const resp = await fetch("/avaliacoes/" + avaliacao.id, {
                    method: "DELETE",
                    headers: { "x-cliente-token": clienteToken }
                });

                if (resp.ok) {
                    card.remove();
                } else {
                    alert("Não foi possível excluir");
                }
            });

            card.appendChild(botaoApagar);
        }

        listaAvaliacoes.appendChild(card);
    });
}

carregarAvaliacoes();