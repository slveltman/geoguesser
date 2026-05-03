let submitButton = document.getElementById("send-btn");
let inputField = document.getElementById("user-input");
let chatWindow = document.getElementById("chat-window");
let isSending = false;
let tokenCount = 0;

const counterElement = document.getElementById("question-counter");
const resetButton = document.getElementById("reset-btn");


function resetGame() {
  tokenCount = 0;
  counterElement.textContent = `Tokens: 0`;
  chatWindow.innerHTML = `<div class="message ai">Hoi! ik heb een nieuwe stad in gedachten. Kan jij hem raden? 🧐</div>`;
  inputField.value = "";
  inputField.focus();
}

function scrollChatToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function simpleMarkdownToHtml(md) {
  let text = escapeHtml(md || "");
  console.log("Voor markdown:", md);
  
  // **vet**
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  
  // *cursief*
  text = text.replace(/\*(.+?)\*/g, "<em>$1</em>");
  
  console.log("Na markdown:", text);
  return text;
}


submitButton.addEventListener("click", async () => {
  if (isSending) return; // voorkom dubbele clicks
  const message = inputField.value.trim();
  if (!message) return;

  isSending = true;
  submitButton.disabled = true;
  inputField.disabled = true;

  // gebruiker bericht tonen
  chatWindow.innerHTML += `<div class="message user">${simpleMarkdownToHtml(message)}</div>`;
  inputField.value = "";
  scrollChatToBottom();

  try {
  // naar server sturen
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, totalTokens: tokenCount })  });

    const data = await response.json();
    tokenCount = Number(data.totalTokens ?? (tokenCount + Number(data.tokens || 0)));
    counterElement.textContent = `Tokens: ${tokenCount}`;

    const aiHtml = simpleMarkdownToHtml(data.message);
  chatWindow.innerHTML += `<div class="message ai">${aiHtml}</div>`;
  scrollChatToBottom();
} finally {
  isSending = false;
  submitButton.disabled = false;
  inputField.disabled = false;
  inputField.focus();
}
});

inputField.addEventListener("keydown", (event) => {
if (event.key === "Enter") {
event.preventDefault();
submitButton.click();
}
});

resetButton.addEventListener("click", resetGame);
