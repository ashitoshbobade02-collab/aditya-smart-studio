# Aditya Smart Studio

Windows-only desktop application for preparing customer documents, identity-card images, passport photos and print layouts.

## Project goals

- Smart Xerox: import one or many WhatsApp-downloaded images/PDFs, detect document edges, correct perspective and rotation, enhance readability, arrange documents on A4, or print each document on a separate page.
- ID Card Maker: prepare supported cards such as Aadhaar, Voter ID, ABHA and Ayushman at original card size or on A4. Preserve the source document's printed information.
- Passport Photo Studio: presets for 35 x 45 mm, 35 x 35 mm, 25 x 35 mm, 2 x 2 inches and custom dimensions; face positioning; background removal and white, blue or custom backgrounds; 4 x 6 inch and A4 photo sheets.
- Print Manager: work with Epson and Brother printers through their installed Windows drivers, including supported paper sizes, colour modes, copies, margins, quality and DPI options.
- Recent Jobs and Settings: local job history, print presets and customer-file cleanup controls.

## Privacy principles

- Process customer files locally by default.
- Do not connect to or read a customer's WhatsApp account. Users import files downloaded through WhatsApp Desktop or Web.
- Never overwrite original customer files.
- Do not upload identity documents to a cloud service by default.
- Provide clear controls to remove imported files and temporary working copies.
- Do not alter identity details or reconstruct government identity documents.

## Development approach

1. Complete the frontend screens and navigation.
2. Implement local file import, previews and job handling.
3. Add document detection, crop correction and Xerox enhancement.
4. Add ID card presets and print layouts.
5. Add passport photo editing and print-sheet layout.
6. Integrate Windows printer discovery and print settings.
7. Test the complete application and fix defects.
8. Only after the application is complete, configure and build the Windows installer.

## Technology

- Tauri 2
- Vite
- HTML, CSS and JavaScript
- Local image-processing libraries to be evaluated and integrated
- Windows printer drivers for Epson and Brother devices

**Build and packaging are intentionally deferred until the source files and features are ready.**