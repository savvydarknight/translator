# Translate — AI-powered translator

## Deploy to Vercel (no laptop needed)

1. **Get your API key** → https://console.anthropic.com → sign up → API Keys → Create key
2. **Upload this project** → go to github.com → New repository → upload files (drag the whole folder)
3. **Import on Vercel** → vercel.com → Add New Project → Import your GitHub repo
4. **Add the key** → in Vercel's project settings → Environment Variables → add:
   - Name:  `NEXT_PUBLIC_ANTHROPIC_KEY`
   - Value: `sk-ant-...your key here...`
5. **Deploy** → Vercel builds and gives you a live URL. Done.

## Local dev (if you ever get a laptop)
```
npm install
npm run dev
```
Then open http://localhost:3000
