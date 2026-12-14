# Portfolio contact server (Node.js)

The contact form on my portfolio can send messages here instead of opening the email app.
Built with Node's built-in `http` module, no packages.

- `POST /api/contact` checks name, email and message, saves them to `messages.json` and logs them
- `GET /health` answers `{"status":"ok"}`

## Run it locally
```
npm start            # http://localhost:3001
```

## Put it online (Render, free)
1. render.com → New → Web Service → connect the `portfolio` repo
2. Root directory: `server`, build command: *(empty)*, start command: `npm start`
3. Copy the service URL (like `https://shuhratkhon-contact.onrender.com`)
4. Paste it into `CONTACT_API` at the top of `contact-form.jsx` and push

Live now: https://shuhratkhon-contact.onrender.com/health

Render's free plan sleeps after 15 minutes, so the first message can take up to a minute.
If the server can't be reached, the form falls back to the email app.
