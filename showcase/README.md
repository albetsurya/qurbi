# Qurbi public catalog

This standalone Cloudflare Worker serves the public catalog at qurbi.askstudio.web.id. It is separate from the legacy marketplace. The four mobile destinations are Beranda, Qurban, Aqiqah, and Info. Categories and product details have shareable URLs and work without JavaScript; the lightweight theme toggle is optional.

The operator must confirm the public seller WhatsApp number and service area before filling `seller` in `catalog.mjs`. Use international format starting with 62, digits only. Leave it empty to keep order inquiries off. No orders, personal data, or payments are collected by the site. No prices, stock, or livestock photos should be represented as verified without operator confirmation. Current livestock images are AI illustrations.

To verify routes after editing: check /, /qurban, /aqiqah, /info and the three details. Check image decoding, no horizontal overflow, navigation and browser Back at 320px and desktop, and theme switching. Check that `/api/saas/checkout` returns 404 for GET and non-read methods return 405. On preview hostnames responses are tagged noindex.
