const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Create templates directory
const templatesDir = path.join(__dirname, 'excel-templates');
if (!fs.existsSync(templatesDir)) {
  fs.mkdirSync(templatesDir);
}

// Sample base64 images (1x1 pixel images for demonstration)
// In real use, these would be actual base64 encoded photos
const samplePhotoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const samplePassportBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// Passengers Template WITH BASE64 IMAGES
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
    'Passenger Photo': samplePhotoBase64,
    'ID Passport Copy': samplePassportBase64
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
    'Passenger Photo': '',
    'ID Passport Copy': ''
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
    'Passenger Photo': '',
    'ID Passport Copy': ''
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
  { wch: 100 }, // Passenger Photo (base64)
  { wch: 100 }  // ID Passport Copy (base64)
];

XLSX.writeFile(passengersWorkbook, path.join(templatesDir, 'passengers_with_base64_images.xlsx'));

console.log('✅ Excel template created: passengers_with_base64_images.xlsx');
console.log('');
console.log('📸 How to add images to Excel:');
console.log('  1. Take a photo and convert it to base64 using online converter');
console.log('     (e.g., https://www.base64-image.de/)');
console.log('  2. Copy the full base64 string starting with "data:image/..."');
console.log('  3. Paste into "Passenger Photo" or "ID Passport Copy" column');
console.log('  4. Save and import into the system');
console.log('');
console.log('💡 The template includes:');
console.log('  - Sample base64 image in first row (Ahmed)');
console.log('  - Empty cells for Fatima and Omar (you can add your own)');
console.log('');
console.log('🎯 When imported, photos will appear in:');
console.log('  - Passengers list table');
console.log('  - Edit Passenger page');
console.log('  - View Passenger details');
