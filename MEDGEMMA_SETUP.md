# MedGemma 2 local AI preview

The dashboard AI screen sends the user's question and selected records' extracted text to a server-side Next.js route. That route forwards it to a MedGemma 2 OpenAI-compatible endpoint. Uploaded report files are not sent by this feature. Records without OCR text cannot be queried yet; connect Sarvam OCR later to populate each record's `ocrText`.

## Run MedGemma locally

Google's documented LiteRT-LM build is MedGemma 2 E4B, with about 4–5 GB inference memory and 12 GB+ recommended device memory. Accept the model terms on Hugging Face, authenticate, import the model to the local registry, and start the OpenAI-compatible server. The server defaults to port 9379.

Create the project-local Python environment and install LiteRT-LM plus the Hugging Face CLI:

```powershell
python -m venv .venv-medgemma
.\.venv-medgemma\Scripts\python.exe -m pip install --upgrade pip litert-lm huggingface_hub
```

Accept the model terms on Hugging Face, then authenticate and import the checkpoint:

```powershell
.\.venv-medgemma\Scripts\hf.exe auth login
.\.venv-medgemma\Scripts\litert-lm.exe import --from-huggingface-repo litert-community/medgemma-2-e4b-it-litert-lm medgemma-2-e4b-it.litertlm medgemma-2-e4b-it
```

Then start the dashboard and model server in separate terminals with `npm run dev` and `./start-medgemma.ps1`.

Copy `.env.example` to `.env.local` in the dashboard project. It is configured for that local server. Restart Next.js, open **AI**, select a record that has extracted text, and ask a question. If your server's model ID differs, update `MEDGEMMA_MODEL` to the ID shown by `litert-lm list`.

The model weights are not bundled in this repository. Until the model server is available, the dashboard displays a clear connection/configuration error. The API route uses OpenAI-compatible chat completions and keeps any optional API key on the server.

MedGemma is an experimental developer model, not a clinically validated diagnostic service. Confirm care decisions with a qualified clinician. Do not use real patient data in this prototype until authentication, authorization, consent, secure storage, and privacy-reviewed deployment are in place.
