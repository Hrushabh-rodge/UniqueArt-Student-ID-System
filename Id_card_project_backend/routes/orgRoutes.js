import express from 'express';
import { getOrgs, getOrgById, getOrgByToken, createOrg, deleteOrg, updateTemplate, updateCustomTemplate, regenerateToken } from '../controllers/orgController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getOrgs);
router.get('/:id', protect, getOrgById);
router.get('/token/:token', getOrgByToken); // Public
router.post('/', protect, createOrg);
router.delete('/:id', protect, deleteOrg);
router.patch('/:id/template', protect, updateTemplate);
router.patch('/:id/custom-template', protect, updateCustomTemplate);
router.patch('/:id/token', protect, regenerateToken);

export default router;