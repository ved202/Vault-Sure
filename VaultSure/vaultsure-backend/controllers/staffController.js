const { pool } = require('../config/db');

// ─── DASHBOARD STATS ─────────────────────────────────────────────────────────
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [[totals]] = await pool.query(`
      SELECT
        COUNT(*) AS total_documents,
        SUM(status = 'pending')  AS pending,
        SUM(status = 'review')   AS in_review,
        SUM(status = 'verified') AS verified,
        SUM(status = 'rejected') AS rejected
      FROM documents`);

    const [[users]] = await pool.query(`
      SELECT
        COUNT(*) AS total_users,
        SUM(role = 'customer') AS customers,
        SUM(role = 'staff')    AS staff
      FROM users WHERE is_active = 1`);

    const [byCategory] = await pool.query(`
      SELECT dc.name AS category, COUNT(*) AS count
      FROM documents d
      JOIN document_categories dc ON dc.id = d.category_id
      GROUP BY dc.name ORDER BY count DESC`);

    const [recentActivity] = await pool.query(`
      SELECT dr.action, dr.remarks, dr.reviewed_at,
             u_staff.name AS reviewer,
             d.doc_name,
             u_cust.name  AS customer
      FROM document_reviews dr
      JOIN documents d       ON d.id  = dr.document_id
      JOIN users u_staff     ON u_staff.id = dr.reviewed_by
      JOIN users u_cust      ON u_cust.id  = d.customer_id
      ORDER BY dr.reviewed_at DESC LIMIT 10`);

    res.json({
      success: true,
      stats: { ...totals, ...users },
      byCategory,
      recentActivity,
    });
  } catch (err) { next(err); }
};

// ─── GET ALL DOCUMENTS FOR REVIEW ────────────────────────────────────────────
exports.getAllDocuments = async (req, res, next) => {
  try {
    const { status, category_id, customer_id, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let where  = 'WHERE 1=1';
    const params = [];

    if (status)      { where += ' AND d.status = ?';      params.push(status); }
    if (category_id) { where += ' AND d.category_id = ?'; params.push(category_id); }
    if (customer_id) { where += ' AND d.customer_id = ?'; params.push(customer_id); }

    const [rows] = await pool.query(`
      SELECT d.*, dc.name AS category,
             u.name  AS customer_name,
             u.email AS customer_email,
             u.phone AS customer_phone,
             (SELECT remarks    FROM document_reviews WHERE document_id = d.id ORDER BY reviewed_at DESC LIMIT 1) AS latest_remark,
             (SELECT u2.name    FROM document_reviews dr2 JOIN users u2 ON u2.id = dr2.reviewed_by WHERE dr2.document_id = d.id ORDER BY dr2.reviewed_at DESC LIMIT 1) AS last_reviewer
      FROM documents d
      JOIN document_categories dc ON dc.id = d.category_id
      JOIN users u ON u.id = d.customer_id
      ${where}
      ORDER BY d.uploaded_at DESC
      LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    res.json({ success: true, documents: rows });
  } catch (err) { next(err); }
};

// ─── REVIEW A DOCUMENT ───────────────────────────────────────────────────────
exports.reviewDocument = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { action, remarks } = req.body;
    if (!['verified','rejected','review'].includes(action))
      return res.status(400).json({ success: false, message: 'Invalid action' });

    const [rows] = await pool.query('SELECT * FROM documents WHERE id = ?', [req.params.id]);
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Document not found' });

    await conn.beginTransaction();
    await conn.query('UPDATE documents SET status = ? WHERE id = ?', [action, req.params.id]);
    await conn.query(
      'INSERT INTO document_reviews (document_id, reviewed_by, action, remarks) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, action, remarks || null]
    );
    await conn.commit();

    res.json({ success: true, message: `Document ${action} successfully` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// ─── GET ALL CUSTOMERS ────────────────────────────────────────────────────────
exports.getAllCustomers = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone, u.created_at,
             COUNT(d.id)                        AS total_docs,
             SUM(d.status = 'verified')          AS verified_docs,
             SUM(d.status = 'pending')           AS pending_docs,
             SUM(d.status = 'rejected')          AS rejected_docs
      FROM users u
      LEFT JOIN documents d ON d.customer_id = u.id
      WHERE u.role = 'customer' AND u.is_active = 1
      GROUP BY u.id
      ORDER BY u.created_at DESC`);

    res.json({ success: true, customers: rows });
  } catch (err) { next(err); }
};

// ─── GET CUSTOMER DOCUMENTS ───────────────────────────────────────────────────
exports.getCustomerDocuments = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, dc.name AS category
       FROM documents d
       JOIN document_categories dc ON dc.id = d.category_id
       WHERE d.customer_id = ?
       ORDER BY d.uploaded_at DESC`,
      [req.params.customerId]
    );
    res.json({ success: true, documents: rows });
  } catch (err) { next(err); }
};
