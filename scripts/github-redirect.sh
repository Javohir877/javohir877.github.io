#!/usr/bin/env bash
# Eski manzil javohir877.github.io → javohirjonnn.pages.dev yo'naltirish.
# gh-pages tarmog'iga har bir sahifa o'rniga kichik HTML qo'yiladi: u yangi domendagi o'sha sahifaga
# (yo'l va #bo'lim saqlangan holda) o'tkazadi. Noma'lum yo'llarni 404.html o'tkazadi.
# Eski service worker o'zini o'chiradi. Avval `npx vite build` qilingan bo'lishi kerak (client/dist).
# Ishlatish:  bash scripts/github-redirect.sh
set -euo pipefail

REPO="Javohir877/javohir877.github.io"
NEW="https://javohirjonnn.pages.dev"
cd "$(dirname "$0")/.."

tmp="$(mktemp -d)"
page() { # $1 — yo'l (masalan /ish/opus/)
  cat <<EOF
<!doctype html>
<html lang="uz"><head><meta charset="utf-8">
<title>Javohir — yangi manzil</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="$NEW$1">
<meta http-equiv="refresh" content="0; url=$NEW$1">
<script>location.replace("$NEW" + location.pathname + location.search + location.hash)</script>
</head><body style="background:#0b0c10;color:#eeeae2;font:16px system-ui;padding:40px">
Sayt ko'chdi: <a href="$NEW$1" style="color:#8cc8ff">${NEW#https://}$1</a>
</body></html>
EOF
}

# dist'dagi har bir sahifa uchun yo'naltiruvchi nusxa
(cd client/dist && find . -name index.html) | while read -r f; do
  rel="${f#.}"; dir="${rel%index.html}"
  mkdir -p "$tmp$dir"
  page "$dir" > "$tmp${dir}index.html"
done
page "/" > "$tmp/404.html"
# eski service worker o'zini o'chirib, ochiq oynalarni yangilaydi
cat > "$tmp/sw.js" <<'EOF'
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(
  self.registration.unregister()
    .then(() => self.clients.matchAll({ type: "window" }))
    .then((cs) => cs.forEach((c) => c.navigate(c.url)))
));
EOF
printf 'User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n' "$NEW" > "$tmp/robots.txt"
touch "$tmp/.nojekyll"

(
  cd "$tmp"
  git init -q -b gh-pages
  git add -A
  git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" \
    commit -q -m "Sayt $NEW manziliga ko'chdi — yo'naltirish"
  git push -f "https://github.com/$REPO.git" gh-pages
)
rm -rf "$tmp"
echo "Tayyor: javohir877.github.io → $NEW"
