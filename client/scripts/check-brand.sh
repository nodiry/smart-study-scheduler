set -eu
out=node_modules/.brand-check

check() {
  bunx vite build --outDir "$out" --emptyOutDir --logLevel error
  grep -rq "$VITE_APP_NAME" "$out" || { echo "the product name from .env is not used"; exit 1; }
  if grep -rliE "glasscube|nodir|namangan" "$out"; then
    echo "the files above still contain the original brand"
    exit 1
  fi
}

export VITE_APP_NAME="Acme App" VITE_API_URL="https://api.acme.test" VITE_LOGO_URL="" VITE_ANALYTICS_URL=""
export VITE_COMPANY_NAME="Acme" VITE_COMPANY_URL="https://acme.test" VITE_REPO_URL="https://acme.test/repo" VITE_SITE_URL="https://app.acme.test"
check
# Fallbacks only end up in the build when the optional settings are empty
export VITE_COMPANY_NAME="" VITE_COMPANY_URL="" VITE_REPO_URL="" VITE_SITE_URL=""
check
echo "no original brand left"
