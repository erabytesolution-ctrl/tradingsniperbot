# SniperBot Solana Trading Terminal

Mobile-first Next.js PWA terminal for simulated Solana DEX screening and auto-sniper workflows.

## Architecture

```text
src/
├── app/
│   ├── ai-trading/
│   ├── dashboard/
│   ├── login/
│   ├── market/
│   ├── portfolio/
│   ├── screening/
│   ├── settings/
│   └── sniper/
├── components/
│   ├── layout/
│   └── ui/
├── lib/
├── providers/
├── store/
└── types/
public/
├── manifest.json
├── sw.js
├── icon-192.svg
└── icon-512.svg
```

## Run

```bash
npm install
npm run dev
```