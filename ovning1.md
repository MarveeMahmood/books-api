# Övningar 1 – Din första Express-server

Today the bookshop opens its doors for the first time. Let's see who gets lost.

## Del A · Förstå: läs och rätta

### A1 · Vad svarar servern?

**Uppgift: Läs koden och fyll i tabellen innan du kör den. Kopiera sedan koden till app.js, kör anropen i Insomnia eller Postman och jämför.**

| Anrop | 🤔 Gissning | Statuskod | Vad står i svaret? |
| --- | --- | --- | --- |
| GET / | 200, en välkomsttext | 200 | Texten "Välkommen till bokhandeln" |
| GET /books?author=Lindgren | 200, Lindgrens böcker | 200 | Två böcker: Vi på Saltkråkan och Pippi Långstrump |
| GET /books?author=lindgren | Samma som ovan? | 200 | En tom lista [] |
| GET /books/4 | 200, Sagan om ringen | 200 | Sagan om ringen |
| GET /books/9 | 404 | 404 | { "error": "Boken finns inte" } |
| GET /books/cheap | 200, de billiga böckerna | 404 | { "error": "Boken finns inte" } |
| GET /Books/4 | 404, stort B | 200 | Sagan om ringen |
| POST /books | 404 | 404 | HTML-sida med texten "Cannot POST /books" |

**1. GET /books/cheap ger inte de billiga böckerna. Varför? Vilken route svarar egentligen, och vad blir Number('cheap')?**

🤔 Gissning: The cheap books are hiding from me.

[Express läser routes uppifrån och ned och kör den första som matchar. /books/:id står före /books/cheap, och :id matchar vad som helst, även ordet cheap. Så det är /books/:id som svarar. Number('cheap') blir NaN, och ingen bok har id NaN. Därför får jag 404 "Boken finns inte". Routen /books/cheap nås aldrig.]

**2. Flytta en rad så att /books/cheap fungerar. Vilken regel om ordningen på routes lär du dig av det?**

🤔 Gissning: Cheap books need to stand in line first.

[Jag flyttade routen /books/cheap så att den står före /books/:id. Nu svarar GET /books/cheap med böckerna som kostar under 100 kr: Vi på Saltkråkan och Pippi Långstrump.

Regeln: specifika routes ska stå före routes med en parameter som :id.]

```js
app.get('/books/cheap', (req, res) => {
  res.json(books.filter(b => b.price < 100));
});

app.get('/books/:id', (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) {
    return res.status(404).json({ error: 'Boken finns inte' });
  }
  res.json(book);
});
```

- Vad: /books/cheap står nu före /books/:id.
- Varför: Express tar den första route som matchar, så den specifika måste komma först.
- Om man hoppar över det: /books/:id fångar ordet cheap och svarar 404.

**3. POST /books svarar med HTML och inte JSON. Varifrån kommer det svaret?**

🤔 Gissning: Not from me, I never wrote any HTML.

[Det finns ingen app.post('/books') i koden, bara GET-routes. GET /books och POST /books är två olika routes. Ingen route matchar, så Express svarar själv med sin inbyggda 404-sida, och den är i HTML.]

**4. Varför ger lindgren med litet l en tom lista men /Books/4 med stort B fungerar?**

🤔 Gissning: Express is relaxed about the path but strict about the query.

[lindgren jämförs i min egen kod med ===, och === bryr sig om stora och små bokstäver. 'lindgren' === 'Lindgren' är false, så inga böcker matchar.

/Books/4 fungerar eftersom Express själv inte bryr sig om stora och små bokstäver i sökvägen. /Books matchar /books.]