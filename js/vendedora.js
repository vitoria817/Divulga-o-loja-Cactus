async function publicarSapato(){
    const nome = document.querySelector(".input-sapato-nome").value;
    const descricao = document.querySelector(".input-cadastro-descricao").value;
    const preco = document.querySelector(".input-cadastro-preco").value;
    const fotos = document.getElementById("upload-fotos").files;//files pega as fotos e files[0]pega pela posição
    const cores = document.querySelectorAll('input[name="cor"]:checked');
     

    if (fotos.length === 0) {
        alert("escolha uma foto");
        return;
    }
    //objeto que vai ser enviado para o servidor
    const dadosCadastroSapato= new FormData();
     dadosCadastroSapato.append("nome",nome);
     dadosCadastroSapato.append("descricao",descricao);
     dadosCadastroSapato.append("preco",preco);

     //dadosCadastroSapato.append("fotos",fotos);  o for ja envia as fotos

    cores.forEach(cor => dadosCadastroSapato.append("cores", cor.value));//envia a cor

    for (const foto of fotos) dadosCadastroSapato.append("imagens", foto)
        
        //chama a rota do servidor pra salvar no banco de dados
    const RespostaSapatoPublicado = await fetch ("/sapatos",{
        method: "POST",
        body: dadosCadastroSapato} );//com "" é so texto

    alert(RespostaSapatoPublicado.ok? "Sapato publicado!" : "Erro ao publicar");
}
    
     
    