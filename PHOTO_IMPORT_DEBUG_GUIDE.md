# Photo Import Debugging Guide

## Issue: Document photos not appearing in Edit Passenger page

### What Was Fixed:

1. **Excel Import Field Mapping** - Updated `PassengerManifestStep.js` to:
   - Prioritize base64 columns ("Passenger Photo", "ID Passport Copy")
   - Map to ALL field name variations (photo, passengerPhoto, passportIdPhoto, idPassportCopy)
   - Added debug console logging

2. **Process Completion** - Updated `CreateProcessPage.js` to:
   - Save passengers to main localStorage 'passengers' array
   - Ensure all field variations are populated
   - Add console logging for verification

### How to Test:

#### Step 1: Check Your Excel File
1. Open your Excel file (e.g., `passengers_with_base64_images.xlsx`)
2. Verify column names are EXACTLY:
   - "Passenger Photo" (not "Photo URL" or "photoUrl")
   - "ID Passport Copy" (not "Passport Photo URL")
3. Check that cells contain base64 data starting with:
   - `data:image/jpeg;base64,/9j/...` OR
   - `data:image/png;base64,iVBORw...`

#### Step 2: Import Through Process Wizard
1. Go to Create Process page
2. Complete Step 1 (Group Details)
3. On Step 2 (Passenger Manifest):
   - Click "Choose Excel File"
   - Select your Excel file
4. **IMPORTANT**: Open browser console (F12) to see debug output:
   ```
   Row 2 - Photo data length: 12345
   Row 2 - Photo starts with: data:image/png;base64,iVBORw...
   Row 2 - ID data length: 12345
   Row 2 - ID starts with: data:image/png;base64,iVBORw...
   ```

#### Step 3: Check What Was Imported
After import, in console you should see:
- Photo data length: Should be > 1000 (base64 strings are long)
- Photo starts with: Should show "data:image/..."
- If length is 0 or "empty", the column name doesn't match

#### Step 4: Complete the Process
1. Click "Next" through remaining steps
2. Complete the process (Step 5)
3. **IMPORTANT**: Check console for:
   ```
   Saved passengers with photos: [{
     name: "John Doe",
     hasPhoto: true,
     hasIdCopy: true
   }]
   ```

#### Step 5: Verify in Edit Page
1. Go to Passengers page
2. Click "Edit" on an imported passenger
3. Scroll to "Upload Documents" section
4. You should see:
   - Passenger Photo preview (left box)
   - ID/Passport Copy preview (right box)

### Troubleshooting:

#### Problem: Photo data length is 0
**Cause**: Column name doesn't match
**Solution**: 
- Excel must have EXACT column name: "Passenger Photo"
- Not: "Photo URL", "photoUrl", "Photo", etc.
- Check for extra spaces: " Passenger Photo " (wrong) vs "Passenger Photo" (correct)

#### Problem: Photo starts with "http://" or "https://"
**Cause**: You're using URLs instead of base64
**Solution**: 
- Convert images to base64 using: https://www.base64-image.de/
- Copy the FULL result including `data:image/jpeg;base64,`
- Paste into Excel cell

#### Problem: Photos import but don't appear in Edit page
**Cause**: Field name mismatch
**Status**: FIXED in this update
**Verification**: Check console log after completing process - should show `hasPhoto: true`

#### Problem: Excel cell is too small to see full base64
**Normal**: Base64 strings are 10,000+ characters
**Solution**: 
- Cell width is set to 100 in template
- You can see start of string by clicking cell
- Don't worry about seeing full string

#### Problem: "Successfully imported X passengers" but no photos
**Check**:
1. Console log shows photo length > 0?
2. Console log shows "data:image" prefix?
3. After completing process, console shows hasPhoto: true?
4. If all yes, go to Passengers page and check photo display

### Field Name Reference:

The system now supports ALL these variations:

**For Passenger Photo:**
- Excel column: "Passenger Photo" (primary), "Photo URL", "photoUrl"
- Stored as: `photo` AND `passengerPhoto` (both)
- Edit page reads: `passengerPhoto` (primary), `photo` (fallback)

**For ID/Passport Copy:**
- Excel column: "ID Passport Copy" (primary), "Passport Photo URL", "passportPhotoUrl"
- Stored as: `passportIdPhoto` AND `idPassportCopy` (both)
- Edit page reads: `idPassportCopy` (primary), `passportIdPhoto` (fallback)

### How to Generate Base64 from Images:

#### Method 1: Online Tool (Easiest)
1. Go to: https://www.base64-image.de/
2. Select your image file
3. Click "Copy image" or "Show code"
4. Copy the FULL result (including `data:image/...` prefix)
5. Paste into Excel cell

#### Method 2: Python Script
```python
import base64

with open('photo.jpg', 'rb') as f:
    encoded = base64.b64encode(f.read()).decode()
    result = f'data:image/jpeg;base64,{encoded}'
    print(result)
```

#### Method 3: Browser Console
```javascript
// Drag image into browser, open console, run:
fetch('image.jpg')
  .then(r => r.blob())
  .then(blob => {
    const reader = new FileReader();
    reader.onload = () => console.log(reader.result);
    reader.readAsDataURL(blob);
  });
```

### Testing Checklist:

- [ ] Excel has correct column names: "Passenger Photo", "ID Passport Copy"
- [ ] Excel cells contain base64 data starting with `data:image/`
- [ ] Import shows success notification
- [ ] Console shows photo length > 1000
- [ ] Console shows correct "data:image" prefix
- [ ] Complete process through all 5 steps
- [ ] Console shows "Saved passengers with photos" with hasPhoto: true
- [ ] Go to Passengers page - see photo in avatar/thumbnail
- [ ] Click Edit on passenger - see photos in Upload Documents section

### Still Not Working?

1. **Clear localStorage and try again:**
   ```javascript
   // In browser console:
   localStorage.clear();
   location.reload();
   ```

2. **Export sample passenger from console:**
   ```javascript
   // In browser console:
   const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
   console.log('First passenger:', {
     name: passengers[0]?.firstName,
     photo: passengers[0]?.passengerPhoto?.substring(0, 50),
     idCopy: passengers[0]?.idPassportCopy?.substring(0, 50)
   });
   ```

3. **Check if photo is in localStorage:**
   ```javascript
   // In browser console after import:
   const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
   passengers.forEach((p, i) => {
     console.log(`Passenger ${i + 1}:`, {
       name: `${p.firstName} ${p.lastName}`,
       hasPassengerPhoto: !!p.passengerPhoto,
       hasPhoto: !!p.photo,
       hasIdPassportCopy: !!p.idPassportCopy,
       hasPassportIdPhoto: !!p.passportIdPhoto,
       photoLength: p.passengerPhoto?.length || p.photo?.length || 0,
       idLength: p.idPassportCopy?.length || p.passportIdPhoto?.length || 0
     });
   });
   ```

### Contact Information:
If still having issues, provide:
- Console log output from Step 2 (import)
- Console log output from Step 5 (completion)
- Console output from localStorage check above
- Screenshot of Excel column headers
- First 100 characters of base64 string from Excel
