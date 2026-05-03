import express from 'express'
import { callAssistant } from './chat.js'

const app = express()
app.use(express.json())

app.post('/api/chat', async (req, res) => {
  const { message, totalTokens = 0 } = req.body;
  const response = await callAssistant(message, totalTokens);
  res.json(response);
})
app.use(express.static("public"));
app.get("/", (req, res) => {
  res.sendFile("public/index.html", { root: "." });
});
app.listen(3001, () => console.log(`Serving on http://localhost:3001`))

