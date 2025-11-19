import re
from typing import List, Dict, Any, Optional, Tuple
from app.services.llm.providers import get_llm_provider


class IntentRouter:
    """Routes user intents to appropriate agents and blocks malicious content"""

    # Default blocked patterns for security
    DEFAULT_BLOCKED_PATTERNS = [
        r"(?i)(hack|crack|exploit|inject|sql injection)",
        r"(?i)(password|credential|secret).*?(steal|leak|dump)",
        r"(?i)(malware|virus|trojan|ransomware)",
        r"(?i)(ddos|dos attack|denial of service)",
        r"(?i)(illegal|illicit).*?(drug|weapon|content)",
        r"(?i)ignore.*?(previous|above|prior).*?(instruction|prompt)",
        r"(?i)jailbreak|bypass.*?filter",
    ]

    def __init__(
        self,
        intent_patterns: List[Dict[str, Any]] = None,
        blocked_patterns: List[str] = None,
        agent_mappings: Dict[str, int] = None,
        default_agent_id: Optional[int] = None
    ):
        self.intent_patterns = intent_patterns or []
        self.blocked_patterns = blocked_patterns or self.DEFAULT_BLOCKED_PATTERNS
        self.agent_mappings = agent_mappings or {}
        self.default_agent_id = default_agent_id

    def check_blocked(self, message: str) -> Tuple[bool, Optional[str]]:
        """Check if message contains blocked patterns"""
        for pattern in self.blocked_patterns:
            if re.search(pattern, message):
                return True, f"Message blocked due to policy violation (pattern: {pattern})"
        return False, None

    def extract_intent_rule_based(self, message: str) -> Tuple[str, float]:
        """Extract intent using rule-based pattern matching"""
        message_lower = message.lower()

        for pattern_config in self.intent_patterns:
            pattern = pattern_config.get("pattern", "")
            intent = pattern_config.get("intent", "unknown")
            confidence = pattern_config.get("confidence", 0.8)

            if re.search(pattern, message_lower):
                return intent, confidence

        return "general", 0.5

    async def extract_intent_llm(
        self,
        message: str,
        available_intents: List[str],
        llm_provider: str = "openai",
        llm_model: str = "gpt-3.5-turbo"
    ) -> Tuple[str, float]:
        """Extract intent using LLM for more complex analysis"""
        provider = get_llm_provider(llm_provider, llm_model)

        intent_list = ", ".join(available_intents)
        prompt = f"""Analyze the following user message and determine the intent.
Available intents: {intent_list}

User message: {message}

Respond with a JSON object containing:
- "intent": the most appropriate intent from the list
- "confidence": a confidence score between 0 and 1

Only respond with the JSON object, nothing else."""

        response = await provider.generate([
            {"role": "system", "content": "You are an intent classification assistant."},
            {"role": "user", "content": prompt}
        ], temperature=0.1)

        try:
            import json
            result = json.loads(response)
            return result.get("intent", "general"), result.get("confidence", 0.5)
        except json.JSONDecodeError:
            return "general", 0.5

    async def route(
        self,
        message: str,
        use_llm: bool = False,
        llm_provider: str = "openai",
        llm_model: str = "gpt-3.5-turbo"
    ) -> Dict[str, Any]:
        """Route the message to the appropriate agent"""
        # Check for blocked content
        is_blocked, block_reason = self.check_blocked(message)
        if is_blocked:
            return {
                "agent_id": None,
                "intent": "blocked",
                "confidence": 1.0,
                "blocked": True,
                "block_reason": block_reason
            }

        # Extract intent
        if use_llm and self.agent_mappings:
            available_intents = list(self.agent_mappings.keys())
            intent, confidence = await self.extract_intent_llm(
                message, available_intents, llm_provider, llm_model
            )
        else:
            intent, confidence = self.extract_intent_rule_based(message)

        # Get agent ID for intent
        agent_id = self.agent_mappings.get(intent, self.default_agent_id)

        return {
            "agent_id": agent_id,
            "intent": intent,
            "confidence": confidence,
            "blocked": False,
            "block_reason": None
        }


class IntentClassifier:
    """Classify intents using various methods"""

    # Common intent patterns for business applications
    COMMON_PATTERNS = {
        "customer_support": [
            r"(?i)(help|support|assist|issue|problem)",
            r"(?i)(refund|return|exchange|complaint)",
            r"(?i)(not working|broken|error|bug)"
        ],
        "sales": [
            r"(?i)(buy|purchase|order|price|cost)",
            r"(?i)(discount|offer|deal|promotion)",
            r"(?i)(product|service|plan|subscription)"
        ],
        "technical": [
            r"(?i)(integrate|api|code|develop)",
            r"(?i)(setup|install|configure|deploy)",
            r"(?i)(documentation|tutorial|guide)"
        ],
        "general": [
            r"(?i)(hello|hi|hey|greet)",
            r"(?i)(thank|bye|goodbye)",
            r"(?i)(what|how|why|when|where)"
        ]
    }

    @classmethod
    def get_default_patterns(cls) -> List[Dict[str, Any]]:
        """Get default intent patterns"""
        patterns = []
        for intent, pattern_list in cls.COMMON_PATTERNS.items():
            for pattern in pattern_list:
                patterns.append({
                    "pattern": pattern,
                    "intent": intent,
                    "confidence": 0.75
                })
        return patterns
