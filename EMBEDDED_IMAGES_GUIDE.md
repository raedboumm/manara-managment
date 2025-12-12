# Excel Embedded Images Guide

## NEW FEATURE: Import Images Directly from Excel Cells! 📸

No more base64 strings! Now you can insert images directly into Excel cells and the system will automatically extract them.

## How It Works

The system now uses **ExcelJS** library which can:
- ✅ Read images embedded in Excel cells
- ✅ Extract them as base64 automatically
- ✅ Map them to the correct passenger fields
- ✅ Work with any image format (PNG, JPG, JPEG)

## Quick Start

### Method 1: Use the Generated Template

1. **Open** `passengers_with_embedded_images.xlsx` (already created)
2. **See** the al_manar.png logo embedded in columns I and J
3. **Import** through Process Wizard or Passengers page
4. **Done!** Images will appear automatically

### Method 2: Create Your Own Excel

1. **Open Excel** (Microsoft Excel, LibreOffice, Google Sheets)
2. **Create columns**:
   ```
   A: First Name
   B: Last Name
   C: Passport Number
   D: Nationality
   E: Date of Birth
   F: Gender
   G: Marital Status
   H: Phone Number
   I: Passenger Photo
   J: ID Passport Copy
   ```

3. **Add passenger data** in rows 2, 3, 4, etc.

4. **Insert images**:
   - Click on cell I2 (Passenger Photo for first passenger)
   - Go to: **Insert** → **Pictures** → **This Device**
   - Choose your image file
   - Resize image to fit in cell
   - Repeat for column J (ID Passport Copy)
   - Repeat for other passengers

5. **Save** as `.xlsx` file

6. **Import** through the system!

## Important Column Names

The system looks for these exact column names (case-insensitive):

| Required Name | Alternative Names | Purpose |
|---------------|-------------------|---------|
| First Name | firstName | ✅ Required |
| Last Name | lastName | ✅ Required |
| Passenger Photo | Photo | Image column 1 |
| ID Passport Copy | ID Copy | Image column 2 |
| Passport Number | passportNumber | Optional |
| Nationality | nationality | Optional |
| Date of Birth | dateOfBirth | Optional |
| Gender | gender | Optional |
| Marital Status | maritalStatus | Optional |
| Phone Number | phoneNumber | Optional |

## Image Requirements

### Supported Formats
- ✅ PNG
- ✅ JPG / JPEG
- ✅ GIF (though not recommended)

### Best Practices
- **Size**: Keep images under 2MB for faster processing
- **Dimensions**: 200x200 to 800x800 pixels recommended
- **Resolution**: 72-150 DPI is sufficient
- **Format**: PNG for logos, JPG for photos

### How Images Are Stored
- Images are extracted from Excel cells
- Converted to base64 automatically
- Stored in localStorage with data URI format: `data:image/jpeg;base64,...`

## Testing

### Console Output to Expect

When you import an Excel with embedded images, you'll see:

```javascript
📸 Found embedded images in Excel: 6
📸 Found image at row 2, col 9, size: 1598
📸 Found image at row 2, col 10, size: 1598
📸 Found image at row 3, col 9, size: 1598
...
Total images found: 6
```

For each passenger:
```javascript
Row 2: Ahmed Al-Mansour {
  hasEmbeddedPhoto: true,
  hasEmbeddedId: true,
  hasTextPhoto: false,
  photoLength: 1598
}
```

### What to Check

1. **In Excel**: Images should be visible in cells I and J
2. **During Import**: Console shows "Found embedded images"
3. **After Import**: Success notification appears
4. **In Passengers List**: Avatar shows imported image
5. **In Edit Page**: "Upload Documents" section shows both images

## Advanced: Replace Images in Template

### Option 1: In Excel
1. Open `passengers_with_embedded_images.xlsx`
2. Right-click on an image
3. Select **"Change Picture"**
4. Choose your new image
5. Save and import!

### Option 2: Re-generate Template
1. Edit `create-excel-with-images.js`
2. Change the `imagePath` variable:
   ```javascript
   const imagePath = 'C:\\path\\to\\your\\image.jpg';
   ```
3. Run: `node create-excel-with-images.js`
4. New template will be created!

## Troubleshooting

### "No images found" in console

**Cause**: Images not properly embedded in cells

**Solution**:
- Make sure you used Insert → Pictures (not copy-paste)
- Images must be IN the cell, not floating over it
- Try: Right-click image → Format Picture → Properties → "Move and size with cells"

### "Image appears but too large/small"

**Cause**: Image size doesn't fit cell

**Solution**:
- Select the image
- Drag corners to resize
- Or: Right-click → Size and Position → Set exact dimensions

### "Some images missing"

**Cause**: Images might be in wrong columns

**Solution**:
- Check console for "Found image at row X, col Y"
- Column 9 = Passenger Photo (column I)
- Column 10 = ID Passport Copy (column J)
- Move images to correct columns

### "Import successful but no photos in Edit page"

**Cause**: Field mapping issue

**Check**:
1. Open browser console
2. Run:
   ```javascript
   const p = JSON.parse(localStorage.getItem('passengers'))[0];
   console.log({
     hasPassengerPhoto: !!p.passengerPhoto,
     hasIdPassportCopy: !!p.idPassportCopy,
     photoLength: p.passengerPhoto?.length
   });
   ```
3. Should show `hasPassengerPhoto: true` with length > 1000

## Comparison: Base64 vs Embedded

### Base64 Method (Old)
❌ Complex: Need to convert images first
❌ Manual: Copy-paste huge strings
❌ Error-prone: Easy to miss characters
✅ Works anywhere: Even in Google Sheets

### Embedded Images (New) ⭐
✅ Simple: Just insert image in Excel
✅ Visual: See the actual image
✅ Fast: No manual conversion
✅ Reliable: Automatic extraction
❌ Excel-only: Requires .xlsx format

## Server Deployment

Perfect for server environments because:
- ✅ No local file paths needed
- ✅ Everything is in the Excel file
- ✅ Upload Excel, get all data + images
- ✅ No need for separate image uploads

## Files Created

1. **passengers_with_embedded_images.xlsx** - Ready-to-use template
2. **create-excel-with-images.js** - Script to regenerate template
3. **EMBEDDED_IMAGES_GUIDE.md** - This guide

## Example Workflow

1. **HR receives passenger photos** via email
2. **HR creates Excel** with Insert → Pictures
3. **HR uploads Excel** to the system
4. **System extracts images** automatically
5. **Photos appear everywhere** - list, edit page, reports
6. **No separate image uploads needed!**

## Need Help?

Check console logs:
- `📸 Found embedded images` = Working!
- `Total images found: X` = X should match passenger count × 2
- `hasEmbeddedPhoto: true` = Image successfully extracted

Still having issues? Check:
1. Excel file is `.xlsx` format (not `.xls` or `.csv`)
2. Images are inserted using Insert → Pictures
3. Images are in correct columns (I and J)
4. Column headers match exactly: "Passenger Photo", "ID Passport Copy"
