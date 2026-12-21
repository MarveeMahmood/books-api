import express from 'express';
import { books } from './books.js';
const app = express();
app.get('/', (req, res) => {
    res.send('Välkommen till bokhandeln');
});
app.get('/books', (req, res) => {
    const author = req.query.author;
    if (author) {
        return res.json(books.filter(b => b.author === author));
    }
    res.json(books);
});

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
app.listen(3000);