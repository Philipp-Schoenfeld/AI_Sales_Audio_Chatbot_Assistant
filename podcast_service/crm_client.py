import os
import json
from dataclasses import dataclass
from typing import Dict, Any, Optional

@dataclass
class BuyerProfile:
    buyer_id: str
    full_name: str
    age: int
    marital_status: str
    location: str
    occupation: str
    household_income: str
    current_savings: float
    monthly_savings_capacity: str
    risk_tolerance: str
    property_objective: str
    target_timeline: str
    key_preferences: list[str]
    competitor_mentions: list[str]
    pain_points: list[str]
    engagement_history: list[str]
    recommended_strategy: str

class CRMClient:
    """
    Interface setup to connect to the separate CRM Data Management Warehouse.
    """
    def __init__(self, api_url: Optional[str] = None, api_key: Optional[str] = None):
        self.api_url = api_url or os.getenv("CRM_API_URL", "")
        self.api_key = api_key or os.getenv("CRM_API_KEY", "")

    def fetch_raw_buyer_data(self, buyer_id: str) -> Dict[str, Any]:
        """
        Stub method to fetch raw JSON data from the CRM datahouse.
        """
        # TODO: Implement actual requests logic here:
        # response = requests.get(f"{self.api_url}/buyers/{buyer_id}", headers={"Authorization": f"Bearer {self.api_key}"})
        # return response.json()
        
        # Fallback to local test data for development/testing
        mock_file_path = os.path.join(os.path.dirname(__file__), "mock_crm_data.json")
        try:
            with open(mock_file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if buyer_id in data:
                    return data[buyer_id]
                else:
                    raise ValueError(f"Buyer ID {buyer_id} not found in CRM or mock data.")
        except FileNotFoundError:
            raise FileNotFoundError(f"{mock_file_path} not found. Please create it or connect to the real CRM.")

    def get_buyer_profile(self, buyer_id: str) -> BuyerProfile:
        """
        Fetches and maps the dense raw CRM data into our defined BuyerProfile entity.
        """
        raw = self.fetch_raw_buyer_data(buyer_id)
        
        return BuyerProfile(
            buyer_id=raw["id"],
            full_name=f'{raw["personal_details"]["first_name"]} {raw["personal_details"]["last_name"]}',
            age=raw["personal_details"]["age"],
            marital_status=raw["personal_details"]["marital_status"],
            location=raw["personal_details"]["location"],
            occupation=raw["professional_details"]["occupation"],
            household_income=raw["professional_details"]["annual_household_income"],
            current_savings=raw["financial_status"]["current_savings"],
            monthly_savings_capacity=raw["financial_status"]["monthly_savings_capacity"],
            risk_tolerance=raw["financial_status"]["risk_tolerance"],
            property_objective=raw["property_goals"]["objective"],
            target_timeline=raw["property_goals"]["target_purchase_timeline"],
            key_preferences=raw["property_goals"]["key_preferences"],
            competitor_mentions=raw["sales_context"]["competitor_mentions"],
            pain_points=raw["sales_context"]["pain_points"],
            engagement_history=raw["sales_context"]["engagement_history"],
            recommended_strategy=raw["sales_context"]["recommended_strategy"]
        )

    def generate_podcast_context_string(self, buyer_id: str) -> str:
        """
        Converts the BuyerProfile into an incredibly detailed text block suitable 
        for injection into LLMs & Podcastfy, ensuring the hosts have plenty of 
        talking points for a full 2-minute podcast.
        """
        profile = self.get_buyer_profile(buyer_id)
        
        context = f"""
        === CLIENT DOSSIER & SUMMARY ===
        Client Name: {profile.full_name}
        Age: {profile.age}
        Marital Status & Location: {profile.marital_status} | {profile.location}
        
        === PROFESSIONAL & FINANCIAL STANDING ===
        Occupation: {profile.occupation}
        Annual Household Income: {profile.household_income}
        Current Savings: €{profile.current_savings:,.2f}
        Monthly Savings Capacity: {profile.monthly_savings_capacity}
        Risk Tolerance: {profile.risk_tolerance}
        
        === PROPERTY GOALS ===
        Objective: {profile.property_objective}
        Timeline: {profile.target_timeline}
        Key Property Preferences:
        {chr(10).join('- ' + pref for pref in profile.key_preferences)}
        
        === SALES CONTEXT & OBJECTIONS ===
        Competitors Being Considered:
        {chr(10).join('- ' + comp for comp in profile.competitor_mentions)}
        
        Known Pain Points & Worries:
        {chr(10).join('- ' + point for point in profile.pain_points)}
        
        Recent Engagement History with Us:
        {chr(10).join('- ' + hist for hist in profile.engagement_history)}
        
        === RECOMMENDED SALES STRATEGY (CRITICAL FOR MEETING) ===
        {profile.recommended_strategy}
        """
        return context.strip()

if __name__ == "__main__":
    # Test the CRM client locally
    client = CRMClient()
    print("--- Extracted Context for Podcast ---")
    print(client.generate_podcast_context_string("buyer_12345"))
    print("-------------------------------------")
