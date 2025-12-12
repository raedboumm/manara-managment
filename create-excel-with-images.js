const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

async function createExcelWithEmbeddedImages() {
  console.log('📊 Creating Excel file with embedded images...\n');

  // Create a new workbook
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Passengers');

  // Define columns
  worksheet.columns = [
    { header: 'First Name', key: 'firstName', width: 15 },
    { header: 'Last Name', key: 'lastName', width: 15 },
    { header: 'Passport Number', key: 'passportNumber', width: 18 },
    { header: 'Nationality', key: 'nationality', width: 15 },
    { header: 'Date of Birth', key: 'dateOfBirth', width: 15 },
    { header: 'Gender', key: 'gender', width: 10 },
    { header: 'Marital Status', key: 'maritalStatus', width: 15 },
    { header: 'Phone Number', key: 'phoneNumber', width: 18 },
    { header: 'Passenger Photo', key: 'photo', width: 20 },
    { header: 'ID Passport Copy', key: 'idCopy', width: 20 }
  ];

  // Style the header row
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFAD8C52' }
  };
  worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 25;

  // Sample passenger data
  const passengers = [
    {
      firstName: 'Ahmed',
      lastName: 'Al-Mansour',
      passportNumber: 'A12345678',
      nationality: 'Saudi Arabia',
      dateOfBirth: '1985-03-15',
      gender: 'Male',
      maritalStatus: 'Married',
      phoneNumber: '+966501234567'
    },
    {
      firstName: 'Fatima',
      lastName: 'Hassan',
      passportNumber: 'B87654321',
      nationality: 'Egypt',
      dateOfBirth: '1990-07-22',
      gender: 'Female',
      maritalStatus: 'Single',
      phoneNumber: '+201234567890'
    },
    {
      firstName: 'Mohammad',
      lastName: 'Ibrahim',
      passportNumber: 'C11223344',
      nationality: 'Jordan',
      dateOfBirth: '1978-11-08',
      gender: 'Male',
      maritalStatus: 'Married',
      phoneNumber: '+962791234567'
    },
    {
      firstName: 'Omar',
      lastName: 'Hassan',
      passportNumber: 'P9876543',
      nationality: 'UAE',
      dateOfBirth: '1988-05-12',
      gender: 'Male',
      maritalStatus: 'Married',
      phoneNumber: '+923001234567'
    },
    {
      firstName: 'Sara',
      lastName: 'Abdullah',
      passportNumber: 'S5544332',
      nationality: 'Kuwait',
      dateOfBirth: '1995-09-30',
      gender: 'Female',
      maritalStatus: 'Single',
      phoneNumber: '+96512345678'
    }
  ];

  // Add data rows
  passengers.forEach(passenger => {
    worksheet.addRow(passenger);
  });

  // Path to your image
  const imagePath = 'C:\\Users\\Raed\\Desktop\\work\\react front al manar\\fornt manar\\manar mangment\\public\\image\\al_manar.png';

  if (!fs.existsSync(imagePath)) {
    console.error('❌ Image not found:', imagePath);
    console.log('Please check the path and try again.\n');
    return;
  }

  console.log('✅ Found image:', imagePath);
  console.log('Adding images to Excel cells...\n');

  // Add the image to the workbook
  const imageId = workbook.addImage({
    filename: imagePath,
    extension: 'png',
  });

  // Add images to each passenger row (rows 2, 3, 4)
  passengers.forEach((passenger, index) => {
    const rowNumber = index + 2; // +2 because row 1 is header
    
    // Set row height to accommodate image
    worksheet.getRow(rowNumber).height = 80;

    // Add image to Passenger Photo column (column I = 9, 0-based = col 8)
    worksheet.addImage(imageId, {
      tl: { col: 8, row: rowNumber - 1 },  // Column I (index 8), row starts at rowNumber-1
      br: { col: 8.95, row: rowNumber - 0.05 },  // Stay within column I
      editAs: 'oneCell'
    });

    // Add image to ID Passport Copy column (column J = 10, 0-based = col 9)
    worksheet.addImage(imageId, {
      tl: { col: 9, row: rowNumber - 1 },  // Column J (index 9)
      br: { col: 9.95, row: rowNumber - 0.05 },  // Stay within column J
      editAs: 'oneCell'
    });

    console.log(`✅ Added images to row ${rowNumber}: Col I (Passenger Photo) and Col J (ID Copy) - ${passenger.firstName} ${passenger.lastName}`);
  });

  // Save the file
  const fileName = 'passengers_with_images_NEW.xlsx';
  await workbook.xlsx.writeFile(fileName);

  console.log(`\n✅ Excel file created: ${fileName}`);
  console.log('📸 All images are embedded directly in cells!');
  console.log('\n📋 Next steps:');
  console.log('1. Open the Excel file');
  console.log('2. You should see al_manar.png in columns I and J');
  console.log('3. Import this file through the process wizard or Passengers page');
  console.log('4. The images will be automatically extracted! 🎉\n');
  console.log('💡 Tip: You can replace images by:');
  console.log('   - Right-click on the image in Excel');
  console.log('   - Select "Change Picture"');
  console.log('   - Choose your own image\n');
}

// Run the script
createExcelWithEmbeddedImages().catch(error => {
  console.error('Error:', error);
});
