# Övningar 2 – REST-API med statuskoder

The bookshop gets a back office. Sara can finally add, change and throw out books.

## Förberedelse

**Uppgift: Lägg till app.use(express.json()); direkt efter const app = express();. Flytta in arrayen från books.js i app.js och skriv let books = [...].**

**Så här gjorde jag:**

1. Jag lade till app.use(express.json()); högst upp i app.js. [Varför: utan den är req.body undefined, och POST och PUT skickar sin data i body.]
2. Jag tog bort import { books } och skrev let books = [...] direkt i app.js. [Varför: DELETE ersätter hela arrayen med filter, och en importerad variabel går inte att ersätta.]
3. Jag testade GET /books i Postman och fick fortfarande 200 och sex böcker.

## Del A · Förstå: läs och rätta

### A1 · Vilken statuskod?

**Uppgift: Skriv vilken statuskod servern ska svara med i varje situation. Välj bland 200, 201, 204, 400, 404, 409 och 500.**

🤔 Gissning: 200 for everything, how hard can it be?

| Situation | Statuskod |
| --- | --- |
| 1. Klienten hämtar alla böcker | 200 |
| 2. En ny bok har skapats | 201 |
| 3. POST /books skickas utan title | 400 |
| 4. GET /books/99 och det finns ingen bok med id 99 | 404 |
| 5. DELETE /books/3 lyckas | 204 |
| 6. POST /books med en titel som redan finns | 409 |
| 7. Koden kraschar med TypeError: Cannot read properties of undefined | 500 |
| 8. PUT /books/2 med price: "gratis" | 400 |
| 9. En bok har ändrats med PUT | 200 |

**Vilka av koderna betyder att klienten gjorde fel, och vilka att servern gjorde fel?**

[Vad: 400, 404 och 409 betyder att klienten gjorde fel. 500 betyder att servern gjorde fel.
Varför: 4xx är fel i anropet, till exempel fel data eller något som inte finns. 5xx är när vår egen kod kraschar.
När: 2xx betyder att allt gick bra.]

**409 har du sett förut i en annan form under vecka 2. Vilket MySQL-fel motsvarar det?**

[Vad: Duplicate entry, fel 1062, när man lägger in ett värde som redan finns i en UNIQUE-kolumn.
Varför: båda betyder att värdet redan finns.
När: när någon försöker skapa en dubblett.]

### A2 · Vad är fel med POST-routen?

**Uppgift: Koden nedan ska skapa en ny bok. Kör den och skicka POST med JSON-bodyn från påminnelsen.**

Erik wrote this route in five minutes. It adds books. Sort of.

**Så här gjorde jag:** Jag klistrade in koden i app.js och skickade POST /books i Postman med Body, raw och JSON.

**1. Vilken statuskod och vilket svar får du? Vilken rad saknas?**

🤔 Gissning: Nobody can read the note.

[Vad: 500 och TypeError: Cannot read properties of undefined (reading 'title').
Varför: app.use(express.json()) saknas, så req.body är undefined.
När: varje gång någon skickar en body.]

**2. Lägg till raden. Svaret har nu fel statuskod. Vilken ska det vara, och hur skriver du det?**

[Vad: det blir 200, men det ska vara 201 Created. Jag skrev res.status(201).json(book).
Varför: 201 berättar för klienten att något nytt har skapats.
När: alltid när POST lyckas skapa något.]

**3. Vad händer om du skickar en body utan title? Är det bra?**

[Vad: en bok skapas ändå, utan titel. Jag fick 201 och { "id": 9, "price": 110 }.
Varför: det finns ingen validering.
När: det är inte bra. Det ska bli 400.]

**4. Ta bort bok 3 för hand ur arrayen i koden, starta om och skapa två nya böcker. Vilka id får de? Vad är problemet med books.length + 1, och hur löser du det?**

[Vad: de fick id 6 och 7. Men Hobbiten har redan id 6, så två böcker fick samma id.
Varför: books.length + 1 räknar hur många böcker det finns, inte vilka id som redan används.
När: efter en DELETE. Lösningen är en räknare, let nextId = 7 och nextId++.]

**5. author kommer aldrig med i den nya boken. Varför?**

[Vad: koden tar bara med title och price.
Varför: ingen skrev author: req.body.author.
När: jag löste det med const { title, author, price } = req.body.]

=============================================================================================================

## Del B · Bygg resten av API:et

**Uppgift B1: Skriv en funktion validateBook som returnerar ett felmeddelande, eller null om allt är okej. title måste vara en text som inte är tom. price måste vara ett tal som är 0 eller större.**

**Uppgift B2: Bygg POST /books (400, 409, 201), PUT /books/:id (404, 400, 409, 200) och DELETE /books/:id (404, 204).**

🤔 Gissning: Erik's "gratis" price is finally banned.

**Så här gjorde jag:**

1. Jag skrev validateBook med typeof och trim(). [Varför: typeof stoppar "105" som text, och trim() stoppar titlar som bara är mellanslag.]
2. Jag lade till let nextId = 7 bredvid books. [Varför: räknaren går bara uppåt, så ett id används aldrig två gånger.]
3. Jag skrev POST /books: först validering (400), sedan kontroll av dubbletter med toLowerCase() (409), sist push och 201 med den nya boken. [Varför: ingen dålig data ska komma in i arrayen, och klienten behöver få tillbaka sitt nya id.]
4. Jag skrev PUT /books/:id: först 404 om boken saknas, sedan validering (400), sedan 409 om en annan bok har titeln. Jag jämförde med b.id !== id. [Varför: annars blockerar boken sig själv när den behåller sin egen titel.]
5. Jag skrev DELETE /books/:id med some för 404 och filter för att ta bort, och svarade 204. [Varför: 204 betyder att det lyckades men att det inte finns något att skicka tillbaka.]
6. Jag testade i Postman: Mio min Mio gav 201 med id 7, samma bok igen gav 409 och en bok utan titel gav 400.

**Min validateBook:**

```js
function validateBook(body) {
  if (!body) {
    return 'Body saknas';
  }

  if (typeof body.title !== 'string' || body.title.trim() === '') {
    return 'title måste vara en text som inte är tom';
  }

  if (typeof body.price !== 'number' || body.price < 0) {
    return 'price måste vara ett tal som är 0 eller större';
  }

  return null;
}
```

- Vad: en funktion som kollar title och price och returnerar ett felmeddelande eller null.
- Varför: POST och PUT ska kontrollera på samma sätt, så jag skriver koden en gång.
- Om man hoppar över det: böcker utan titel eller med priset "gratis" kommer in i arrayen.

=====================================================================================

## Del C · Testkörning

**Uppgift: Starta om servern så att datan är i startläget. Kör anropen i ordning och fyll i tabellen. Skriv först vilken statuskod du förväntar dig, och sedan vad du fick.**

Inspector mode on. Ten requests, ten faces.

**Så här gjorde jag:** Jag startade om servern med Ctrl + C och npm run dev, och skickade anropen i ordning i Postman med Body, raw och JSON.

| Anrop | Förväntad | Fick |
| --- | --- | --- |
| 1. GET /books/7 | 404 | 404 |
| 2. POST /books Mio min Mio | 201 | 201 |
| 3. GET /books/7 | 200 | 200 |
| 4. POST /books utan title | 400 | 400 |
| 5. POST /books Ronja med price "105" | 400 | 400 |
| 6. POST /books hobbiten | 409 | 409 |
| 7. PUT /books/6 Hobbiten | 200 | 200 |
| 8. PUT /books/4 Hobbiten | 409 | 409 |
| 9. DELETE /books/3 | 204 | 204 |
| 10. DELETE /books/3 | 404 | 404 |

**1. Varför ger anrop 5 ett fel fast priset står där?**

[Vad: "105" står inom citattecken och är därför text.
Varför: typeof "105" är string, och validateBook kräver ett tal.
När: frontenden måste skicka 105 utan citattecken.]

**2. Varför ger anrop 7 inget 409, fast titeln Hobbiten redan finns?**

[Vad: titeln tillhör samma bok, id 6.
Varför: jag hoppar över boken jag ändrar med b.id !== id.
När: 409 kommer bara om en annan bok har titeln, som i anrop 8.]

**3. Starta om servern och kör GET /books/7. Var är Mio min Mio? Vad behöver vi för att datan ska finnas kvar?**

🤔 Gissning: Mio went home for Christmas.

[Vad: jag fick 404, Mio min Mio är borta.
Varför: arrayen finns bara i serverns minne och börjar om från koden vid varje omstart.
När: för att datan ska finnas kvar behövs en databas, till exempel MySQL.]