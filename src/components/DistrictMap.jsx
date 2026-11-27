import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { FaMapMarkedAlt, FaHospital, FaHome, FaClinicMedical, FaTint } from 'react-icons/fa';
import { getFromStorage, STORAGE_KEYS } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';

// Fix default marker icon issue in Vite/Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

const DEMO_LOCATIONS = {
  facilities: [
    { id: 'f1', name: 'Paderu Area Hospital (Demo)', pos: [18.08, 82.66], type: 'Health Facility' },
    { id: 'f2', name: 'Araku CHC (Demo)', pos: [18.33, 82.87], type: 'Health Facility' },
    { id: 'f3', name: 'Chintapalle PHC (Demo)', pos: [17.87, 82.35], type: 'Health Facility' }
  ],
  bwhs: [
    { id: 'b1', name: 'Paderu BWH', pos: [18.07, 82.68], type: 'Birth Waiting Home' },
    { id: 'b2', name: 'Araku Valley BWH', pos: [18.31, 82.89], type: 'Birth Waiting Home' },
    { id: 'b3', name: 'Dumbriguda BWH', pos: [18.35, 82.77], type: 'Birth Waiting Home' },
    { id: 'b4', name: 'Hukumpeta BWH', pos: [18.14, 82.72], type: 'Birth Waiting Home' },
    { id: 'b5', name: 'Ananthagiri BWH', pos: [18.23, 83.01], type: 'Birth Waiting Home' },
    { id: 'b6', name: 'Koyyuru BWH', pos: [17.67, 82.23], type: 'Birth Waiting Home' }
  ],
  villages: [
    { id: 'v1', name: 'Lambasingi (Demo)', pos: [17.82, 82.49], type: 'Tribal Village' },
    { id: 'v2', name: 'Minumuluru (Demo)', pos: [18.04, 82.73], type: 'Tribal Village' },
    { id: 'v3', name: 'Peddabayalu (Demo)', pos: [18.18, 82.52], type: 'Tribal Village' },
    { id: 'v4', name: 'Munchingiput (Demo)', pos: [18.37, 82.50], type: 'Tribal Village' }
  ],
  bloodBanks: [
    { id: 'bb1', name: 'Paderu Area Hospital Blood Bank', pos: [18.085, 82.665], type: 'Blood Bank' },
    { id: 'bb2', name: 'Araku Valley CHC Blood Storage Unit', pos: [18.325, 82.875], type: 'Blood Bank' },
    { id: 'bb3', name: 'Chintapalle CHC Blood Storage Center', pos: [17.875, 82.355], type: 'Blood Bank' }
  ]
};

const DistrictMap = () => {
  const { t } = useLanguage();
  const [showFacilities, setShowFacilities] = useState(true);
  const [showBWH, setShowBWH] = useState(true);
  const [showVillages, setShowVillages] = useState(true);
  const [showBloodBanks, setShowBloodBanks] = useState(true);

  const beneficiaries = getFromStorage(STORAGE_KEYS.BENEFICIARIES) || [];
  const bwhs = getFromStorage(STORAGE_KEYS.BWH) || [];
  const bloodBanks = getFromStorage(STORAGE_KEYS.BLOOD_BANK) || [];

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h4 className="fw-bold mb-0 gradient-text d-flex align-items-center gap-2">
            <FaMapMarkedAlt className="text-primary" /> {t('districtMap')}
          </h4>
          <small className="text-muted">
            Note: Map coordinates and locations are approximate/fictional for academic demonstration.
          </small>
        </div>
        <div className="d-flex flex-wrap gap-3">
          <label className="form-check-label small d-flex align-items-center gap-1">
            <input type="checkbox" className="form-check-input" checked={showFacilities} onChange={(e) => setShowFacilities(e.target.checked)} />
            Health Facilities
          </label>
          <label className="form-check-label small d-flex align-items-center gap-1">
            <input type="checkbox" className="form-check-input" checked={showBWH} onChange={(e) => setShowBWH(e.target.checked)} />
            Birth Waiting Homes
          </label>
          <label className="form-check-label small d-flex align-items-center gap-1">
            <input type="checkbox" className="form-check-input" checked={showVillages} onChange={(e) => setShowVillages(e.target.checked)} />
            Selected Villages
          </label>
          <label className="form-check-label small d-flex align-items-center gap-1">
            <input type="checkbox" className="form-check-input" checked={showBloodBanks} onChange={(e) => setShowBloodBanks(e.target.checked)} />
            Blood Banks
          </label>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="glass-card p-2" style={{ height: '500px', overflow: 'hidden' }}>
            <MapContainer center={[18.08, 82.66]} zoom={9} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {showFacilities && DEMO_LOCATIONS.facilities.map((loc) => (
                <Marker key={loc.id} position={loc.pos}>
                  <Popup><strong>{loc.name}</strong><br />{loc.type}</Popup>
                </Marker>
              ))}
              {showBWH && DEMO_LOCATIONS.bwhs.map((loc) => (
                <Marker key={loc.id} position={loc.pos}>
                  <Popup><strong>{loc.name}</strong><br />{loc.type}</Popup>
                </Marker>
              ))}
              {showVillages && DEMO_LOCATIONS.villages.map((loc) => (
                <Marker key={loc.id} position={loc.pos}>
                  <Popup><strong>{loc.name}</strong><br />{loc.type}</Popup>
                </Marker>
              ))}
              {showBloodBanks && DEMO_LOCATIONS.bloodBanks.map((loc) => (
                <Marker key={loc.id} position={loc.pos}>
                  <Popup><strong>{loc.name}</strong><br />{loc.type}</Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="glass-card p-3 h-100">
            <h6 className="fw-bold mb-3">District Directory (Demo)</h6>

            <div className="mb-3">
              <div className="small fw-bold text-primary mb-1 d-flex align-items-center gap-1">
                <FaClinicMedical /> Health Facilities
              </div>
              <ul className="list-unstyled small mb-0">
                {DEMO_LOCATIONS.facilities.map((f) => <li key={f.id}>• {f.name}</li>)}
              </ul>
            </div>

            <div className="mb-3">
              <div className="small fw-bold text-success mb-1 d-flex align-items-center gap-1">
                <FaHospital /> Birth Waiting Homes ({bwhs.length})
              </div>
              <ul className="list-unstyled small mb-0">
                {bwhs.map((b) => (
                  <li key={b.id}>• {b.name} ({b.occupiedBeds}/{b.totalBeds} beds)</li>
                ))}
              </ul>
            </div>

            <div className="mb-3">
              <div className="small fw-bold text-warning mb-1 d-flex align-items-center gap-1">
                <FaHome /> Selected Tribal Villages
              </div>
              <ul className="list-unstyled small mb-0">
                {DEMO_LOCATIONS.villages.map((v) => {
                  const baseName = v.name.replace(' (Demo)', '');
                  const cnt = beneficiaries.filter((b) => b.village === baseName).length;
                  return <li key={v.id}>• {v.name} — {cnt} mothers</li>;
                })}
              </ul>
            </div>

            <div>
              <div className="small fw-bold text-danger mb-1 d-flex align-items-center gap-1">
                <FaTint /> Blood Banks ({bloodBanks.length})
              </div>
              <ul className="list-unstyled small mb-0">
                {bloodBanks.map((bb) => (
                  <li key={bb.id}>• {bb.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DistrictMap;
