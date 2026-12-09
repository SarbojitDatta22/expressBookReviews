const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.get('/books-data', (req, res) => {
  return res.status(200).json(books);
});

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (isValid(username)) {
    users.push({ username, password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
  } else {
    return res.status(409).json({ message: "User already exists!" });
  }
});

public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get(`${BASE_URL}/books-data`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving book list", error: error.message });
  }
});

public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get(`${BASE_URL}/books-data`)
    .then((response) => {
      const book = response.data[isbn];
      if (book) {
        return res.status(200).send(JSON.stringify(book, null, 4));
      } else {
        return res.status(404).json({ message: "Book not found" });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving book by ISBN", error: error.message });
    });
});

public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author.toLowerCase();
  try {
    const response = await axios.get(`${BASE_URL}/books-data`);
    const allBooks = response.data;
    const matchingBooks = Object.keys(allBooks)
      .filter((key) => allBooks[key].author.toLowerCase() === author)
      .map((key) => ({ isbn: key, ...allBooks[key] }));

    if (matchingBooks.length > 0) {
      return res.status(200).send(JSON.stringify({ booksbyauthor: matchingBooks }, null, 4));
    } else {
      return res.status(404).json({ message: "No books found for this author" });
    }
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author", error: error.message });
  }
});

public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  axios.get(`${BASE_URL}/books-data`)
    .then((response) => {
      const allBooks = response.data;
      const matchingBooks = Object.keys(allBooks)
        .filter((key) => allBooks[key].title.toLowerCase() === title)
        .map((key) => ({ isbn: key, ...allBooks[key] }));

      if (matchingBooks.length > 0) {
        return res.status(200).send(JSON.stringify({ booksbytitle: matchingBooks }, null, 4));
      } else {
        return res.status(404).json({ message: "No books found with this title" });
      }
    })
    .catch((error) => {
      return res.status(500).json({ message: "Error retrieving books by title", error: error.message });
    });
});

public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

module.exports.general = public_users;
