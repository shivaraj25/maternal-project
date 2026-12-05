// Storage utility functions for localStorage operations
import Papa from 'papaparse';

export const STORAGE_KEYS = {
  BENEFICIARIES: 'mrms_beneficiaries',
  RELOCATIONS: 'mrms_relocations',
  BWH: 'mrms_bwh',
  SURVEYS: 'mrms_surveys',
  BLOOD_BANK: 'mrms_blood_bank',
  BLOOD_REQUESTS: 'mrms_blood_requests',
  SETTINGS: 'mrms_settings',
  OPERATIONS: 'mrms_operations',
  AUDIT: 'mrms_audit'
};

export const logAudit = (action, details = '') => {
  const entries = getFromStorage(STORAGE_KEYS.AUDIT) || [];
  saveToStorage(STORAGE_KEYS.AUDIT, [{ id: generateId(), action, details, at: new Date().toISOString() }, ...entries].slice(0, 500));
};

export const getFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
};

export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error removing from localStorage:', error);
    return false;
  }
};

export const exportToCSV = (data, filename) => {
  try {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting CSV:', error);
  }
};

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};
