import os
import subprocess
from dotenv import load_dotenv
from podcastfy.client import generate_podcast

# Load environment variables from the same directory as the script
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

from crm_client import CRMClient

class SalesPodcastGenerator:
    def __init__(self):
        # We rely on OPENAI_API_KEY and ELEVENLABS_API_KEY being present in .env
        self.crm_client = CRMClient()

    def generate_prep_podcast(self, buyer_id: str, output_dir: str = "./outputs") -> str:
        """
        Fetches the complete CRM profile, structures it with strict AI instructions,
        and triggers Podcastfy to generate an audio payload over 2 minutes long
        using Google Gemini models.
        """
        print(f"Fetching dense CRM datahouse context for Buyer ID: {buyer_id}...")
        buyer_context = self.crm_client.generate_podcast_context_string(buyer_id)
        
        print("Context retrieved. Formatting instructions for Gemini-powered Podcastfy...")
        
        # Hardcoding the system instruction prepended right into the text 
        # config guarantees the script-writing LLM follows our exact goals.
        system_instruction_prompt = f"""
        [SYSTEM INSTRUCTION FOR AUDIO HOSTS]
        Ihr seid zwei hochkarätige Strategie-Berater für 'Bausparen' und Immobilienfinanzierung in Deutschland.
        Bitte erstellt einen informativen, strategischen und professionellen Podcast, um den Zuhörer (einen Verkaufsberater) 
        auf sein bevorstehendes Treffen mit dem unten aufgeführten Kunden vorzubereiten.
        
        Der gesamte Podcast MUSS auf DEUTSCH gehalten sein.
        
        Stellt sicher, dass ihr folgende Punkte abdeckt:
        1. Den Hintergrund und die finanzielle Situation des Kunden.
        2. Die genauen Immobilienziele und den Zeitplan.
        3. Diskutiert die Schmerzpunkte (Pain Points) und welche Wettbewerber der Kunde in Betracht zieht.
        4. Beendet das Gespräch mit einer starken Betonung der 'EMPFOHLENEN VERTRIEBSSTRATEGIE'.
        
        Haltet das Gespräch dicht, hochgradig handlungsorientiert und professionell. 
        Es MUSS detailliert genug sein, um etwa 2-3 Minuten Sprechzeit zu füllen.
        
        ===== BEGINN DES KUNDENDOSSIERS =====
        {buyer_context}
        ===== ENDE DES KUNDENDOSSIERS =====
        """

        # Ensuring the output directory exists
        os.makedirs(output_dir, exist_ok=True)
        
        # Check if .env exists to provide a better warning
        current_env_path = os.path.join(os.path.dirname(__file__), '.env')
        if not os.path.exists(current_env_path):
            print(f"CRITICAL: .env file not found at {current_env_path}! Please create it and add your GEMINI_API_KEY.")
            return ""

        print(f"Triggering Podcastfy generation for {buyer_id} using Gemini...")
        
        try:
            # Podcastfy now uses gemini-2.5-flash as default for transcripts if GEMINI_API_KEY is set.
            # We use 'text' (string) which is the correct keyword for this version.
            audio_file_path = generate_podcast(
                text=system_instruction_prompt,
                conversation_config={
                    "llm_model_name": "gemini-2.5-flash", 
                    "podcast_name": f"Verkaufs-Vorbereitung: Termin mit {buyer_id}",
                    "podcast_tagline": "Ihr umfassendes, Gemini-gestütztes Briefing",
                    "output_language": "German", # CRITICAL: Podcastfy defaults to English
                    "word_count": 550, # approx 3 minutes of speaking 
                    "conversation_style": [
                        "Professional",
                        "Actionable",
                        "Strategic",
                        "Analytical",
                        "Coaching"
                    ],
                    "roles_person1": "Senior Bauspar-Strategiecoach",
                    "roles_person2": "Daten- & Analyse-Experte",
                    "text_to_speech": {
                        "ending_message": "Viel Erfolg beim Termin!",
                        "edge": {
                            "default_voices": {
                                "question": "de-DE-KillianNeural",
                                "answer": "de-DE-KatjaNeural"
                            }
                        }
                    }
                },
                tts_model="edge" # Using free Edge engine with native German voices
            )
            
            print(f"Podcast successfully generated at: {audio_file_path}")
            return audio_file_path
            
        except Exception as e:
            print(f"Failed to generate podcast: {e}")
            raise

    def play_podcast(self, file_path: str):
        """
        Automatically play the generated podcast for hands-free convenience on Linux.
        """
        print(f"Playing podcast for hands-free sales prep: {file_path}")
        try:
            # Using xdg-open to trigger the user's default media player
            subprocess.run(["xdg-open", file_path], check=True)
        except Exception as e:
            print(f"Failed to play audio automatically: {e}")
            print(f"You can manually play the file at: {file_path}")

if __name__ == "__main__":
    generator = SalesPodcastGenerator()
    print("Testing standalone podcast generation...")
    # This will use the rich CRM mock for buyer_12345
    print("Ensure GEMINI_API_KEY is present in your .env before calling this!")
    audio_path = generator.generate_prep_podcast("buyer_12345")
    if audio_path:
        generator.play_podcast(audio_path)
