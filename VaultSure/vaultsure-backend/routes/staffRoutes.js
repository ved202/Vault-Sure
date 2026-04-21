const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('staff'));

router.get('/dashboard',                          ctrl.getDashboardStats);
router.get('/documents',                          ctrl.getAllDocuments);
router.put('/documents/:id/review',               ctrl.reviewDocument);
router.get('/customers',                          ctrl.getAllCustomers);
router.get('/customers/:customerId/documents',    ctrl.getCustomerDocuments);

module.exports = router;
