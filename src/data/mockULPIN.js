// ---------------------------------------------------------------------------
// Mock data layer.
//
// Every function here returns data shaped the way a real ULPIN/property API
// would. When the real backend exists, only this file needs to change —
// no component or 3D code depends on how the data is produced.
// ---------------------------------------------------------------------------

const STATE_CODES = { Rajasthan: "08", Maharashtra: "27", Karnataka: "29" };

function randomDigits(n) {
  let out = "";
  for (let i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
  return out;
}

/** Generates a demo ULPIN in a realistic-looking 14-character format. */
export function generateULPIN(formData) {
  const stateCode = STATE_CODES[formData.state] || "09";
  const code = `${stateCode}${randomDigits(12)}`;

  return {
    ulpin: code,
    state: formData.state,
    district: formData.district,
    village: formData.village,
    address: formData.address,
    khasraNumber: formData.khasraNumber,
    dimensions: formData.dimensions,
    ownerName: formData.ownerName,
    landUseType: "Residential",
    registrationStatus: "Registered — Demo Record",
    coordinates: { lat: 26.9124 + Math.random() * 0.01, lng: 75.7873 + Math.random() * 0.01 },
    plotAreaSqFt: 2400,
    documents: [
      { name: "Sale Deed", demo: true },
      { name: "Land Record (Jamabandi)", demo: true },
      { name: "Property Tax Record", demo: true },
    ],
  };
}

/** Looks up a property by ULPIN or address. Always resolves to a demo record. */
export function findProperty(query) {
  const ulpin =
    query.mode === "ulpin" ? query.value : `08${randomDigits(12)}`;

  return {
    ulpin,
    propertyId: `PROP-${ulpin.slice(-6)}`,
    address: query.mode === "address" ? query.value : "Plot 42, Sector 7, Jaipur, Rajasthan",
    plotAreaSqFt: 2400,
    builtUpAreaSqFt: 5200,
    numberOfFloors: 4, // Ground, First, Second, Third (+ Roof)
    ownerName: "Demo Owner — Ramesh Sharma",
    propertyType: "Residential — Independent House",
    constructionYear: 2019,
    registrationStatus: "Registered",
    landStatus: "Clear Title — Demo Record",
    verificationStatus: "Verified",
    floors: [
      {
        id: "GROUND_FLOOR",
        label: "Ground Floor",
        areaSqFt: 1300,
        usage: "Living + Entrance",
        rooms: [
          { id: "gf-living", name: "Living Room", areaSqFt: 220 },
          { id: "gf-kitchen", name: "Kitchen", areaSqFt: 110 },
          { id: "gf-bath", name: "Bathroom", areaSqFt: 45 },
        ],
      },
      {
        id: "FIRST_FLOOR",
        label: "First Floor",
        areaSqFt: 1300,
        usage: "Residential",
        rooms: [
          { id: "ff-master", name: "Master Bedroom", areaSqFt: 180 },
          { id: "ff-bed2", name: "Bedroom 2", areaSqFt: 140 },
          { id: "ff-bath", name: "Bathroom", areaSqFt: 45 },
        ],
      },
      {
        id: "SECOND_FLOOR",
        label: "Second Floor",
        areaSqFt: 1300,
        usage: "Residential",
        rooms: [
          { id: "sf-bed", name: "Bedroom", areaSqFt: 160 },
          { id: "sf-study", name: "Study Room", areaSqFt: 100 },
          { id: "sf-bath", name: "Bathroom", areaSqFt: 40 },
        ],
      },
      {
        id: "THIRD_FLOOR",
        label: "Third Floor",
        areaSqFt: 1300,
        usage: "Terrace + Storage",
        rooms: [
          { id: "tf-store", name: "Storage Room", areaSqFt: 90 },
          { id: "tf-terrace", name: "Open Terrace", areaSqFt: 400 },
        ],
      },
    ],
    documents: [
      { name: "Sale Deed", demo: true },
      { name: "Registry Document", demo: true },
      { name: "Building Approval", demo: true },
      { name: "Property Tax Record", demo: true },
    ],
  };
}
