# Paid template files (Guest Checkout)

Place downloadable product archives here. Filenames must match the product **slug**:

```
private/store-downloads/{product-slug}.zip
```

Example: product slug `huber-eats-food-delivery-ui-kit` →

```
private/store-downloads/huber-eats-food-delivery-ui-kit.zip
```

Supported extensions: `.zip` `.rar` `.7z` `.pdf` `.tar.gz`

Files in this folder are **not** public. They are only served after Stripe confirms
`payment_status === "paid"` via `/api/download?session_id=...`.

Alternatively, set **Source File URL** on the product in Admin → Digital Store
(external HTTPS link). That is used when no local file is found.
