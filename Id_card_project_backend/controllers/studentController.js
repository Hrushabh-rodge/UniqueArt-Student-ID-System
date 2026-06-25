import Student from '../models/Student.js';
import Organization from '../models/Organization.js';

export const getStudents = async (req, res) => {
  const { orgId, className, division, search } = req.query;
  let query = {};
  if (orgId) query.orgId = orgId;
  if (className) query.className = className;
  if (division) query.division = division;
  if (search) {
    query.$Or = [
      { studentName: { $regex: search, $options: 'i' } },
      { rollNo: { $regex: search, $options: 'i' } },
      { idNumber: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const students = await Student.find(query).sort({ submittedAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createStudent = async (req, res) => {
  try {
    const { orgId } = req.body;

    const org = await Organization.findById(orgId);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    // Check link expiry
    if (org.expiry && new Date(org.expiry) < new Date()) {
      return res.status(410).json({ message: 'Registration link has expired' });
    }

    if (org.customTemplate && org.customTemplate.fields) {
      const usedFields = org.customTemplate.fields.filter(f => !['shape', 'static_text', 'static_image'].includes(f.type));
      for (const field of usedFields) {
        // Skip photo field validation - handled by Multer fileFilter
        if (field.fieldId === 'photo') continue;
        const val = req.body[field.fieldId];
        if ((!val || (typeof val === 'string' && !val.trim())) && field.fieldId !== 'qrCode') {
          return res.status(400).json({ message: `${field.label} is required.` });
        }
      }
    }

    const { rollNo, className, division, contactNo } = req.body;
    if (rollNo && className && division) {
      const rollDup = await Student.findOne({ orgId, className, division, rollNo });
      if (rollDup) return res.status(400).json({ message: `Roll No ${rollNo} already exists in ${className} - Div ${division}.` });
    }
    if (contactNo) {
      const contactDup = await Student.findOne({ orgId, contactNo });
      if (contactDup) return res.status(400).json({ message: 'A student with this contact number is already registered.' });
    }

    const updatedOrg = await Organization.findByIdAndUpdate(
      orgId,
      { $inc: { studentCount: 1, nextIdSequence: 1 } },
      { new: false }
    );

    const currentSequence = updatedOrg.nextIdSequence;
    const prefix = org.name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'STU';
    const idNumber = `${prefix}-${String(currentSequence).padStart(3, '0')}`;

    const studentData = { ...req.body, idNumber };

    // Handle photo upload - store URL path
    if (req.file) {
      const fileUrl = `/uploads/students/${req.file.filename}`;
      studentData.photo = fileUrl;
    } else if (req.body.photo) {
      studentData.photo = req.body.photo;
    }

    if (org.customTemplate) {
      studentData.snapshotTemplate = org.customTemplate;
    }

    if (!studentData.className) {
      studentData.className = req.body.class || req.body.Class || req.body.CLASS || '';
    }
    if (!studentData.rollNo) {
      studentData.rollNo = req.body.rollNumber || req.body.RollNo || '';
    }

    const student = new Student(studentData);

    if (!student.className && org.customTemplate?.fields?.some(f => f.fieldId === 'className')) {
      return res.status(400).json({ message: "Class name is required." });
    }

    await student.save({ validateBeforeSave: false });

    res.status(201).json(student);
  } catch (error) {
    console.error('Student Creation Error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const { studentName, contactNo, parentContactNo, email, bloodGroup, address, className, division, rollNo, dob, removePhoto } = req.body;
    
    if (studentName !== undefined) student.studentName = studentName;
    if (contactNo !== undefined) student.contactNo = contactNo;
    if (parentContactNo !== undefined) student.parentContactNo = parentContactNo;
    if (email !== undefined) student.email = email;
    if (bloodGroup !== undefined) student.bloodGroup = bloodGroup;
    if (address !== undefined) student.address = address;
    if (className !== undefined) student.className = className;
    if (division !== undefined) student.division = division;
    if (rollNo !== undefined) student.rollNo = rollNo;
    if (dob !== undefined) student.dob = dob;
    
    // Handle photo upload or removal
    if (req.file) {
      student.photo = `/uploads/students/${req.file.filename}`;
    } else if (removePhoto === 'true') {
      student.photo = null;
    }

    await student.save({ validateBeforeSave: false });
    res.json(student);
  } catch (error) {
    console.error('Student Update Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const updateStudentStatus = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (student) {
      student.status = req.body.status || student.status;
      const updated = await student.save();
      res.json(updated);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (student) {
      await Organization.findByIdAndUpdate(student.orgId, { $inc: { studentCount: -1 } });
      res.json({ message: 'Student removed' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
