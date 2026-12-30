set dotenv-load := false

# The fleet's page
mod web

default:
    @just --list

# Prepare development dependencies
setup: web::setup
    blood pkg fetch

# Run the real server and its page with a made-up fleet (PORT, default 7800)
run: build
    just web run

# Run the CLI in human mode
cli *args: build
    bin/android-fleet {{ args }}

# Run the CLI in agent mode
cli-ai *args: build
    AGENT=1 bin/android-fleet {{ args }}

# Build bin/android-fleet with its page; pass --dev for a quick build
build *args: web::build
    mkdir -p bin
    blood build {{ args }} -o bin/android-fleet

# Run every test
test: web::test test-program test-e2e

# Test the program's parts
test-program: web::build
    blood test

# Run the built program as a server, a machine with pretend phones and a borrower
test-e2e: (build "--dev")
    tests/e2e.sh bin/android-fleet

# Run tests when a file they depend on changed since the merge base
test-affected base="origin/main":
    #!/usr/bin/env bash
    set -euo pipefail
    candidate={{ quote(base) }}
    if git rev-parse --verify --quiet --end-of-options "$candidate^{commit}" >/dev/null; then
        base=$(git merge-base -- "$candidate" HEAD)
        files=$(git diff --name-only "$base" --; git ls-files --others --exclude-standard)
        files=$(grep -vE '^(README\.md|AGENTS\.md|LICENSE|\.gitignore|\.cleanup|Dockerfile|docs/.*|skills/.*|\.github/.*|)$' <<<"$files" || :)
        if [[ -z $files ]]; then
            echo 'No test input changed.'
            exit 0
        fi
        if ! grep -qvE '^web/' <<<"$files"; then
            echo 'Selected the page: only its inputs changed.'
            just web test
            exit 0
        fi
        if ! grep -qE '^(web/|justfile$)' <<<"$files"; then
            echo 'Selected the program: no page input changed.'
            just test-program test-e2e
            exit 0
        fi
    fi
    echo 'Selected everything: both parts or shared inputs changed.'
    just test

lint: web::build
    blood check
    blood lint

# Validate without modifying tracked files
[parallel]
check: web::check lint test-program test-e2e

# Retake the pictures in docs/images
screenshots: (build "--dev")
    just web screenshots

# Photograph the page again for its visual glossary: every entry, or the given codes
glossary *args: (build "--dev")
    just web glossary {{ args }}

# Remove what can be installed or built again
clean: web::clean
    rm -rf bin
