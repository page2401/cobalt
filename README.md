# Cobalt.rs v0.20 Benchmark Subsite (`page2401/cobalt`)

Standalone benchmark subsite for **[Cobalt.rs](https://cobalt-org.github.io/)** (`cobalt@0.20.4`), Rust's original Jekyll-inspired single-binary static site generator, mounted at [`https://page.2401.xyz/cobalt/`](https://page.2401.xyz/cobalt/) as part of the [`page2401.github.io`](https://page.2401.xyz/) cross-SSG benchmark suite.

## Toolchain & Pinned Versions (`ssg-lock.json`)

- **Generator**: `cobalt` `0.20.4` (`manifestType: "binary"`)
- **Markdown Engine**: `pulldown-cmark` `0.12.2`
- **Template Engine**: `liquid` (`liquid-rust`) `0.26.9`
- **Syntax Highlighter**: `syntect` `5.2.0` (`InspiredGitHub` + `_syntaxes/TypeScript.sublime-syntax`)
- **Local Zero-CDN Assets (`strictZeroCdn: true`)**: `katex` `0.19.1` (`.woff2` fonts) + `mermaid` `12.3.0`

## Build Locally

```bash
cobalt clean
cobalt build
```

Static output is generated in `_site/` (published with `.nojekyll` to the orphan `page` branch).
