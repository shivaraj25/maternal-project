import { STORAGE_KEYS, saveToStorage, getFromStorage } from '../utils/storage';

export const sampleBeneficiaries = [
  { id: 1, beneficiaryId: 'ASR-2024-001', name: 'Kumari Vanthala', age: 24, village: 'Lambasingi', mandal: 'Chintapalle', edd: '2025-01-15', gravida: 2, ancStatus: 'Complete', distanceToFacility: '25 km', transportAvailable: false, ashaWorker: 'Sita Devi', ashaPhone: '9876543210', relocationStatus: 'Relocated', registrationDate: '2024-08-10' },
  { id: 2, beneficiaryId: 'ASR-2024-002', name: 'Lakshmi Pangi', age: 22, village: 'Araku', mandal: 'Araku Valley', edd: '2025-02-20', gravida: 1, ancStatus: 'Partial', distanceToFacility: '10 km', transportAvailable: true, ashaWorker: 'Radha Kumari', ashaPhone: '9876543211', relocationStatus: 'Planned', registrationDate: '2024-08-15' },
  { id: 3, beneficiaryId: 'ASR-2024-003', name: 'Sarojini Killo', age: 28, village: 'Dumbriguda', mandal: 'Dumbriguda', edd: '2025-01-05', gravida: 3, ancStatus: 'Complete', distanceToFacility: '35 km', transportAvailable: false, ashaWorker: 'Anitha Bai', ashaPhone: '9876543212', relocationStatus: 'Delivered', registrationDate: '2024-07-20' },
  { id: 4, beneficiaryId: 'ASR-2024-004', name: 'Manga Savara', age: 20, village: 'Chaparai', mandal: 'Pedabayalu', edd: '2025-03-10', gravida: 1, ancStatus: 'Pending', distanceToFacility: '40 km', transportAvailable: false, ashaWorker: 'Kamala Devi', ashaPhone: '9876543213', relocationStatus: 'Registered', registrationDate: '2024-09-01' },
  { id: 5, beneficiaryId: 'ASR-2024-005', name: 'Bhudevi Kondadora', age: 26, village: 'Hukumpeta', mandal: 'Hukumpeta', edd: '2025-02-28', gravida: 2, ancStatus: 'Complete', distanceToFacility: '15 km', transportAvailable: true, ashaWorker: 'Laxmi Bai', ashaPhone: '9876543214', relocationStatus: 'Relocated', registrationDate: '2024-08-25' },
  { id: 6, beneficiaryId: 'ASR-2024-006', name: 'Padma Jhodia', age: 19, village: 'Lothugedda', mandal: 'Munchingiput', edd: '2025-04-15', gravida: 1, ancStatus: 'Partial', distanceToFacility: '30 km', transportAvailable: false, ashaWorker: 'Sita Devi', ashaPhone: '9876543215', relocationStatus: 'Pending', registrationDate: '2024-09-10' },
  { id: 7, beneficiaryId: 'ASR-2024-007', name: 'Ramulamma Gadaba', age: 30, village: 'Sapparla', mandal: 'Paderu', edd: '2025-01-20', gravida: 4, ancStatus: 'Complete', distanceToFacility: '20 km', transportAvailable: true, ashaWorker: 'Radha Kumari', ashaPhone: '9876543216', relocationStatus: 'Completed', registrationDate: '2024-07-15' },
  { id: 8, beneficiaryId: 'ASR-2024-008', name: 'Tulasi Bagatha', age: 23, village: 'Devarapalle', mandal: 'Ananthagiri', edd: '2025-03-05', gravida: 1, ancStatus: 'Partial', distanceToFacility: '45 km', transportAvailable: false, ashaWorker: 'Anitha Bai', ashaPhone: '9876543217', relocationStatus: 'Planned', registrationDate: '2024-09-05' },
  { id: 9, beneficiaryId: 'ASR-2024-009', name: 'Santhamma Konda', age: 25, village: 'Koyyuru', mandal: 'Koyyuru', edd: '2025-02-10', gravida: 2, ancStatus: 'Complete', distanceToFacility: '12 km', transportAvailable: true, ashaWorker: 'Kamala Devi', ashaPhone: '9876543218', relocationStatus: 'Relocated', registrationDate: '2024-08-20' },
  { id: 10, beneficiaryId: 'ASR-2024-010', name: 'Durgamma Porja', age: 32, village: 'Ananthagiri', mandal: 'Ananthagiri', edd: '2025-01-25', gravida: 5, ancStatus: 'Complete', distanceToFacility: '18 km', transportAvailable: true, ashaWorker: 'Laxmi Bai', ashaPhone: '9876543219', relocationStatus: 'Delivered', registrationDate: '2024-07-25' },
  { id: 11, beneficiaryId: 'ASR-2024-011', name: 'Appala Narasamma', age: 21, village: 'Peddabayalu', mandal: 'Pedabayalu', edd: '2025-04-20', gravida: 1, ancStatus: 'Pending', distanceToFacility: '38 km', transportAvailable: false, ashaWorker: 'Sita Devi', ashaPhone: '9876543220', relocationStatus: 'Registered', registrationDate: '2024-09-15' },
  { id: 12, beneficiaryId: 'ASR-2024-012', name: 'Veeramma Nooka', age: 27, village: 'Munchingiput', mandal: 'Munchingiput', edd: '2025-02-05', gravida: 3, ancStatus: 'Partial', distanceToFacility: '28 km', transportAvailable: false, ashaWorker: 'Radha Kumari', ashaPhone: '9876543221', relocationStatus: 'Planned', registrationDate: '2024-08-30' },
  { id: 13, beneficiaryId: 'ASR-2024-013', name: 'Polamma Valmiki', age: 24, village: 'Chintapalle', mandal: 'Chintapalle', edd: '2025-03-15', gravida: 2, ancStatus: 'Complete', distanceToFacility: '22 km', transportAvailable: true, ashaWorker: 'Anitha Bai', ashaPhone: '9876543222', relocationStatus: 'Relocated', registrationDate: '2024-09-02' },
  { id: 14, beneficiaryId: 'ASR-2024-014', name: 'Subbamma Malis', age: 35, village: 'Paderu', mandal: 'Paderu', edd: '2025-01-10', gravida: 4, ancStatus: 'Complete', distanceToFacility: '5 km', transportAvailable: true, ashaWorker: 'Kamala Devi', ashaPhone: '9876543223', relocationStatus: 'Completed', registrationDate: '2024-07-10' },
  { id: 15, beneficiaryId: 'ASR-2024-015', name: 'Eramma Koya', age: 22, village: 'Minumuluru', mandal: 'G.K. Veedhi', edd: '2025-05-01', gravida: 1, ancStatus: 'Pending', distanceToFacility: '42 km', transportAvailable: false, ashaWorker: 'Laxmi Bai', ashaPhone: '9876543224', relocationStatus: 'Registered', registrationDate: '2024-09-20' },
  { id: 16, beneficiaryId: 'ASR-2024-016', name: 'Nookamma Kuvi', age: 29, village: 'Lambasingi', mandal: 'Chintapalle', edd: '2025-02-15', gravida: 3, ancStatus: 'Complete', distanceToFacility: '25 km', transportAvailable: false, ashaWorker: 'Sita Devi', ashaPhone: '9876543225', relocationStatus: 'Relocated', registrationDate: '2024-08-12' },
  { id: 17, beneficiaryId: 'ASR-2024-017', name: 'Kamala Bhatra', age: 20, village: 'Araku', mandal: 'Araku Valley', edd: '2025-03-25', gravida: 1, ancStatus: 'Partial', distanceToFacility: '8 km', transportAvailable: true, ashaWorker: 'Radha Kumari', ashaPhone: '9876543226', relocationStatus: 'Pending', registrationDate: '2024-09-08' },
  { id: 18, beneficiaryId: 'ASR-2024-018', name: 'Yellamma Gadaba', age: 26, village: 'Dumbriguda', mandal: 'Dumbriguda', edd: '2025-01-30', gravida: 2, ancStatus: 'Complete', distanceToFacility: '33 km', transportAvailable: false, ashaWorker: 'Anitha Bai', ashaPhone: '9876543227', relocationStatus: 'Delivered', registrationDate: '2024-07-28' },
  { id: 19, beneficiaryId: 'ASR-2024-019', name: 'Pushpamma Konda', age: 23, village: 'Chaparai', mandal: 'Pedabayalu', edd: '2025-04-10', gravida: 1, ancStatus: 'Pending', distanceToFacility: '37 km', transportAvailable: false, ashaWorker: 'Kamala Devi', ashaPhone: '9876543228', relocationStatus: 'Registered', registrationDate: '2024-09-18' },
  { id: 20, beneficiaryId: 'ASR-2024-020', name: 'Laxmi Porja', age: 31, village: 'Hukumpeta', mandal: 'Hukumpeta', edd: '2025-02-25', gravida: 4, ancStatus: 'Complete', distanceToFacility: '16 km', transportAvailable: true, ashaWorker: 'Laxmi Bai', ashaPhone: '9876543229', relocationStatus: 'Relocated', registrationDate: '2024-08-18' },
  { id: 21, beneficiaryId: 'ASR-2024-021', name: 'Anjamma Savara', age: 18, village: 'Lothugedda', mandal: 'Munchingiput', edd: '2025-05-15', gravida: 1, ancStatus: 'Pending', distanceToFacility: '32 km', transportAvailable: false, ashaWorker: 'Sita Devi', ashaPhone: '9876543230', relocationStatus: 'Registered', registrationDate: '2024-09-25' },
  { id: 22, beneficiaryId: 'ASR-2024-022', name: 'Muthyalamma Jhodia', age: 25, village: 'Sapparla', mandal: 'Paderu', edd: '2025-03-20', gravida: 2, ancStatus: 'Partial', distanceToFacility: '19 km', transportAvailable: true, ashaWorker: 'Radha Kumari', ashaPhone: '9876543231', relocationStatus: 'Planned', registrationDate: '2024-09-12' },
  { id: 23, beneficiaryId: 'ASR-2024-023', name: 'Chinnamma Killo', age: 28, village: 'Devarapalle', mandal: 'Ananthagiri', edd: '2025-02-01', gravida: 3, ancStatus: 'Complete', distanceToFacility: '41 km', transportAvailable: false, ashaWorker: 'Anitha Bai', ashaPhone: '9876543232', relocationStatus: 'Relocated', registrationDate: '2024-08-22' },
  { id: 24, beneficiaryId: 'ASR-2024-024', name: 'Govindamma Bagatha', age: 33, village: 'Koyyuru', mandal: 'Koyyuru', edd: '2025-01-08', gravida: 5, ancStatus: 'Complete', distanceToFacility: '14 km', transportAvailable: true, ashaWorker: 'Kamala Devi', ashaPhone: '9876543233', relocationStatus: 'Completed', registrationDate: '2024-07-05' },
  { id: 25, beneficiaryId: 'ASR-2024-025', name: 'Ramanamma Kondadora', age: 21, village: 'Chintapalle', mandal: 'Chintapalle', edd: '2025-04-05', gravida: 1, ancStatus: 'Partial', distanceToFacility: '24 km', transportAvailable: false, ashaWorker: 'Laxmi Bai', ashaPhone: '9876543234', relocationStatus: 'Pending', registrationDate: '2024-09-22' }
];

export const sampleRelocations = [
  { id: 1, beneficiaryId: 'ASR-2024-001', village: 'Lambasingi', edd: '2025-01-15', relocationDate: '2024-12-20', bwhAssigned: 'Paderu BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Scheduled' },
  { id: 2, beneficiaryId: 'ASR-2024-002', village: 'Araku', edd: '2025-02-20', relocationDate: '2025-01-25', bwhAssigned: 'Araku Valley BWH', transportStatus: 'Arranged', relocationStatus: 'Planned', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 3, beneficiaryId: 'ASR-2024-003', village: 'Dumbriguda', edd: '2025-01-05', relocationDate: '2024-12-10', bwhAssigned: 'Dumbriguda BWH', transportStatus: 'Completed', relocationStatus: 'Delivered', deliveryStatus: 'Institutional', followUpStatus: 'Completed' },
  { id: 4, beneficiaryId: 'ASR-2024-004', village: 'Chaparai', edd: '2025-03-10', relocationDate: '', bwhAssigned: '', transportStatus: 'Pending', relocationStatus: 'Registered', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 5, beneficiaryId: 'ASR-2024-005', village: 'Hukumpeta', edd: '2025-02-28', relocationDate: '2025-01-30', bwhAssigned: 'Hukumpeta BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Scheduled' },
  { id: 6, beneficiaryId: 'ASR-2024-006', village: 'Lothugedda', edd: '2025-04-15', relocationDate: '', bwhAssigned: '', transportStatus: 'Pending', relocationStatus: 'Pending', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 7, beneficiaryId: 'ASR-2024-007', village: 'Sapparla', edd: '2025-01-20', relocationDate: '2024-12-15', bwhAssigned: 'Paderu BWH', transportStatus: 'Completed', relocationStatus: 'Completed', deliveryStatus: 'Institutional', followUpStatus: 'Completed' },
  { id: 8, beneficiaryId: 'ASR-2024-008', village: 'Devarapalle', edd: '2025-03-05', relocationDate: '2025-02-10', bwhAssigned: 'Ananthagiri BWH', transportStatus: 'Arranged', relocationStatus: 'Planned', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 9, beneficiaryId: 'ASR-2024-009', village: 'Koyyuru', edd: '2025-02-10', relocationDate: '2025-01-15', bwhAssigned: 'Koyyuru BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Scheduled' },
  { id: 10, beneficiaryId: 'ASR-2024-010', village: 'Ananthagiri', edd: '2025-01-25', relocationDate: '2024-12-28', bwhAssigned: 'Ananthagiri BWH', transportStatus: 'Completed', relocationStatus: 'Delivered', deliveryStatus: 'Institutional', followUpStatus: 'Completed' },
  { id: 11, beneficiaryId: 'ASR-2024-013', village: 'Chintapalle', edd: '2025-03-15', relocationDate: '2025-02-18', bwhAssigned: 'Paderu BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 12, beneficiaryId: 'ASR-2024-014', village: 'Paderu', edd: '2025-01-10', relocationDate: '2024-12-05', bwhAssigned: 'Paderu BWH', transportStatus: 'Completed', relocationStatus: 'Completed', deliveryStatus: 'Institutional', followUpStatus: 'Completed' },
  { id: 13, beneficiaryId: 'ASR-2024-016', village: 'Lambasingi', edd: '2025-02-15', relocationDate: '2025-01-20', bwhAssigned: 'Paderu BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Overdue' },
  { id: 14, beneficiaryId: 'ASR-2024-018', village: 'Dumbriguda', edd: '2025-01-30', relocationDate: '2025-01-02', bwhAssigned: 'Dumbriguda BWH', transportStatus: 'Completed', relocationStatus: 'Delivered', deliveryStatus: 'Institutional', followUpStatus: 'Scheduled' },
  { id: 15, beneficiaryId: 'ASR-2024-020', village: 'Hukumpeta', edd: '2025-02-25', relocationDate: '2025-01-28', bwhAssigned: 'Hukumpeta BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 16, beneficiaryId: 'ASR-2024-022', village: 'Sapparla', edd: '2025-03-20', relocationDate: '2025-02-25', bwhAssigned: 'Paderu BWH', transportStatus: 'Arranged', relocationStatus: 'Planned', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 17, beneficiaryId: 'ASR-2024-023', village: 'Devarapalle', edd: '2025-02-01', relocationDate: '2025-01-05', bwhAssigned: 'Ananthagiri BWH', transportStatus: 'Completed', relocationStatus: 'Relocated', deliveryStatus: 'Awaiting', followUpStatus: 'Overdue' },
  { id: 18, beneficiaryId: 'ASR-2024-024', village: 'Koyyuru', edd: '2025-01-08', relocationDate: '2024-12-01', bwhAssigned: 'Koyyuru BWH', transportStatus: 'Completed', relocationStatus: 'Completed', deliveryStatus: 'Institutional', followUpStatus: 'Completed' },
  { id: 19, beneficiaryId: 'ASR-2024-012', village: 'Munchingiput', edd: '2025-02-05', relocationDate: '2025-01-10', bwhAssigned: 'Paderu BWH', transportStatus: 'Arranged', relocationStatus: 'Planned', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' },
  { id: 20, beneficiaryId: 'ASR-2024-025', village: 'Chintapalle', edd: '2025-04-05', relocationDate: '', bwhAssigned: '', transportStatus: 'Pending', relocationStatus: 'Pending', deliveryStatus: 'Awaiting', followUpStatus: 'Pending' }
];

export const sampleBWHs = [
  { id: 1, name: 'Paderu BWH', location: 'Paderu Mandal Headquarters', totalBeds: 20, occupiedBeds: 14, food: 'Available', water: 'RO Purified', sanitation: 'Good', accommodation: 'Good', healthcareSupport: '24/7 ANM + Doctor', emergencyTransport: '108 Ambulance' },
  { id: 2, name: 'Araku Valley BWH', location: 'Araku Valley Town', totalBeds: 15, occupiedBeds: 8, food: 'Available', water: 'RO Purified', sanitation: 'Good', accommodation: 'Good', healthcareSupport: '24/7 ANM', emergencyTransport: '108 Ambulance' },
  { id: 3, name: 'Dumbriguda BWH', location: 'Dumbriguda Village Center', totalBeds: 10, occupiedBeds: 7, food: 'Available', water: 'Available', sanitation: 'Adequate', accommodation: 'Adequate', healthcareSupport: 'Visiting Doctor', emergencyTransport: 'Vehicle Available' },
  { id: 4, name: 'Hukumpeta BWH', location: 'Hukumpeta Mandal', totalBeds: 12, occupiedBeds: 9, food: 'Limited', water: 'Available', sanitation: 'Adequate', accommodation: 'Adequate', healthcareSupport: 'ANM + Doctor', emergencyTransport: '108 Ambulance' },
  { id: 5, name: 'Ananthagiri BWH', location: 'Ananthagiri Town', totalBeds: 8, occupiedBeds: 6, food: 'Available', water: 'RO Purified', sanitation: 'Good', accommodation: 'Good', healthcareSupport: '24/7 ANM', emergencyTransport: 'Vehicle Available' },
  { id: 6, name: 'Koyyuru BWH', location: 'Koyyuru Mandal Center', totalBeds: 10, occupiedBeds: 4, food: 'Available', water: 'Available', sanitation: 'Needs Improvement', accommodation: 'Adequate', healthcareSupport: 'Visiting Doctor', emergencyTransport: 'Vehicle Available' }
];

export const sampleSurveys = [
  { id: 1, respondentId: 'SRV-001', age: 24, education: 'Primary School', village: 'Lambasingi', mandal: 'Chintapalle', gravida: 2, ancVisits: 4, edd: '2025-01-15', distanceToHospital: '20-30 km', travelTime: '2-3 hours', roadCondition: 'Poor/Kutcha', transportAvailable: 'Walking Only', transportExpense: 500, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '2-4 weeks', reasonForDecision: 'ASHA worker recommended and family supported', satisfactionFood: 4, satisfactionAccommodation: 4, satisfactionSanitation: 3, satisfactionSafety: 5, satisfactionMedical: 4, consentGiven: true, surveyDate: '2024-10-05' },
  { id: 2, respondentId: 'SRV-002', age: 22, education: 'Middle School', village: 'Araku', mandal: 'Araku Valley', gravida: 1, ancVisits: 3, edd: '2025-02-20', distanceToHospital: '5-10 km', travelTime: '30-60 min', roadCondition: 'Good/Paved', transportAvailable: 'Public Bus', transportExpense: 100, awareOfBWH: true, relocationRecommended: true, relocated: 'Planning To', stayDuration: 'N/A', reasonForDecision: 'Planning to relocate closer to delivery date', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-10-08' },
  { id: 3, respondentId: 'SRV-003', age: 28, education: 'No Formal Education', village: 'Dumbriguda', mandal: 'Dumbriguda', gravida: 3, ancVisits: 5, edd: '2025-01-05', distanceToHospital: '20-30 km', travelTime: '2-3 hours', roadCondition: 'Poor/Kutcha', transportAvailable: '108 Ambulance', transportExpense: 0, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '2-4 weeks', reasonForDecision: 'Previous home delivery complications, wanted hospital delivery', satisfactionFood: 3, satisfactionAccommodation: 3, satisfactionSanitation: 3, satisfactionSafety: 4, satisfactionMedical: 5, consentGiven: true, surveyDate: '2024-10-10' },
  { id: 4, respondentId: 'SRV-004', age: 20, education: 'High School', village: 'Chaparai', mandal: 'Pedabayalu', gravida: 1, ancVisits: 2, edd: '2025-03-10', distanceToHospital: '>30 km', travelTime: '>3 hours', roadCondition: 'Very Poor/No Road', transportAvailable: 'Walking Only', transportExpense: 800, awareOfBWH: false, relocationRecommended: false, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'Not aware of Birth Waiting Home facilities', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-10-12' },
  { id: 5, respondentId: 'SRV-005', age: 26, education: 'Primary School', village: 'Hukumpeta', mandal: 'Hukumpeta', gravida: 2, ancVisits: 4, edd: '2025-02-28', distanceToHospital: '10-20 km', travelTime: '1-2 hours', roadCondition: 'Fair/Gravel', transportAvailable: 'Auto/Shared', transportExpense: 300, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '1-2 weeks', reasonForDecision: 'Doctor advised institutional delivery', satisfactionFood: 3, satisfactionAccommodation: 4, satisfactionSanitation: 3, satisfactionSafety: 4, satisfactionMedical: 4, consentGiven: true, surveyDate: '2024-10-15' },
  { id: 6, respondentId: 'SRV-006', age: 19, education: 'No Formal Education', village: 'Lothugedda', mandal: 'Munchingiput', gravida: 1, ancVisits: 1, edd: '2025-04-15', distanceToHospital: '>30 km', travelTime: '>3 hours', roadCondition: 'Very Poor/No Road', transportAvailable: 'Walking Only', transportExpense: 1000, awareOfBWH: false, relocationRecommended: false, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'Family does not allow, no awareness', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-10-18' },
  { id: 7, respondentId: 'SRV-007', age: 30, education: 'Middle School', village: 'Sapparla', mandal: 'Paderu', gravida: 4, ancVisits: 6, edd: '2025-01-20', distanceToHospital: '10-20 km', travelTime: '1-2 hours', roadCondition: 'Fair/Gravel', transportAvailable: 'Public Bus', transportExpense: 200, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '>4 weeks', reasonForDecision: 'High risk pregnancy, needed close monitoring', satisfactionFood: 4, satisfactionAccommodation: 5, satisfactionSanitation: 4, satisfactionSafety: 5, satisfactionMedical: 5, consentGiven: true, surveyDate: '2024-10-20' },
  { id: 8, respondentId: 'SRV-008', age: 23, education: 'High School', village: 'Devarapalle', mandal: 'Ananthagiri', gravida: 1, ancVisits: 3, edd: '2025-03-05', distanceToHospital: '20-30 km', travelTime: '2-3 hours', roadCondition: 'Poor/Kutcha', transportAvailable: 'Auto/Shared', transportExpense: 450, awareOfBWH: true, relocationRecommended: true, relocated: 'Planning To', stayDuration: 'N/A', reasonForDecision: 'Will relocate 2 weeks before EDD', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-10-22' },
  { id: 9, respondentId: 'SRV-009', age: 25, education: 'Primary School', village: 'Koyyuru', mandal: 'Koyyuru', gravida: 2, ancVisits: 4, edd: '2025-02-10', distanceToHospital: '5-10 km', travelTime: '30-60 min', roadCondition: 'Good/Paved', transportAvailable: 'Own Vehicle', transportExpense: 150, awareOfBWH: true, relocationRecommended: false, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'Hospital is nearby, no need for relocation', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-10-25' },
  { id: 10, respondentId: 'SRV-010', age: 32, education: 'No Formal Education', village: 'Ananthagiri', mandal: 'Ananthagiri', gravida: 5, ancVisits: 5, edd: '2025-01-25', distanceToHospital: '10-20 km', travelTime: '1-2 hours', roadCondition: 'Fair/Gravel', transportAvailable: '108 Ambulance', transportExpense: 0, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '2-4 weeks', reasonForDecision: 'High risk due to multiple pregnancies', satisfactionFood: 4, satisfactionAccommodation: 4, satisfactionSanitation: 4, satisfactionSafety: 5, satisfactionMedical: 5, consentGiven: true, surveyDate: '2024-10-28' },
  { id: 11, respondentId: 'SRV-011', age: 21, education: 'Middle School', village: 'Peddabayalu', mandal: 'Pedabayalu', gravida: 1, ancVisits: 2, edd: '2025-04-20', distanceToHospital: '>30 km', travelTime: '>3 hours', roadCondition: 'Very Poor/No Road', transportAvailable: 'Walking Only', transportExpense: 700, awareOfBWH: true, relocationRecommended: true, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'Family refused, husband works far away', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-11-01' },
  { id: 12, respondentId: 'SRV-012', age: 27, education: 'Primary School', village: 'Munchingiput', mandal: 'Munchingiput', gravida: 3, ancVisits: 3, edd: '2025-02-05', distanceToHospital: '20-30 km', travelTime: '2-3 hours', roadCondition: 'Poor/Kutcha', transportAvailable: 'Auto/Shared', transportExpense: 400, awareOfBWH: true, relocationRecommended: true, relocated: 'Planning To', stayDuration: 'N/A', reasonForDecision: 'Waiting for ASHA worker to arrange transport', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-11-05' },
  { id: 13, respondentId: 'SRV-013', age: 24, education: 'Graduate', village: 'Chintapalle', mandal: 'Chintapalle', gravida: 2, ancVisits: 5, edd: '2025-03-15', distanceToHospital: '10-20 km', travelTime: '1-2 hours', roadCondition: 'Fair/Gravel', transportAvailable: 'Public Bus', transportExpense: 250, awareOfBWH: true, relocationRecommended: true, relocated: 'Yes', stayDuration: '1-2 weeks', reasonForDecision: 'Wanted safe institutional delivery', satisfactionFood: 5, satisfactionAccommodation: 4, satisfactionSanitation: 4, satisfactionSafety: 5, satisfactionMedical: 5, consentGiven: true, surveyDate: '2024-11-08' },
  { id: 14, respondentId: 'SRV-014', age: 35, education: 'High School', village: 'Paderu', mandal: 'Paderu', gravida: 4, ancVisits: 6, edd: '2025-01-10', distanceToHospital: '<5 km', travelTime: '<30 min', roadCondition: 'Good/Paved', transportAvailable: 'Own Vehicle', transportExpense: 50, awareOfBWH: true, relocationRecommended: false, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'Lives very close to hospital', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-11-10' },
  { id: 15, respondentId: 'SRV-015', age: 22, education: 'No Formal Education', village: 'Minumuluru', mandal: 'G.K. Veedhi', gravida: 1, ancVisits: 1, edd: '2025-05-01', distanceToHospital: '>30 km', travelTime: '>3 hours', roadCondition: 'Very Poor/No Road', transportAvailable: 'Walking Only', transportExpense: 900, awareOfBWH: false, relocationRecommended: false, relocated: 'No', stayDuration: 'N/A', reasonForDecision: 'No information about services, very remote area', satisfactionFood: 0, satisfactionAccommodation: 0, satisfactionSanitation: 0, satisfactionSafety: 0, satisfactionMedical: 0, consentGiven: true, surveyDate: '2024-11-12' }
];

export const sampleBloodBanks = [
  {
    id: 1,
    name: 'Paderu Area Hospital Blood Bank',
    location: 'Paderu Mandal Headquarters',
    contactPhone: '08935-250108',
    emergency24x7: true,
    components: 'Whole Blood, PRBC, FFP',
    lastUpdated: '2024-11-20',
    stock: { 'A+': 14, 'A-': 3, 'B+': 18, 'B-': 2, 'AB+': 6, 'AB-': 1, 'O+': 22, 'O-': 4 }
  },
  {
    id: 2,
    name: 'Araku Valley CHC Blood Storage Unit',
    location: 'Araku Valley Town',
    contactPhone: '08936-249210',
    emergency24x7: true,
    components: 'Whole Blood, PRBC',
    lastUpdated: '2024-11-21',
    stock: { 'A+': 8, 'A-': 1, 'B+': 11, 'B-': 2, 'AB+': 4, 'AB-': 0, 'O+': 15, 'O-': 2 }
  },
  {
    id: 3,
    name: 'Chintapalle CHC Blood Storage Center',
    location: 'Chintapalle Mandal Center',
    contactPhone: '08937-238104',
    emergency24x7: false,
    components: 'Whole Blood, PRBC',
    lastUpdated: '2024-11-19',
    stock: { 'A+': 6, 'A-': 2, 'B+': 9, 'B-': 1, 'AB+': 3, 'AB-': 1, 'O+': 12, 'O-': 3 }
  },
  {
    id: 4,
    name: 'Rampachodavaram District Blood Bank',
    location: 'Rampachodavaram Area Hospital',
    contactPhone: '08864-242500',
    emergency24x7: true,
    components: 'Whole Blood, PRBC, Platelets, FFP',
    lastUpdated: '2024-11-22',
    stock: { 'A+': 16, 'A-': 4, 'B+': 20, 'B-': 3, 'AB+': 7, 'AB-': 2, 'O+': 25, 'O-': 5 }
  },
  {
    id: 5,
    name: 'Hukumpeta PHC Blood Storage Unit',
    location: 'Hukumpeta Mandal',
    contactPhone: '08935-261112',
    emergency24x7: false,
    components: 'Whole Blood',
    lastUpdated: '2024-11-18',
    stock: { 'A+': 4, 'A-': 0, 'B+': 7, 'B-': 1, 'AB+': 2, 'AB-': 0, 'O+': 8, 'O-': 1 }
  }
];

export const sampleBloodRequests = [
  {
    id: 1,
    beneficiaryId: 'ASR-2024-001',
    bloodGroup: 'O+',
    units: 2,
    urgency: 'Emergency',
    bloodBankName: 'Paderu Area Hospital Blood Bank',
    status: 'Fulfilled',
    requestDate: '2024-11-15'
  },
  {
    id: 2,
    beneficiaryId: 'ASR-2024-016',
    bloodGroup: 'B-',
    units: 1,
    urgency: 'Planned',
    bloodBankName: 'Araku Valley CHC Blood Storage Unit',
    status: 'Pending',
    requestDate: '2024-11-22'
  }
];

export const initializeSampleData = () => {
  if (!getFromStorage(STORAGE_KEYS.BENEFICIARIES)) {
    saveToStorage(STORAGE_KEYS.BENEFICIARIES, sampleBeneficiaries);
  }
  if (!getFromStorage(STORAGE_KEYS.RELOCATIONS)) {
    saveToStorage(STORAGE_KEYS.RELOCATIONS, sampleRelocations);
  }
  if (!getFromStorage(STORAGE_KEYS.BWH)) {
    saveToStorage(STORAGE_KEYS.BWH, sampleBWHs);
  }
  if (!getFromStorage(STORAGE_KEYS.SURVEYS)) {
    saveToStorage(STORAGE_KEYS.SURVEYS, sampleSurveys);
  }
  if (!getFromStorage(STORAGE_KEYS.BLOOD_BANK)) {
    saveToStorage(STORAGE_KEYS.BLOOD_BANK, sampleBloodBanks);
  }
  if (!getFromStorage(STORAGE_KEYS.BLOOD_REQUESTS)) {
    saveToStorage(STORAGE_KEYS.BLOOD_REQUESTS, sampleBloodRequests);
  }
};

export const resetSampleData = () => {
  saveToStorage(STORAGE_KEYS.BENEFICIARIES, sampleBeneficiaries);
  saveToStorage(STORAGE_KEYS.RELOCATIONS, sampleRelocations);
  saveToStorage(STORAGE_KEYS.BWH, sampleBWHs);
  saveToStorage(STORAGE_KEYS.SURVEYS, sampleSurveys);
  saveToStorage(STORAGE_KEYS.BLOOD_BANK, sampleBloodBanks);
  saveToStorage(STORAGE_KEYS.BLOOD_REQUESTS, sampleBloodRequests);
};
