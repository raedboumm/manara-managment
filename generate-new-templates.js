const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Create templates directory
const templatesDir = path.join(__dirname, 'excel-templates');
if (!fs.existsSync(templatesDir)) {
  fs.mkdirSync(templatesDir);
}

// 1. Passengers Template WITH TEST IMAGES
const passengersData = [
  {
    'First Name': 'Ahmed',
    'Last Name': 'Ali',
    'Passport Number': 'P1234567',
    'Nationality': 'Saudi',
    'Date of Birth': '1990-05-15',
    'Gender': 'Male',
    'Marital Status': 'Married',
    'Phone Number': '+966501234567',
    'Photo URL': 'https://randomuser.me/api/portraits/men/32.jpg',
    'Passport Photo URL': 'https://randomuser.me/api/portraits/men/33.jpg'
  },
  {
    'First Name': 'Fatima',
    'Last Name': 'Mohammed',
    'Passport Number': 'P7654321',
    'Nationality': 'Egyptian',
    'Date of Birth': '1985-08-20',
    'Gender': 'Female',
    'Marital Status': 'Single',
    'Phone Number': '+201234567890',
    'Photo URL': 'https://randomuser.me/api/portraits/women/44.jpg',
    'Passport Photo URL': 'https://randomuser.me/api/portraits/women/45.jpg'
  },
  {
    'First Name': 'Omar',
    'Last Name': 'Hassan',
    'Passport Number': 'P9876543',
    'Nationality': 'Pakistani',
    'Date of Birth': '1978-12-10',
    'Gender': 'Male',
    'Marital Status': 'Married',
    'Phone Number': '+923001234567',
    'Photo URL': 'https://randomuser.me/api/portraits/men/52.jpg',
    'Passport Photo URL': 'https://randomuser.me/api/portraits/men/53.jpg'
  }
];

const passengersWorksheet = XLSX.utils.json_to_sheet(passengersData);
const passengersWorkbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(passengersWorkbook, passengersWorksheet, 'Passengers');

// Set column widths
passengersWorksheet['!cols'] = [
  { wch: 15 }, // First Name
  { wch: 15 }, // Last Name
  { wch: 18 }, // Passport Number
  { wch: 15 }, // Nationality
  { wch: 15 }, // Date of Birth
  { wch: 10 }, // Gender
  { wch: 15 }, // Marital Status
  { wch: 18 }, // Phone Number
  { wch: 50 }, // Photo URL
  { wch: 50 }  // Passport Photo URL
];

XLSX.writeFile(passengersWorkbook, path.join(templatesDir, 'passengers_with_photos.xlsx'));

// 2. Flight Template
const flightData = [
  {
    'Flight Number': 'SV123',
    'Airline': 'Saudia',
    'Departure City': 'Cairo',
    'Arrival City': 'Jeddah',
    'Departure Date': '2025-01-15',
    'Departure Time': '10:30',
    'Arrival Time': '13:45',
    'Terminal': 'Terminal 1'
  }
];

const flightWorksheet = XLSX.utils.json_to_sheet(flightData);
const flightWorkbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(flightWorkbook, flightWorksheet, 'Flight');

// Set column widths
flightWorksheet['!cols'] = [
  { wch: 15 }, // Flight Number
  { wch: 15 }, // Airline
  { wch: 18 }, // Departure City
  { wch: 18 }, // Arrival City
  { wch: 15 }, // Departure Date
  { wch: 15 }, // Departure Time
  { wch: 15 }, // Arrival Time
  { wch: 15 }  // Terminal
];

XLSX.writeFile(flightWorkbook, path.join(templatesDir, 'flight_new.xlsx'));

// 3. Accommodation Template
const accommodationData = [
  {
    'City': 'Makkah',
    'Hotel Name': 'Hilton Makkah',
    'Check-in Date': '2025-01-15',
    'Check-in Time': '14:00',
    'Check-out Date': '2025-01-20',
    'Check-out Time': '12:00'
  },
  {
    'City': 'Madinah',
    'Hotel Name': 'Marriott Madinah',
    'Check-in Date': '2025-01-20',
    'Check-in Time': '15:00',
    'Check-out Date': '2025-01-25',
    'Check-out Time': '11:00'
  }
];

const accommodationWorksheet = XLSX.utils.json_to_sheet(accommodationData);
const accommodationWorkbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(accommodationWorkbook, accommodationWorksheet, 'Accommodation');

// Set column widths
accommodationWorksheet['!cols'] = [
  { wch: 12 }, // City
  { wch: 20 }, // Hotel Name
  { wch: 15 }, // Check-in Date
  { wch: 15 }, // Check-in Time
  { wch: 15 }, // Check-out Date
  { wch: 15 }  // Check-out Time
];

XLSX.writeFile(accommodationWorkbook, path.join(templatesDir, 'accommodation_new.xlsx'));

console.log('✅ New Excel templates created successfully in excel-templates/ folder:');
console.log('  - passengers_with_photos.xlsx (3 passengers WITH real test image URLs)');
console.log('  - flight_new.xlsx (1 sample flight)');
console.log('  - accommodation_new.xlsx (2 hotels: Makkah & Madinah)');
console.log('');
console.log('📸 Photo URLs included (from randomuser.me API):');
console.log('  - Ahmed: Male portrait #32');
console.log('  - Fatima: Female portrait #44');
console.log('  - Omar: Male portrait #52');
console.log('');
console.log('🎯 You can now test the passenger import with photos!');
