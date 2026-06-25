import Organization from '../models/Organization.js';
import crypto from 'crypto';

export const getOrgs = async (req, res) => {
  try {
    const orgs = await Organization.find({ createdBy: req.admin._id });
    res.json(orgs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrgById = async (req, res) => {
  try {
    const org = await Organization.findOne({ _id: req.params.id, createdBy: req.admin._id });
    if (org) res.json(org);
    else res.status(404).json({ message: 'Organization not found or you do not have permission' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrgByToken = async (req, res) => {
  try {
    const org = await Organization.findOne({ token: req.params.token });
    if (!org) {
      return res.status(404).json({ message: 'Organization not found or invalid token' });
    }
    if (org.expiry && new Date(org.expiry) < new Date()) {
      return res.status(400).json({ message: 'Registration link has expired' });
    }
    res.json(org);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOrg = async (req, res) => {
  const { name, shortCode, type, address, template, academicYear, expiry } = req.body;
  const token = crypto.randomBytes(8).toString('hex');
  try {
    const org = await Organization.create({
      name, shortCode, type, address, template, academicYear,
      token, expiry: expiry ? new Date(expiry) : null,
      createdBy: req.admin._id
    });
    res.status(201).json(org);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteOrg = async (req, res) => {
  try {
    const org = await Organization.findOneAndDelete({ _id: req.params.id, createdBy: req.admin._id });
    if (org) res.json({ message: 'Organization removed' });
    else res.status(404).json({ message: 'Organization not found or you do not have permission' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTemplate = async (req, res) => {
  try {
    const org = await Organization.findOne({ _id: req.params.id, createdBy: req.admin._id });
    if (org) {
      org.template = req.body.template || org.template;
      const updatedOrg = await org.save();
      res.json(updatedOrg);
    } else {
      res.status(404).json({ message: 'Organization not found or you do not have permission' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCustomTemplate = async (req, res) => {
  try {
    const org = await Organization.findOne({ _id: req.params.id, createdBy: req.admin._id });
    if (org) {
      if (req.body.customTemplate !== undefined) org.customTemplate = req.body.customTemplate;
      const updatedOrg = await org.save();
      res.json(updatedOrg);
    } else {
      res.status(404).json({ message: 'Organization not found or you do not have permission' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const regenerateToken = async (req, res) => {
  try {
    const org = await Organization.findOne({ _id: req.params.id, createdBy: req.admin._id });
    if (!org) {
      return res.status(404).json({ message: 'Organization not found or you do not have permission' });
    }
    org.token = crypto.randomBytes(8).toString('hex');
    org.expiry = null;
    const updatedOrg = await org.save();
    res.json(updatedOrg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};