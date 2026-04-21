const path   = require('path');
const fs     = require('fs');
const { pool } = require('../config/db');

// ─── UPLOAD DOCUMENT (Customer) ──────────────────────────────────────────────
exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: 'No file uploaded' });

    const { doc_name, category_id } = req.body;
    if (!doc_name || !category_id)
      return res.status(400).json({ success: false, message: 'doc_name and category_id are required' });

    const { originalname, filename, path: filePath, mimetype, size } = req.file;

    const [result] = await pool.query(
      `INSERT INTO documents
         (customer_id, category_id, doc_name, original_name, stored_name, file_path, mime_type, file_size)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, category_id, doc_name, originalname, filename, filePath, mimetype, size]
    );

    const [rows] = await pool.query(
      `SELECT d.*, dc.name AS category
       FROM documents d
       JOIN document_categories dc ON dc.id = d.category_id
       WHERE d.id = ?`,
      [result.insertId]
    );

    res.status(201).json({ success: true, message: 'Document uploaded successfully', document: rows[0] });
  } catch (err) { next(err); }
};

// ─── GET MY DOCUMENTS (Customer) ─────────────────────────────────────────────
exports.getMyDocuments = async (req, res, next) => {
  try {
    const { status, category_id } = req.query;
    let query = `SELECT d.*, dc.name AS category,
                   (SELECT remarks FROM document_reviews WHERE document_id = d.id ORDER BY reviewed_at DESC LIMIT 1) AS latest_remark
                 FROM documents d
                 JOIN document_categories dc ON dc.id = d.category_id
                 WHERE d.customer_id = ?`;
    const params = [req.user.id];

    if (status)      { query += ' AND d.status = ?';      params.push(status); }
    if (category_id) { query += ' AND d.category_id = ?'; params.push(category_id); }

    query += ' ORDER BY d.uploaded_at DESC';
    const [rows] = await pool.query(query, params);
    res.json({ success: true, documents: rows });
  } catch (err) { next(err); }
};

// ─── GET SINGLE DOCUMENT ─────────────────────────────────────────────────────
exports.getDocument = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, dc.name AS category,
         u.name AS customer_name, u.email AS customer_email
       FROM documents d
       JOIN document_categories dc ON dc.id = d.category_id
       JOIN users u ON u.id = d.customer_id
       WHERE d.id = ?`,
      [req.params.id]
    );
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Document not found' });

    const doc = rows[0];
    // Customers can only see their own docs
    if (req.user.role === 'customer' && doc.customer_id !== req.user.id)
      return res.status(403).json({ success: false, message: 'Access denied' });

    // Fetch review history
    const [reviews] = await pool.query(
      `SELECT dr.*, u.name AS reviewer_name
       FROM document_reviews dr
       JOIN users u ON u.id = dr.reviewed_by
       WHERE dr.document_id = ?
       ORDER BY dr.reviewed_at DESC`,
      [doc.id]
    );
    doc.reviews = reviews;

    res.json({ success: true, document: doc });
  } catch (err) { next(err); }
};

// ─── DOWNLOAD FILE ───────────────────────────────────────────────────────────
exports.downloadDocument = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM documents WHERE id = ?', [req.params.id]);
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Document not found' });

    const doc = rows[0];
    if (req.user.role === 'customer' && doc.customer_id !== req.user.id)
      return res.status(403).json({ success: false, message: 'Access denied' });

    const absPath = path.resolve(doc.file_path);
    if (!fs.existsSync(absPath))
      return res.status(404).json({ success: false, message: 'File not found on server' });

    res.download(absPath, doc.original_name);
  } catch (err) { next(err); }
};

// ─── DELETE DOCUMENT (Customer – only if pending) ────────────────────────────
exports.deleteDocument = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM documents WHERE id = ? AND customer_id = ?',
      [req.params.id, req.user.id]);
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Document not found' });

    const doc = rows[0];
    if (doc.status !== 'pending')
      return res.status(400).json({ success: false, message: 'Only pending documents can be deleted' });

    // Delete physical file
    const absPath = path.resolve(doc.file_path);
    if (fs.existsSync(absPath)) fs.unlinkSync(absPath);

    await pool.query('DELETE FROM documents WHERE id = ?', [doc.id]);
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) { next(err); }
};

// ─── GET ALL DOCUMENT CATEGORIES ─────────────────────────────────────────────
exports.getCategories = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM document_categories ORDER BY id');
    res.json({ success: true, categories: rows });
  } catch (err) { next(err); }
};

// ─── GET STATUS TRACKER (Customer) ───────────────────────────────────────────
exports.getStatusTracker = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.id, d.doc_name, d.original_name, d.status, d.uploaded_at, d.updated_at,
              dc.name AS category,
              (SELECT JSON_ARRAYAGG(
                 JSON_OBJECT(
                   'action', dr2.action,
                   'remarks', dr2.remarks,
                   'reviewer', u2.name,
                   'reviewed_at', dr2.reviewed_at
                 )
               ) FROM document_reviews dr2
               JOIN users u2 ON u2.id = dr2.reviewed_by
               WHERE dr2.document_id = d.id
               ORDER BY dr2.reviewed_at
              ) AS review_history
       FROM documents d
       JOIN document_categories dc ON dc.id = d.category_id
       WHERE d.customer_id = ?
       ORDER BY d.uploaded_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, documents: rows });
  } catch (err) { next(err); }
};
