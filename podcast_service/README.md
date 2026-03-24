# Podcast Service module

This standalone module is responsible for fetching buyer data from the CRM Data Management Warehouse and converting it into an audio podcast using [Podcastfy.ai](https://github.com/souzatharsis/podcastfy/blob/main/README.md) to prepare salespersons before a Bausparen client meeting.

## Setup

1. **Install Dependencies**
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. **Environment Variables**
   Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Provide your `OPENAI_API_KEY` and/or `ELEVENLABS_API_KEY` in the `.env` file since Podcastfy relies heavily on these for LLM (context generation) and TTS (text-to-speech) capabilities.

3. **Configure CRM API**
   In `crm_client.py`, update `fetch_raw_buyer_data` to connect to your actual separate CRM Datahouse API endpoint. The mock method provided there illustrates how the facts are structured prior to being contextualized for the podcast.

## Usage

You can test the generation locally using:

```bash
python podcast_generator.py
```

This will run the mock CRM client for buyer `buyer_12345`, save the generated text context to `<output_dir>/context_buyer12345.txt` temporarily, and then use Podcastfy to generate `Sales Prep: Meeting with buyer_12345.mp3`.
