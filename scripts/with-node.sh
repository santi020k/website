#!/usr/bin/env bash
# GUI clients and non-interactive Git hooks can inherit a different Node than the terminal.
set -e

supports_project_node() {
  node -e '
    process.exit(Number(process.versions.node.split(".")[0]) >= 24 ? 0 : 1)
  ' 2>/dev/null
}

if ! supports_project_node; then
  # Use only an already installed nvm runtime, scoped to this hook step.
  versions="${NVM_DIR:-$HOME/.nvm}/versions/node"
  for bin in "$versions"/v"$(cat .nvmrc)".*/bin; do
    if [[ -x "$bin/node" ]] && PATH="$bin:$PATH" supports_project_node; then
      export PATH="$bin:$PATH"
      break
    fi
  done
  if ! supports_project_node; then
    echo "Install Node.js 24 or newer (see .nvmrc) before pushing." >&2
    exit 1
  fi
fi

exec "$@"
