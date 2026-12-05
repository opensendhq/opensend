#!/usr/bin/env bash
exec jq -c -f "$(dirname "$0")/deploy-guard.jq"
