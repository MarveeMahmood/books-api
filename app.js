import express from 'express';

const app = express();
app.use(express.json());

let books = [
  { id: 1, title: 'Röda rummet', author: 'Strindberg', price: 100 },
  { id: 2, title: 'Alice i underlandet', author: 'Carroll', price: 150 },
  { id: 3, title: 'Vi på Saltkråkan', author: 'Lindgren', price: 80 },
  { id: 4, title: 'Sagan om ringen', author: 'Tolkien', price: 120 },
  { id: 5, title: 'Pippi Långstrump', author: 'Lindgren', price: 95 },
  { id: 6, title: 'Hobbiten', author: 'Tolkien', price: 130 }
];

let nextId = 7;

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

app.post('/books', (req, res) => {
  const error = validateBook(req.body);
  if (error) {
    return res.status(400).json({ error: error });
  }

  const { title, author, price } = req.body;

  const exists = books.some(b => b.title.toLowerCase() === title.toLowerCase());
  if (exists) {
    return res.status(409).json({ error: 'Titeln finns redan' });
  }

  const book = { id: nextId++, title: title, author: author, price: price };
  books.push(book);

  res.status(201).json(book);
});

app.put('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) {
    return res.status(404).json({ error: 'Boken finns inte' });
  }

  const error = validateBook(req.body);
  if (error) {
    return res.status(400).json({ error: error });
  }

  const { title, author, price } = req.body;

  const taken = books.some(b => b.id !== id && b.title.toLowerCase() === title.toLowerCase());
  if (taken) {
    return res.status(409).json({ error: 'Titeln används redan av en annan bok' });
  }

  book.title = title;
  book.author = author;
  book.price = price;

  res.json(book);
});

app.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id);

  const exists = books.some(b => b.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Boken finns inte' });
  }

  books = books.filter(b => b.id !== id);
  res.sendStatus(204);
});

app.listen(3000, () => {
  console.log('Servern kör på http://localhost:3000');
});
