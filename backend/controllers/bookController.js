const pool = require('../config/db');

function parseBookId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parseNonNegativeInt(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isInteger(num) && num >= 0 ? num : null;
}

function cleanOptionalText(value) {
  return typeof value === 'string' && value.trim() !== '' 
  ? value.trim() 
  : null;
}

function validateBookInput(body) {
  const {title,author,isbn,category,published_year,quantity,available_copies} = body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return { error: 'Book title is required.' };
  }

  if (!author || typeof author !== 'string' || author.trim() === '') {
    return { error: 'Author name is required.' };
  }

  const parsedQuantity = parseNonNegativeInt(quantity);
  if (parsedQuantity === null) {
    return { error: 'Quantity must be a non-negative whole number.' };
  }

  const parsedAvailable = parseNonNegativeInt(available_copies);
  if (parsedAvailable === null) {
    return { error: 'Available copies must be a non-negative whole number.' };
  }

  if (parsedAvailable > parsedQuantity) {
    return { error: 'Available copies cannot exceed total quantity.' };
  }

  let parsedYear = null;
  if (published_year !== undefined && published_year !== null && published_year !== '') {
    parsedYear = parseNonNegativeInt(published_year);
    if (parsedYear === null) {
      return { error: 'Published year must be a valid positive whole number.' };
    }
  }

  return {
    data: {
      title: title.trim(),
      author: author.trim(),
      isbn: cleanOptionalText(isbn),
      category: cleanOptionalText(category),
      published_year: parsedYear,
      quantity: parsedQuantity,
      available_copies: parsedAvailable,
    },
  };
}

function handleDbError(res, err, action) {
  if (err.code === '23505') {
    return res.status(409).json({ message: 'A book with this ISBN already exists.' });
  }
  console.error(`Error ${action}:`, err);
  return res.status(500).json({ message: `Server error ${action}.` });
}

// POST /api/books
async function createBook(req, res) {
  const validation = validateBookInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const {
    title,
    author,
    isbn,
    category,
    published_year,
    quantity,
    available_copies,
  } = validation.data;

  try {
    const query = `
      INSERT INTO books (title, author, isbn, category, published_year, quantity, available_copies)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      title,
      author,
      isbn,
      category,
      published_year,
      quantity,
      available_copies,
    ];
    const result = await pool.query(query, values);
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return handleDbError(res, err, 'adding book');
  }
}
// GET /api/books
async function getAllBooks(req, res) {
  const { search } = req.query;

  try {
    const hasSearch = typeof search === 'string' && search.trim() !== '';
    const result = hasSearch
      ? await pool.query(
          'SELECT * FROM books WHERE title ILIKE $1 OR author ILIKE $1 OR isbn LIKE $1 ORDER BY id DESC',
          [`%${search.trim()}%`]
        )
      : await pool.query('SELECT * FROM books ORDER BY id DESC');

    return res.status(200).json(result.rows);
  } catch (err) {
    return handleDbError(res, err, 'fetching books');
  }
}

// GET /api/books/:id
async function getBookById(req, res) {
  const bookId = parseBookId(req.params.id);
  if (!bookId) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }

  try {
    const result = await pool.query('SELECT * FROM books WHERE id = $1', [bookId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return handleDbError(res, err, 'fetching book');
  }
}

// PUT /api/books/:id
async function updateBook(req, res) {
  const bookId = parseBookId(req.params.id);
  if (!bookId) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }

  const validation = validateBookInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const {title,author,isbn,category,published_year,quantity,available_copies} = validation.data;

  try {
    const query = `
      UPDATE books
      SET title = $1,
          author = $2,
          isbn = $3,
          category = $4,
          published_year = $5,
          quantity = $6,
          available_copies = $7
      WHERE id = $8
      RETURNING *
    `;
    const values = [
      title,
      author,
      isbn,
      category,
      published_year,
      quantity,
      available_copies,
      bookId,
    ];
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return handleDbError(res, err, 'updating book');
  }
}

// DELETE /api/books/:id
async function deleteBook(req, res) {
  const bookId = parseBookId(req.params.id);
  if (!bookId) {
    return res.status(400).json({ message: 'Invalid book ID.' });
  }
  try {
    const result = await pool.query(
      'DELETE FROM books WHERE id = $1 RETURNING *',
      [bookId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Book not found.' });
    }
    return res.status(200).json({
      message: 'Book deleted successfully.',
      book: result.rows[0],
    });
  } catch (err) {
    return handleDbError(res, err, 'deleting book');
  }
}

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
};
