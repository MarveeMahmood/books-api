
import express from 'express';
import { books } from './books.js';
const app = express (); // funciton was not called
app.get('/books', (req, res) => { // slash was missing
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

app.listen(3000); // door lock opened