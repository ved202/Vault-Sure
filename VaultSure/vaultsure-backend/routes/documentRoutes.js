const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/documentController');
const { protect, authorize } = require('../middleware/auth');
const upload  = require('../middleware/upload');

router.use(protect);

router.get('/categories', ctrl.getCategories);
router.get('/tracker',    authorize('customer'), ctrl.getStatusTracker);
router.get('/',           authorize('customer'), ctrl.getMyDocuments);
router.post('/',          authorize('customer'), upload.single('file'), ctrl.uploadDocument);
router.get('/:id',        ctrl.getDocument);
router.get('/:id/download', ctrl.downloadDocument);
router.delete('/:id',     authorize('customer'), ctrl.deleteDocument);

module.exports = router;
