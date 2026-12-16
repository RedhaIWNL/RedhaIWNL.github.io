BUN ?= bun
PYTHON ?= python3
PORT ?= 8080

.PHONY: build dev check clean

build:
	rm -rf dist
	mkdir -p dist
	cp -R site/. dist/
	@du -sh dist

dev: build
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory dist

check:
	@test -f scripts/check.ts || { \
		echo "error: scripts/check.ts is missing."; \
		exit 1; \
	}
	$(BUN) scripts/check.ts

clean:
	rm -rf dist
