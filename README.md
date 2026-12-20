# Turbo Strike local shop

Extract the entire folder to a private, writable location. Install Node.js 24 from https://nodejs.org/ if needed. Everything else is bundled. No account, cloud service or npm install is required to run the shop.

1. On Windows double-click Start-Windows.cmd. On macOS open Terminal in this folder and run bash Start-Mac.command. On any system run node server.cjs in this folder.
2. Keep the terminal private and open. Visit http://127.0.0.1:8787 in the browser on that computer.
3. Open My orders in the footer, expand Owner access, and paste the code from the terminal. Each server restart creates a fresh code. The dashboard session lasts 30 minutes. Lock it when finished and close any open payment images.
4. Check the prices, colours, rarities, receiving QR and payee before opening orders under Shop settings. A QR image overrides the UPI ID. Checkout starts paused. The QR is real. For practice use preview mode without transferring money.
5. Press Ctrl+C to stop the server. Keep the private folder when moving the shop. It holds the local SQLite database including orders and pending screenshots. It is created on first run. Back it up only while stopped.

This is a new database. Existing online orders, messages and owner changes are not imported. The starting prices are ₹10 standard and ₹15 custom. Set each player's choices in the dashboard. The original receiving QR is in receiver.jpg. Keep this package private.

Customers need no account. Browser cookies link orders to a browser profile for 30 days. Clearing cookies loses customer history access. Use a separate private browsing session for each customer on a shared computer and close it after each order. Keep the server window inaccessible to customers. The owner can still see orders. Check the bank credit and amount before confirming. Confirming or declining removes the image from the database.

This server listens only on this computer. Do not expose the local server to the internet. Other devices cannot connect. To edit source, use npm install and npm run build. Run node test.cjs with the shop stopped to test against a temporary database.
