const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Function to convert image file to base64
function imageToBase64(imagePath) {
  try {
    // Read the image file
    const imageBuffer = fs.readFileSync(imagePath);
    
    // Get file extension to determine mime type
    const ext = path.extname(imagePath).toLowerCase();
    let mimeType = 'image/jpeg'; // default
    
    if (ext === '.png') mimeType = 'image/png';
    else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
    else if (ext === '.gif') mimeType = 'image/gif';
    else if (ext === '.webp') mimeType = 'image/webp';
    
    // Convert to base64
    const base64 = imageBuffer.toString('base64');
    
    // Return with data URI prefix
    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    console.error(`Error reading image ${imagePath}:`, error.message);
    return '';
  }
}

// Main function
function generateExcelWithLocalImages() {
  console.log('🖼️  Converting local images to Excel...\n');
  
  // Define your image paths here
  const passengerPhotoPath = 'C:\\Users\\Raed\\Desktop\\work\\react front al manar\\fornt manar\\manar mangment\\public\\image\\al_manar.png';
  const idCopyPath = 'C:\\Users\\Raed\\Desktop\\work\\react front al manar\\fornt manar\\manar mangment\\public\\image\\al_manar.png';
  
  // Check if files exist
  if (!fs.existsSync(passengerPhotoPath)) {
    console.error(`❌ Passenger photo not found: ${passengerPhotoPath}`);
    console.log('\nPlease update the image path in the script.');
    return;
  }
  
  if (!fs.existsSync(idCopyPath)) {
    console.warn(`⚠️  ID copy not found: ${idCopyPath}`);
    console.log('Using passenger photo for both fields...\n');
  }
  
  // Convert images to base64
  console.log('Converting images to base64...');
  const passengerPhotoBase64 = imageToBase64(passengerPhotoPath);
  const idCopyBase64 = fs.existsSync(idCopyPath) ? imageToBase64(idCopyPath) : passengerPhotoBase64;
  
  if (!passengerPhotoBase64) {
    console.error('❌ Failed to convert images. Please check the file paths.');
    return;
  }
  
  console.log(`✅ Passenger photo converted (${passengerPhotoBase64.length} characters)`);
  console.log(`✅ ID copy converted (${idCopyBase64.length} characters)\n`);
  
  // Create sample passenger data
  const passengers = [
    {
      'First Name': 'Ahmed',
      'Last Name': 'Al-Mansour',
      'Passport Number': 'A12345678',
      'Nationality': 'Saudi Arabia',
      'Date of Birth': '1985-03-15',
      'Gender': 'Male',
      'Marital Status': 'Married',
      'Phone Number': '+966501234567',
      'Passenger Photo': passengerPhotoBase64,
      'ID Passport Copy': idCopyBase64
    },
    {
      'First Name': 'Fatima',
      'Last Name': 'Hassan',
      'Passport Number': 'B87654321',
      'Nationality': 'Egypt',
      'Date of Birth': '1990-07-22',
      'Gender': 'Female',
      'Marital Status': 'Single',
      'Phone Number': '+201234567890',
      'Passenger Photo': passengerPhotoBase64,
      'ID Passport Copy': idCopyBase64
    },
    {
      'First Name': 'Mohammad',
      'Last Name': 'Ibrahim',
      'Passport Number': 'C11223344',
      'Nationality': 'Jordan',
      'Date of Birth': '1978-11-08',
      'Gender': 'Male',
      'Marital Status': 'Married',
      'Phone Number': '+962791234567',
      'Passenger Photo': passengerPhotoBase64,
      'ID Passport Copy': idCopyBase64
    }
  ];
  
  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(passengers);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Passengers');
  
  // Set column widths (base64 columns need to be wider)
  worksheet['!cols'] = [
    { wch: 15 },  // First Name
    { wch: 15 },  // Last Name
    { wch: 18 },  // Passport Number
    { wch: 15 },  // Nationality
    { wch: 15 },  // Date of Birth
    { wch: 10 },  // Gender
    { wch: 15 },  // Marital Status
    { wch: 18 },  // Phone Number
    { wch: 100 }, // Passenger Photo (base64 is long!)
    { wch: 100 }  // ID Passport Copy (base64 is long!)
  ];
  
  // Save the file
  const fileName = 'passengers_with_local_images.xlsx';
  XLSX.writeFile(workbook, fileName);
  
  console.log(`✅ Excel file created: ${fileName}\n`);
  console.log('📋 File contains 3 sample passengers with your local images.');
  console.log('📸 All passengers use the same photo from: al_manar.png\n');
  console.log('Next steps:');
  console.log('1. Open the Excel file');
  console.log('2. Import it through the process wizard (Step 2)');
  console.log('3. Complete the process');
  console.log('4. Check Edit Passenger page - photos should appear! 🎉\n');
}

// Run the script
generateExcelWithLocalImages();
