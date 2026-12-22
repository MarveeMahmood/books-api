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

### A2 · Hitta felen

Erik wrote this server at 3 am. Let's count the disasters.

**Uppgift: En kurskamrat har skrivit en server som ska svara på GET /books och GET /books/:id. Den innehåller minst fem fel. Hitta så många du kan genom att bara läsa. Skriv sedan en fungerande version och testa den.**

🤔 Gissning: Five bugs? I bet there are more.

**Så här gjorde jag:**

1. Jag läste koden i PDF:en utan att köra den och skrev ner allt som såg fel ut. [Varför: uppgiften säger att man ska hitta felen genom att bara läsa. Det tränar mig att läsa kod.]
2. Jag ersatte allt i app.js med kurskamratens kod och sparade. Servern körs med npm run dev i terminalen, så den startar om varje gång jag sparar. [Varför: för att se vilka fel som syns när koden körs.]
3. Terminalen kraschade direkt med TypeError: app.get is not a function. Jag ändrade const app = express; till const app = express(); och sparade. [Varför: utan () anropas inte funktionen, så app blir aldrig en server.]
4. Nu kraschade det inte, men terminalen skrev bara Completed running 'app.js' och Postman fick ECONNREFUSED. Jag lade till app.listen(3000); sist i filen. [Varför: utan listen öppnas ingen port och ingen kan nå servern.]
5. Jag skickade GET /books i Postman och fick 404 Cannot GET /books. Jag ändrade 'books' till '/books'. [Varför: en sökväg måste börja med /, annars matchar den aldrig.]
6. GET /books gav nu 500 och ReferenceError: books is not defined. Jag lade till import { books } from './books.js'; högst upp. [Varför: app.js känner bara till det den själv skapar eller importerar.]
7. Jag skickade GET /books/2 och fick 200 men inget svar, och terminalen visade Cannot set headers after they are sent to the client. Jag gjorde om id till ett tal med Number() och lade 404 i en if med return. [Varför: '2' är text och b.id är ett tal, och en route får bara svara en gång.]
8. Jag testade igen i Postman: GET /books gav 200 med alla böcker, GET /books/2 gav 200 med Alice i underlandet och GET /books/9 gav 404 med { "error": "Boken finns inte" }.

**Felen jag hittade:**

[1. books importeras aldrig.
2. const app = express; saknar ().
3. 'books' saknar / i början.
4. b.id === req.params.id jämför ett tal med en text.
5. Routen svarar två gånger, och 404 skickas även när boken finns.
6. app.listen(3000) saknas.]

**Ett av felen gör att servern kraschar direkt när du startar den. Vilket, och vilket felmeddelande får du?**

🤔 Gissning: The missing brackets did it.

[Vad: const app = express; utan () ger TypeError: app.get is not a function.
Varför: utan () blir app själva funktionen och inte en server, så den har ingen get.
När: direkt när servern startar, innan någon har skickat ett anrop.]

**Ett annat fel märks inte förrän du anropar /books/2. Vad svarar servern då, och varför?**

🤔 Gissning: It answers with nothing at all.

[Vad: servern svarar 200 men utan någon bok, och terminalen visar Cannot set headers after they are sent to the client.
Varför: '2' är text och b.id är ett tal, så find hittar inget och book blir undefined. Sedan försöker koden svara en gång till med 404.
När: först när någon anropar /books/:id, eftersom startkoden fungerar.]

**Min rättade version:**

```js
import express from 'express';
import { books } from './books.js';

const app = express();

app.get('/books', (req, res) => {
  res.json(books);
});

app.get('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find(b => b.id === id);

  if (!book) {
    return res.status(404).json({ error: 'Boken finns inte' });
  }

  res.json(book);
});

app.listen(3000);
```

- Vad: Jag lade till importen, (), snedstrecket, Number(), if med return och app.listen.
- Varför: Varje ändring fixar ett av de sex felen.
- Om man hoppar över det: Servern kraschar, hittar inga böcker eller svarar två gånger.
=====================================================================================
## Del B · Bygg egna GET-routes

Time to open my own shop. No Erik allowed behind the counter.

**Uppgift: Skriv en egen app.js från början. Använd books.js från förberedelsen. Alla svar utom det första ska vara JSON.**

| Route | Ska svara med |
| --- | --- |
| GET / | Texten Bokhandelns API. |
| GET /info | { name: 'Bokhandelns API', version: 1, books: 6 }. Antalet ska räknas fram från arrayen. |
| GET /books | Alla böcker. Med ?maxPrice=100 bara böcker som kostar 100 kr eller mindre. |
| GET /books/:id | En bok. Finns den inte: status 404 och { error: 'Boken finns inte' }. |
| GET /authors | En lista med varje författare en gång. |
| GET /authors/:name/books | Alla böcker av författaren, oavsett stora eller små bokstäver. 404 om det inte finns några. |

🤔 Gissning: Six routes, how hard can it be?

**Så här gjorde jag:**

1. Jag tömde app.js och började om med import av express och books, const app = express() och app.listen(3000) med en console.log. [Varför: uppgiften säger att man ska skriva app.js från början. console.log visar i terminalen att servern har startat.]
2. Jag skrev GET / med res.send och testade i Postman. Svaret blev 200 och texten Bokhandelns API. [Varför: det är det enda svaret som ska vara text, så res.send passar.]
3. Jag skrev GET /info med books.length och testade. Svaret blev { "name": "Bokhandelns API", "version": 1, "books": 6 }. [Varför: antalet ska räknas fram, så det stämmer även om fler böcker läggs till.]
4. Jag skrev GET /books. Jag började med alla böcker i let result = books och filtrerade bara om ?maxPrice fanns. Jag gjorde om maxPrice till ett tal med Number(). [Varför: allt i req.query är text, och "100" måste bli 100 för att kunna jämföras med priset.]
5. Jag testade GET /books?maxPrice=100 och fick tre böcker: Röda rummet, Vi på Saltkråkan och Pippi Långstrump.
6. Jag skrev GET /books/:id med Number(), find och en if med return för 404. Jag testade /books/4 (200, Sagan om ringen) och /books/9 (404). [Varför: samma mönster som i A2. return gör att routen bara svarar en gång.]
7. Jag skrev GET /authors med map och new Set. Svaret blev ["Strindberg", "Carroll", "Lindgren", "Tolkien"]. [Varför: map ger alla namn, även dubbletter. Set behåller varje namn bara en gång, och [...] gör om det till en array igen.]
8. Jag skrev GET /authors/:name/books med toLowerCase() på båda sidor och 404 om listan var tom. Jag testade tolkien (200, två böcker) och rowling (404). [Varför: filter ger alltid en array, så jag kollar result.length === 0 för att veta om inget hittades.]

### B2 · Kombinera filter

**Uppgift: Bygg ut GET /books så att ?author= och ?maxPrice= fungerar både var för sig och tillsammans. GET /books?author=Lindgren&maxPrice=90 ska bara ge Vi på Saltkråkan.**

🤔 Gissning: Pippi is too expensive for this filter.

[Vad: jag lade till en if för ?author före if för ?maxPrice, och båda filtrerar samma result.
Varför: varje if körs bara om den delen finns i query, så filtren fungerar både ensamma och tillsammans.
När: GET /books?author=Lindgren&maxPrice=90 ger bara Vi på Saltkråkan, eftersom Pippi kostar 95 kr.]

**Min app.js för del B:**

```js
import express from 'express';
import { books } from './books.js';

const app = express();

app.get('/', (req, res) => {
  res.send('Bokhandelns API');
});

app.get('/info', (req, res) => {
  res.json({
    name: 'Bokhandelns API',
    version: 1,
    books: books.length
  });
});

app.get('/books', (req, res) => {
  let result = books;

  if (req.query.author) {
    const author = req.query.author.toLowerCase();
    result = result.filter(b => b.author.toLowerCase() === author);
  }

  if (req.query.maxPrice) {
    const maxPrice = Number(req.query.maxPrice);
    result = result.filter(b => b.price <= maxPrice);
  }

  res.json(result);
});

app.get('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find(b => b.id === id);

  if (!book) {
    return res.status(404).json({ error: 'Boken finns inte' });
  }

  res.json(book);
});

app.get('/authors', (req, res) => {
  const allAuthors = books.map(b => b.author);
  const authors = [...new Set(allAuthors)];
  res.json(authors);
});

app.get('/authors/:name/books', (req, res) => {
  const name = req.params.name.toLowerCase();
  const result = books.filter(b => b.author.toLowerCase() === name);

  if (result.length === 0) {
    return res.status(404).json({ error: 'Inga böcker av den författaren' });
  }

  res.json(result);
});

app.listen(3000, () => {
  console.log('Servern kör på http://localhost:3000');
});
```

- Vad: sex GET-routes, där /books kan filtrera på både author och maxPrice.
- Varför: Number() för tal från URL:en, toLowerCase() för stora och små bokstäver, return för att bara svara en gång.
- Om man hoppar över det: filtren jämför text med tal, "lindgren" hittar inget och routes kan svara två gånger.

=========================================================================================================

## Del C · Testa och undersök

Inspector mode on. Let's poke the API and see what happens.

**Uppgift: Skapa en samling i Insomnia eller Postman som heter Bokhandeln och spara ett anrop för varje route i del B. Svara sedan på frågorna.**

**Så här gjorde jag:**

1. Jag skapade en samling i Postman som heter Bokhandeln. [Varför: då har jag alla anrop sparade och kan köra dem igen med ett klick.]
2. Jag sparade ett anrop för varje route i del B: /, /info, /books, /books?maxPrice=100, /books/4, /authors och /authors/tolkien/books.
3. Jag körde testerna nedan ett i taget och skrev ner vad som hände.

**1. Vad svarar GET /books/abc? Förklara steg för steg varför.**

🤔 Gissning: abc is not a book, so 404.

[Vad: 404 och { "error": "Boken finns inte" }.
Varför: /books/:id matchar och req.params.id blir 'abc'. Number('abc') blir NaN. Ingen bok har id NaN, så find ger undefined och if (!book) skickar 404.
När: alltid när id inte är ett tal som finns i arrayen.]

**2. Vad händer med GET /books/ (snedstreck på slutet)? Svarar samma route?**

🤔 Gissning: The extra slash will confuse it.

[Vad: jag får 200 och alla böcker, alltså samma route som GET /books.
Varför: Express bryr sig inte om ett snedstreck på slutet som standard.
När: alltid, om man inte slår på strict routing i Express.]

**3. Titta på fliken Headers i svaret. Vilken Content-Type får du från GET / och vilken från GET /info? Vilken Express-metod bestämmer det?**

🤔 Gissning: One is text and one is JSON.

[Vad: GET / ger text/html och GET /info ger application/json.
Varför: res.send med text ger text/html, och res.json sätter application/json.
När: varje gång. Content-Type berättar för klienten vilken sorts data som kommer.]

**4. Öppna http://localhost:3000/info i webbläsaren. Varför fungerar det där, medan POST inte går att testa från adressfältet?**

🤔 Gissning: The browser only knows how to ask, not how to send.

[Vad: /info fungerar i webbläsaren.
Varför: adressfältet kan bara skicka GET, och /info är en GET-route.
När: för POST, PUT och DELETE behöver jag Postman eller Insomnia.]

**5. Stoppa servern och anropa GET /books igen. Vilket fel får du i Insomnia eller Postman?**

🤔 Gissning: Nobody home.

[Vad: Postman kan inte ansluta och visar Error: connect ECONNREFUSED 127.0.0.1:3000.
Varför: när servern är stoppad lyssnar ingen på port 3000.
När: varje gång servern inte körs. Jag startade den igen med npm run dev.]