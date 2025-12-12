# Excel Import Templates Guide

This folder contains Excel templates for bulk importing data into the process wizard.

## 📋 Available Templates

### 1. passengers_template.xlsx
**Purpose:** Import multiple passengers at once

**Columns:**
- First Name (required)
- Last Name (required)
- Passport Number (required)
- Nationality (required)
- Date of Birth (required) - Format: YYYY-MM-DD
- Gender (required) - Values: Male, Female
- Marital Status - Values: Single, Married
- Phone Number
- Photo URL - Direct URL to passenger photo (optional)
- Passport Photo URL - Direct URL to passport/ID photo (optional)

**Usage:**
1. Open the template file
2. Fill in passenger details (one passenger per row)
3. Save the file
4. In the Process Wizard → Passenger Manifest step → Click "Choose Excel File"
5. Select your filled template
6. All passengers will be imported automatically

**Notes:**
- At least First Name and Last Name are required
- Photos cannot be imported via Excel (must be added manually)
- You can add as many passengers as needed

---

### 2. flight_template.xlsx
**Purpose:** Import flight schedule details

**Columns:**
- Flight Number (required)
- Airline (required) - Must match an airline in Operations
- Departure City (required)
- Arrival City (required)
- Departure Date (required) - Format: YYYY-MM-DD
- Departure Time (required) - Format: HH:MM (24-hour)
- Arrival Time - Format: HH:MM (24-hour)
- Terminal

**Usage:**
1. Open the template file
2. Fill in flight details (only first row is used)
3. Save the file
4. In the Process Wizard → Flight Schedule step → Click "Choose Excel File"
5. Select your filled template
6. Flight details will populate the form

**Notes:**
- Only the first row of data is imported
- **Airline name MUST exactly match** an airline added in Operations page
- **If airline doesn't match, you'll see an error notification** and import will fail
- Dates should be in YYYY-MM-DD format
- Times should be in 24-hour format (e.g., 14:30)

---

### 3. accommodation_template.xlsx
**Purpose:** Import hotel accommodation details for Makkah and Madinah

**Columns:**
- City (required) - Values: Makkah, Madinah
- Hotel Name (required) - Must match a hotel in Operations
- Check-in Date (required) - Format: YYYY-MM-DD
- Check-in Time (required) - Format: HH:MM (24-hour)
- Check-out Date (required) - Format: YYYY-MM-DD
- Check-out Time (required) - Format: HH:MM (24-hour)

**Usage:**
1. Open the template file
2. Fill in details for both Makkah and Madinah (2 rows)
3. Save the file
4. In the Process Wizard → Accommodation step → Click "Choose Excel File"
5. Select your filled template
6. Hotel details will populate both forms
**Notes:**
- You need 2 rows: one for Makkah, one for Madinah
- **Hotel names MUST exactly match** hotels added in Operations page
- **If hotel doesn't match, you'll see an error notification** and import will fail
- The system matches hotels by name AND city
- City values: "Makkah" or "Madinah" (case-insensitive)
- City values: "Makkah" or "Madinah" (case-insensitive)

---

## 🔧 Regenerating Templates

If you need to regenerate the template files:

```bash
node generate-templates.js
```

This will recreate all three templates with sample data in the `excel-templates/` folder.

---
## ⚠️ Important Notes

1. **Airlines and Hotels must exist first:**
   - Before importing flights, add airlines in Operations page
   - Before importing accommodations, add hotels in Operations page
   - **System validates names - import will fail if names don't match exactly**

2. **Notifications:**
   - Success/error messages now appear as notifications (top-right corner)
   - No more alert popups - cleaner UI experience
   - Notifications auto-dismiss after 4 seconds

3. **Photo URLs (Passengers):**
   - You can now include direct URLs to passenger photos
   - Add URLs in "Photo URL" and "Passport Photo URL" columns
   - URLs must be publicly accessible image links
   - Photos will load from these URLs automatically

4. **Date Format:**
   - Always use YYYY-MM-DD format (e.g., 2025-01-15)
   - Excel may auto-format dates - ensure they're in the correct format

5. **Time Format:**
   - Use 24-hour format HH:MM (e.g., 14:30, not 2:30 PM)

6. **Column Names:**
   - Do not change column header names in templates
   - The system matches by exact column names (with space)

7. **File Format:**
   - Only .xlsx and .xls formats are supported
   - Save files in Excel format (not CSV)orted
   - Save files in Excel format (not CSV)

---

## 💡 Tips

- **Test with sample data:** The provided templates include sample data - test importing them first
- **Multiple passengers:** You can add as many passenger rows as needed
- **Validation:** After import, check that all data appears correctly in the forms
- **Manual editing:** After importing, you can still manually edit or add more data
- **Photos:** Passenger photos must be added manually after import

---

## 🐛 Troubleshooting

**"Row X: First Name and Last Name are required"**
- Ensure at least First Name and Last Name columns have values in that row
- Check that column names match exactly

**"Airline [name] not found in Operations"**
- Add the airline in Operations → Airlines before importing
- The airline name in Excel must exactly match one in Operations (case-sensitive)
- Check for extra spaces or typos in the airline name

**"Hotel [name] not found in [City]"**
- Add the hotel in Operations → Hotels before importing
- Hotel name must exactly match AND be in the correct city (Makkah/Madinah)
- Check for extra spaces or typos in the hotel name
- Verify the hotel's city in Operations matches the Excel city

**Photo URLs not loading:**
- Ensure URLs are publicly accessible (not behind login)
- URLs must be direct links to image files
- Supported formats: jpg, jpeg, png, gif
- Test URL in browser first

**Date/Time issues:**
- Verify format: YYYY-MM-DD for dates, HH:MM for times
- Check Excel hasn't auto-formatted dates incorrectly
- Right-click cell → Format Cells → ensure correct format

**Import validation fails:**
- Close and reopen Excel file if experiencing "file locked" errors
- Check all column headers match template exactly
- Ensure file is saved as .xlsx or .xls (not .csv)
