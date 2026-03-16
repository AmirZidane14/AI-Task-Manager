import google.generativeai as genai
import os

class ClaudeService:
    def __init__(self):
        genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
        self.model = genai.GenerativeModel('gemini-2.0-flash')
    
    async def suggest_subtasks(self, title: str, description: str) -> str:
        """Suggest subtasks for a given task."""
        prompt = f"""You are a helpful task management assistant. Given the following task, suggest 3-5 smaller subtasks that would help complete it.

Task Title: {title}
Task Description: {description}

Provide a clear, numbered list of subtasks. Keep each subtask concise but actionable."""

        response = self.model.generate_content(prompt)
        return response.text
    
    async def rewrite_task(self, title: str, description: str) -> str:
        """Rewrite a task more clearly."""
        prompt = f"""You are a helpful task management assistant. Rewrite the following task to be clearer and more actionable.

Current Title: {title}
Current Description: {description}

Provide:
1. A clearer, more specific title (keep it under 50 characters if possible)
2. A improved description that provides more clarity (2-3 sentences max)

Format your response as:
**New Title:** [your rewritten title]

**Improved Description:** [your improved description]"""

        response = self.model.generate_content(prompt)
        return response.text
    
    async def estimate_time(self, title: str, description: str) -> str:
        """Estimate time to complete a task."""
        prompt = f"""You are a helpful task management assistant. Estimate how long the following task would take to complete.

Task Title: {title}
Task Description: {description}

Consider:
- Complexity of the task
- Any research or preparation needed
- Potential blockers or dependencies

Provide a realistic time estimate in a human-readable format (e.g., "30 minutes", "2-3 hours", "1-2 days"). Also briefly explain your reasoning in 1-2 sentences."""

        response = self.model.generate_content(prompt)
        return response.text
