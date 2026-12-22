# Enterprise RAG Knowledge Assistant

Document chunking, BM25 retrieval, source citations, and extractive answers.

## Provenance

New portfolio demonstration inspired by the project category in Aizaz Muhammad’s CV. This is not the original employer or client implementation. All included examples are synthetic. No employer documents, private datasets, credentials, production models, or CV performance claims are included.

## Run

Requires Node.js 22 or newer. No installation, API key, external model, or paid service is needed.

```sh
node server.mjs
```

Open http://127.0.0.1:3000, edit the sample JSON, and select **Run pipeline**. Run projects separately or assign distinct PORT environment variables. The server binds to localhost by default. It has no authentication and is intended for local demonstrations.

## How it works

Documents become overlapping 120-word windows at a 100-word stride. BM25 scores query terms against chunks; the best supporting excerpt is returned with its document id and chunk index. Queries without overlap abstain.

## API

- GET /health — readiness response
- GET /api/sample — title and runnable sample request
- POST /api/run — submit the sample’s input object with Content-Type: application/json

Invalid inputs return 400; unsupported content types return 415; bodies over 256 KiB return 413. Browser requests from other origins return 403. Inputs and results remain in memory and are not written to disk.

## Test

```sh
node --test
```

Domain tests cover core behavior and edge cases. HTTP integration tests cover sample execution, malformed JSON, content type, request limits, and cross-origin rejection. GitHub Actions runs the suite on Node.js 22.

## Docker

```sh
docker build -t enterprise-rag-assistant .
docker run --rm -p 127.0.0.1:3000:3000 enterprise-rag-assistant
```

The container runs as a non-root user. Docker builds have not been verified locally.

## Scope and limitations

This implements the retrieval and extractive answer stages of a RAG design. There is no generative model, semantic embedding, FAISS, Azure OpenAI, access control, or persistent index. Lexical overlap does not guarantee that a passage answers a question.

The CV lists Python and specialized AI frameworks. This new implementation uses Node.js and explicit local algorithms so it can run in the available environment without credentials. No production-readiness or benchmark claim is made.

## Further development

Add a persistent embedding index and a model-backed answer stage, preserve source citations, enforce document permissions, and evaluate retrieval and answer grounding separately.
