"""
TextIN OCR Client for PDF parsing
"""
import httpx
import json
import time
from typing import Optional, Dict, Any


class OCRClient:
    """TextIN OCR API Client"""

    def __init__(self, app_id: str, secret_code: str):
        self.app_id = app_id
        self.secret_code = secret_code
        self.base_url = "https://api.textin.com"

    async def parse_pdf_from_url(self, pdf_url: str) -> Dict[str, Any]:
        """Parse PDF from URL using TextIN API"""
        async with httpx.AsyncClient(timeout=300.0) as client:
            # Submit PDF for parsing
            headers = {
                "x-ti-app-id": self.app_id,
                "x-ti-secret-code": self.secret_code,
                "Content-Type": "text/plain"
            }

            # Set URL parameters (same as textin_example.py)
            params = {
                "dpi": "144",
                "get_image": "objects",
                "markdown_details": "1",
                "page_count": "10",
                "parse_mode": "auto",
                "table_flavor": "html"
            }

            # Send URL as plain text body (not JSON)
            response = await client.post(
                f"{self.base_url}/ai/service/v1/pdf_to_markdown",
                params=params,
                headers=headers,
                content=pdf_url.encode("utf-8")
            )

            if response.status_code != 200:
                raise Exception(f"TextIN API Error: {response.status_code} - {response.text}")

            result = response.json()

            # Check if we need to poll for results
            if result.get("code") == 200:
                return result.get("result", {})
            else:
                raise Exception(f"TextIN parsing failed: {result.get('message', 'Unknown error')}")

    async def parse_pdf_from_file(self, file_content: bytes, filename: str) -> Dict[str, Any]:
        """Parse PDF from uploaded file using TextIN API"""
        async with httpx.AsyncClient(timeout=300.0) as client:
            headers = {
                "x-ti-app-id": self.app_id,
                "x-ti-secret-code": self.secret_code
            }

            files = {
                'file': (filename, file_content, 'application/pdf')
            }

            response = await client.post(
                f"{self.base_url}/ai/service/v1/pdf_to_markdown",
                headers=headers,
                files=files
            )

            if response.status_code != 200:
                raise Exception(f"TextIN API Error: {response.status_code} - {response.text}")

            result = response.json()

            if result.get("code") == 200:
                return result.get("result", {})
            else:
                raise Exception(f"TextIN parsing failed: {result.get('message', 'Unknown error')}")
