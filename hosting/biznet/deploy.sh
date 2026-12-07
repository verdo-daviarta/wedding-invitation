#!/bin/bash
set -euo pipefail
umask 077

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
app_root="$PWD"
repository="verdo-daviarta/wedding-invitation"
site="https://intan-verdo.web.id"
node="$app_root/../nodevenv/wedding-invitation-preview/24/bin/node"
mkdir -p releases tmp
exec 9>tmp/github-deploy.lock
flock -n 9 || exit 0

release_info=$(curl -fsS --proto '=https' --max-time 30 \
  "https://api.github.com/repos/$repository/releases?per_page=20")
candidate=$(printf '%s' "$release_info" | "$node" -e '
  const fs = require("node:fs");
  const published = JSON.parse(fs.readFileSync(0, "utf8"))
    .filter(item => !item.draft && !item.prerelease && item.published_at)
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
  for (const item of published) {
    const match = /^biznet-([a-f0-9]{40}-[0-9]+-[0-9]+)$/.exec(item.tag_name);
    if (!match) continue;
    const name = "wedding-" + match[1] + ".tar.gz";
    const asset = item.assets.find(entry => entry.name === name && entry.state === "uploaded");
    if (!asset || !/^sha256:[a-f0-9]{64}$/.test(asset.digest ?? "")) continue;
    console.log(match[1] + " " + asset.digest.slice(7));
    break;
  }
')
[[ -n "$candidate" ]] || exit 0
read -r release digest <<< "$candidate"
[[ -r .env.local && -f app.cjs ]] || { echo "Application root belum siap." >&2; exit 1; }

if [[ -f tmp/github-deploy-active ]] && [[ $(<tmp/github-deploy-active) == "$release" ]]; then
  exit 0
fi
if [[ -f tmp/github-deploy-failed ]] && [[ $(<tmp/github-deploy-failed) == "$release" ]]; then
  exit 0
fi

work=$(mktemp -d "$app_root/tmp/github-deploy.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
if [[ ! -f "releases/$release/server.js" ]]; then
  curl -fsSL --proto '=https' --proto-redir '=https' --max-time 240 \
    "https://github.com/$repository/releases/download/biznet-$release/wedding-$release.tar.gz" \
    -o "$work/runtime.tar.gz"
  printf '%s  %s\n' "$digest" "$work/runtime.tar.gz" | sha256sum --check --status
  mkdir "$work/runtime"
  tar -xzf "$work/runtime.tar.gz" -C "$work/runtime" --no-same-owner --no-same-permissions
  [[ -f "$work/runtime/server.js" && -f "$work/runtime/dist/server/index.js" ]]
  mv -T -- "$work/runtime" "releases/$release"
fi

cp -p -- app.cjs "$work/previous.cjs"
cat > "$work/next.cjs" <<EOF
const { join } = require('node:path');
process.loadEnvFile(join(__dirname, '.env.local'));
process.env.WEDDING_RELEASE = '$release';
import('./releases/$release/server.js').catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
EOF
"$node" --check "$work/next.cjs"
mv -f -- "$work/next.cjs" app.cjs
touch tmp/restart.txt

for attempt in {1..12}; do
  body=$(curl -fsS --proto '=https' --max-time 10 "$site/api/health?release=$release" 2>/dev/null || true)
  if [[ "$body" == "{\"release\":\"$release\"}" ]]; then
    cp -p -- "$work/previous.cjs" tmp/github-deploy-previous.cjs
    printf '%s\n' "$release" > tmp/github-deploy-active
    echo "Production aktif: $release"
    exit 0
  fi
  sleep 5
done

mv -f -- "$work/previous.cjs" app.cjs
touch tmp/restart.txt
printf '%s\n' "$release" > tmp/github-deploy-failed
echo "Rilis $release gagal diverifikasi dan startup sebelumnya dipulihkan." >&2
exit 1
