import express from 'express';
import { getStudents, createStudent, updateStudent, updateStudentStatus, deleteStudent } from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, getStudents);
router.post('/', upload.single('photo'), createStudent);
router.patch('/:id', protect, upload.single('photo'), updateStudent);
router.patch('/:id/status', protect, updateStudentStatus);
router.delete('/:id', protect, deleteStudent);

export default router;
