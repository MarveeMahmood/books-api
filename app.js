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

app.listen(3000, () => {
  console.log('Servern kör på http://localhost:3000');
});