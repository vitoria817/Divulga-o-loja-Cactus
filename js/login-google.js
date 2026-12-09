import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBeUlBEo708NtjqIPW7QTvFO4Ypn_59OIQ",
  authDomain: "cactus-d0264.firebaseapp.com",
  projectId: "cactus-d0264",
  storageBucket: "cactus-d0264.firebasestorage.app",
  messagingSenderId: "1033720222972",
  appId: "1:1033720222972:web:fba1a61dccfcf94fdc3379"
};

const PAGINA_DEPOIS_DO_LOGIN = "vendedora.html";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const campoEmail = document.querySelector('input[placeholder="Digite seu e-mail"]');
const campoSenha = document.querySelector('input[placeholder="Digite sua senha"]');
const botoes = [...document.querySelectorAll("button")];
const btnEntrar = botoes.find(b => b.textContent.trim() === "Entrar");
const btnGoogle = botoes.find(b => b.textContent.includes("Google"));

const erro = document.createElement("p");
erro.style.cssText = "color:#b00020;text-align:center;font-size:14px;margin:12px 0 0;";
btnGoogle.insertAdjacentElement("afterend", erro);

btnEntrar.addEventListener("click", async (e) => {
  e.preventDefault();
  erro.textContent = "";
  if (!campoEmail.value.trim() || !campoSenha.value) {
    erro.textContent = "Preencha e-mail e senha.";
    return;
  }
  try {
    await signInWithEmailAndPassword(auth, campoEmail.value.trim(), campoSenha.value);
  } catch {
    erro.textContent = "E-mail ou senha incorretos.";
  }
});

btnGoogle.addEventListener("click", async (e) => {
  e.preventDefault();
  erro.textContent = "";
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch {
    erro.textContent = "Não foi possível entrar com o Google.";
  }
});

onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) return;

  const permissao = await getDoc(doc(db, "admins", usuario.uid));
  if (!permissao.exists()) {
    await signOut(auth);
    erro.textContent = "Esta conta não tem permissão de vendedora.";
    return;
  }

  window.location.href = PAGINA_DEPOIS_DO_LOGIN;
});