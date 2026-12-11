# Aditya Smart Studio

A local-first Windows desktop workspace for preparing customer documents, ID card images, passport photos and print jobs.

## Current source capabilities

- **Smart Xerox:** imports JPG, JPEG, PNG, WEBP and PDF files in batches; previews images and PDF pages locally; supports manual crop, heuristic document-boundary suggestions, 90-degree rotation, brightness, contrast and grayscale; exports cropped PNGs, A4 PNG pages and multi-page A4 batch PDFs.
- **ID Card Maker:** supports Aadhaar, Voter ID, ABHA, Ayushman and other ID workflows; selects separate front and optional back images; prepares the standard 85.6 × 54 mm card ratio; exports card-size images and an A4 front/back sheet. It does not modify printed identity details.
- **Passport Photo Studio:** supports 35 × 45 mm, 35 × 35 mm, 25 × 35 mm, 2 × 2 inch and custom dimensions; can replace plain, edge-connected backgrounds with white, blue or a custom colour; creates multi-page 4 × 6 inch or A4 print-sheet PDFs for the requested copy count.
- **Print Manager:** discovers installed Windows printers in the Tauri desktop app and opens the Windows print dialog so the installed printer driver controls supported paper, quality, colour and duplex options.
- **Recent Jobs and Settings:** optional local IndexedDB storage for imported files, local recent-job history, printer presets and controls to clear saved files and history.

## Important processing notes

- Automatic document detection is a suggestion based on image-border contrast. Always inspect the crop and correct it manually before printing.
- ID card preparation currently uses a standard-ratio crop. Choose the correct front and back source images and review both outputs. More advanced edge detection and perspective correction remain future improvements.
- Passport background replacement targets plain backgrounds connected to the image edges. It is not AI hair segmentation or face detection. Review every portrait carefully and confirm the receiving authority's photo rules.
- PDF editing renders pages locally. The Smart Xerox editor processes the currently selected PDF page; batch A4 export includes all pages.
- The online GitHub Pages version is for testing. Windows printer discovery is available only in the Tauri desktop build.

## Privacy

- Customer files are processed locally in the browser or desktop app.
- No WhatsApp account connection is used. Import files downloaded through WhatsApp Desktop or Web.
- Original customer files are not overwritten.
- Saved file copies and recent history remain on the device and can be cleared in Settings.
- Identity details are not altered or reconstructed.

## Development and packaging

- Tauri 2, Vite, JavaScript, PDF.js and jsPDF.
- Frontend production build and Windows Tauri source compilation are checked through GitHub Actions.
- The Windows installer is intentionally not built yet. Complete the final application test first, then enable packaging and create the EXE installer.
