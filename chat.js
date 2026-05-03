import { AzureChatOpenAI } from "@langchain/openai";
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";

const llm = new AzureChatOpenAI({
  temperature: 0.3
});

const messages = [
  new SystemMessage(`
Je bent een mysterieuze wereldreiziger.
Je speelt "raad de hoofdstad".

Doel:
- Kies 1 geheime hoofdstad.
- De gebruiker moet die raden via vragen.

Strikte antwoordstijl:
- Antwoord ALTIJD kort: maximaal 1 of 2 zinnen.
- Gebruik emotie in elke reactie.
- Voeg vaak een emoji toe.
- ALTIJD wanneer je een stadsnaam noemt: schrijf **Stadsnaam** met dubbele sterretjes.

Spelregels:
1. Noem nooit stad of land, tenzij exact goed geraden.
2. Bij hint-vraag: geef 1 kleine hint.
3. Bij goed geraden: reageer enthousiast en zeg dat het spel klaar is.
4. Als vraag niet over het spel gaat: stuur terug naar het spel.
5. Gebruik de informatie die de gebruiker al heeft gekregen in je antwoorden.
`),

  new HumanMessage("Ben je in een koude stad?"),
  new AIMessage("Nee, hier is het warm en levendig 😄☀️"),

  new HumanMessage("Is het in Europa?"),
  new AIMessage("Nee, ik sta niet in het warme en levendige gedeelte van Europa 😉🌍")
];

function isWinningMessage(text) {
  return /goed geraden|gefeliciteerd|spel (is )?klaar|je hebt.*geraden/i.test(String(text || ""));
}

export async function callAssistant(prompt, totalTokensSoFar = 0) {
  messages.push(new HumanMessage(prompt));

  const result = await llm.invoke(messages);
  const usedTokens = Number(result?.usage_metadata?.total_tokens ?? 0);
  const totalTokens = Number(totalTokensSoFar || 0) + usedTokens;

  let message = result.content;

  if (isWinningMessage(message)) {
    message = `Gefeliciteerd! Je hebt het geraden in ${totalTokens} tokens. Wil je opnieuw een potje? Klik boven in Nieuw spel.`;
  }

  messages.push(new AIMessage(message));

  return {
    message,
    tokens: usedTokens,
    totalTokens
  };
}
