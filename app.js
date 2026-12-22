import express from 'express';


const app = express();
app.use(express.json()); // Translator, Middleware to parse JSON request bodies

let books = [
  { id: 1, title: 'Röda rummet', author: 'Strindberg', price: 100 },
  { id: 2, title: 'Alice i underlandet', author: 'Carroll', price: 150 },
  { id: 3, title: 'Vi på Saltkråkan', author: 'Lindgren', price: 80 },
  { id: 4, title: 'Sagan om ringen', author: 'Tolkien', price: 120 },
  { id: 5, title: 'Pippi Långstrump', author: 'Lindgren', price: 95 },
  { id: 6, title: 'Hobbiten', author: 'Tolkien', price: 130 }
];




app.post('/books', (req, res) => {
  const book = {
    id: books.length + 1,
    title: req.body.title,
    price: req.body.price
  };
  books.push(book);
  res.status(201).json(book);
});
app.listen(3000);