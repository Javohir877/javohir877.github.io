#!/usr/bin/env bash
# Portfolioni joylaydi: manba kod → GitHub (main), yig'ilgan sayt → Cloudflare Pages (javohirjonnn.pages.dev).
# Ishlatish (Git Bash'da, loyiha papkasida):  bash deploy.sh
# Eski manzil (javohir877.github.io) yangisiga yo'naltiradi — buni bir marta scripts/github-redirect.sh qiladi.
set -euo pipefail

PROJECT="javohirjonnn"
cd "$(dirname "$0")"

# 1) manba kodni GitHub'ga
git push -u origin main

# 2) saytni yig'amiz
(cd client && npm install --no-audit --no-fund && npx vite build)

# 3) Cloudflare Pages'ga yuklaymiz. Wrangler joriy papkada Vite loyihasini ko'rsa, o'zi sozlamoqchi
#    bo'ladi — shuning uchun buyruq tayyor dist papkasining ichidan ishga tushiriladi.
(
  cd client/dist
  WRANGLER_HIDE_BANNER=true npx --yes wrangler pages deploy . \
    --project-name "$PROJECT" --branch main --commit-dirty=true
)

echo
echo "Tayyor: https://$PROJECT.pages.dev"
