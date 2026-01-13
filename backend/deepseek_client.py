"""
DeepSeek LLM Client for section selection and QA
"""
from openai import AsyncOpenAI
from typing import List, Dict, AsyncGenerator
import json


class DeepSeekClient:
    """DeepSeek API Client using OpenAI SDK"""

    def __init__(self, api_key: str):
        self.client = AsyncOpenAI(
            api_key=api_key,
            base_url="https://api.deepseek.com"
        )
        self.model = "deepseek-chat"

    async def select_relevant_sections(
        self,
        question: str,
        sections: List[Dict[str, str]]
    ) -> List[int]:
        """
        Select relevant sections for a given question.
        Returns a list of indices of relevant sections.

        Args:
            question: User's question
            sections: List of sections with 'title' and 'content'

        Returns:
            List of section indices (0-based)
        """
        sections_text = "\n\n".join([
            f"Section {i}: {section['title']}\n{section['content'][:500]}..."
            for i, section in enumerate(sections)
        ])

        prompt = f"""Given the following question and paper sections, identify which sections are relevant to answer the question.
Output ONLY a JSON array of section indices (0-based integers), nothing else.

Question: {question}

Sections:
{sections_text}

Output format: [0, 2, 5]
"""

        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant that identifies relevant paper sections. Output only valid JSON arrays."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            stream=False
        )

        result_text = response.choices[0].message.content.strip()

        # Parse JSON result
        try:
            # Try to extract JSON array from response
            if '[' in result_text and ']' in result_text:
                start = result_text.index('[')
                end = result_text.rindex(']') + 1
                json_str = result_text[start:end]
                indices = json.loads(json_str)

                # Validate indices
                valid_indices = [
                    idx for idx in indices
                    if isinstance(idx, int) and 0 <= idx < len(sections)
                ]
                return valid_indices
            else:
                return []
        except (json.JSONDecodeError, ValueError):
            return []

    async def answer_question_stream(
        self,
        question: str,
        selected_sections: List[Dict[str, str]]
    ) -> AsyncGenerator[str, None]:
        """
        Answer question based on selected sections with streaming response.

        Args:
            question: User's question
            selected_sections: List of relevant sections

        Yields:
            Chunks of the answer
        """
        context = "\n\n".join([
            f"## {section['title']}\n{section['content']}"
            for section in selected_sections
        ])

        prompt = f"""Based on the following sections from a research paper, answer the question comprehensively.

Paper Sections:
{context}

Question: {question}

Provide a detailed answer based on the given sections. If the sections don't contain enough information, say so.
"""

        stream = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant that answers questions about research papers based on provided sections."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            stream=True
        )

        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content
