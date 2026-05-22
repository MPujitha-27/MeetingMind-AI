"""
NLP Pipeline for Meeting Minutes Extraction
============================================
Layers (each gracefully degrades if a library is absent):
  1. Summarization  – HuggingFace transformers (facebook/bart-large-cnn)
                      fallback: simple extractive summary via sentence scoring
  2. NER / Persons  – spaCy en_core_web_sm  →  fallback: regex patterns
  3. Date parsing   – dateparser
  4. Priority       – keyword heuristics
  5. Events         – regex patterns for follow-up / review meetings
"""

import re
import logging
from typing import Optional
import dateparser

logger = logging.getLogger(__name__)

# ─────────────────────────── lazy-loaded models ────────────────────────────

_summarizer = None
_nlp        = None


def _get_summarizer():
    global _summarizer
    if _summarizer is None:
        try:
            from transformers import pipeline
            logger.info("Loading BART summarization model…")
            _summarizer = pipeline(
                "summarization",
                model="facebook/bart-large-cnn",
                device=-1,           # CPU
                framework="pt",
            )
            logger.info("Summarizer ready.")
        except Exception as e:
            logger.warning(f"Summarizer unavailable ({e}); will use extractive fallback.")
            _summarizer = "fallback"
    return _summarizer


def _get_nlp():
    global _nlp
    if _nlp is None:
        try:
            import spacy
            try:
                _nlp = spacy.load("en_core_web_sm")
            except OSError:
                from spacy.cli import download
                download("en_core_web_sm")
                _nlp = spacy.load("en_core_web_sm")
        except Exception as e:
            logger.warning(f"spaCy unavailable ({e}); using regex NER.")
            _nlp = "fallback"
    return _nlp


# ─────────────────────────── Summarization ─────────────────────────────────

def _extractive_summary(text: str, max_sentences: int = 4) -> str:
    """Simple extractive summary: score sentences by keyword density."""
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    if len(sentences) <= max_sentences:
        return text.strip()

    keywords = re.findall(r'\b[A-Z][a-z]+\b|\b(?:will|must|should|need|review|report|feedback|meeting|decision|agreed|action|deadline|project|budget|client)\b', text, re.IGNORECASE)
    kw_set = {w.lower() for w in keywords}

    def score(sent):
        words = sent.lower().split()
        return sum(1 for w in words if w in kw_set) / max(len(words), 1)

    ranked = sorted(sentences, key=score, reverse=True)[:max_sentences]
    # Restore original order
    ordered = [s for s in sentences if s in ranked]
    return " ".join(ordered)


def _clean_transcript_for_summary(text: str) -> str:
    cleaned = re.sub(r'(?m)^\s*[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*\s*:\s*', '', text)
    return cleaned.strip()


def generate_summary(transcript: str) -> str:
    cleaned = _clean_transcript_for_summary(transcript)
    summarizer = _get_summarizer()
    if summarizer == "fallback":
        return _extractive_summary(cleaned)

    # BART works best on ≤1024 tokens; chunk if needed
    max_input = 900
    words = cleaned.split()
    chunk  = " ".join(words[:max_input])

    try:
        result = summarizer(
            chunk,
            max_length=180,
            min_length=40,
            do_sample=False,
        )
        return result[0]["summary_text"]
    except Exception as e:
        logger.warning(f"Summarizer inference failed ({e}); using extractive.")
        return _extractive_summary(cleaned)


# ─────────────────────────── Person Extraction ─────────────────────────────

# Common action patterns: "<Person> will/should/must/to ..."
_PERSON_ACTION_RE = re.compile(
    r'\b([A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20})?)\s+'
    r'(?:will|should|must|needs? to|has to|is going to|is responsible for|to)\b',
    re.MULTILINE,
)

# Possessive: "<Person>'s task"
_PERSON_POSS_RE = re.compile(r'\b([A-Z][a-z]{1,20})\'s\b')

_STOP_WORDS = {
    "the", "this", "that", "these", "those", "there", "their", "they",
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
    "january", "february", "march", "april", "june", "july", "august",
    "september", "october", "november", "december",
    "next", "last", "today", "tomorrow", "yesterday",
    "please", "action", "item", "meeting", "project", "team", "review",
    "all", "each", "every", "some", "any", "with", "also", "then",
}

_INVALID_PERSON_NAMES = {
    "let", "let's", "lets", "ill", "i'll", "i’m", "im", "we're", "were",
    "weve", "dont", "don't", "cant", "can't", "its", "it's", "thats",
}


def extract_persons_spacy(text: str) -> list[str]:
    nlp = _get_nlp()
    if nlp == "fallback":
        return []
    doc = nlp(text)
    return [ent.text.strip() for ent in doc.ents if ent.label_ == "PERSON"]


def extract_persons_regex(text: str) -> list[str]:
    names = []
    for m in _PERSON_ACTION_RE.finditer(text):
        names.append(m.group(1))
    for m in _PERSON_POSS_RE.finditer(text):
        names.append(m.group(1))
    return names


def _is_valid_person(name: str) -> bool:
    cleaned = name.strip().lower()
    if len(cleaned) < 3:
        return False
    if cleaned in _INVALID_PERSON_NAMES or cleaned in _STOP_WORDS:
        return False
    if re.search(r"['’`\\-]", cleaned):
        return False
    return True


def resolve_person(sentence: str) -> Optional[str]:
    """Return first plausible person name from a sentence."""
    persons = extract_persons_spacy(sentence) or extract_persons_regex(sentence)
    for p in persons:
        if _is_valid_person(p):
            return p.strip()
    return None


# ─────────────────────────── Deadline Extraction ───────────────────────────

_DATE_RE = re.compile(
    r'\b('
    r'today|tonight|tomorrow|yesterday|'
    r'(?:next|this|coming|last)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|month)|'
    r'(?:on\s+)?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|'
    r'(?:by\s+)?(?:end\s+of\s+)?(?:the\s+)?(?:day|week|month)|'
    r'\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?|'
    r'(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|'
    r'jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)'
    r'\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?|'
    r'\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|'
    r'jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{4})?'
    r')\b',
    re.IGNORECASE,
)

_BEFORE_BY_RE = re.compile(
    r'\b(?:by|before|until|due|due\s+by|no\s+later\s+than)\s+([A-Za-z0-9 ,]+?)(?:\.|,|$)',
    re.IGNORECASE,
)


def extract_deadline(text: str) -> Optional[str]:
    # Try "by/before <date>" first
    m = _BEFORE_BY_RE.search(text)
    if m:
        candidate = m.group(1).strip()
        if _DATE_RE.search(candidate):
            return candidate

    # Plain date pattern
    m = _DATE_RE.search(text)
    return m.group(0).strip() if m else None


# ─────────────────────────── Priority Classification ───────────────────────

_HIGH_RE = re.compile(
    r'\b(urgent|asap|critical|immediately|high[\s-]priority|important|'
    r'must|emergency|right away|top priority|as soon as possible)\b',
    re.IGNORECASE,
)
_LOW_RE = re.compile(
    r'\b(low[\s-]priority|whenever|sometime|if possible|no rush|'
    r'eventually|optional|when you can|minor)\b',
    re.IGNORECASE,
)


def classify_priority(text: str) -> str:
    if _HIGH_RE.search(text):
        return "high"
    if _LOW_RE.search(text):
        return "low"
    # Deadlines today/tomorrow bump priority up
    deadline = extract_deadline(text)
    if deadline and re.search(r'\b(today|tonight|tomorrow)\b', deadline, re.IGNORECASE):
        return "high"
    return "medium"


# ─────────────────────────── Event Detection ───────────────────────────────

_EVENT_RE = re.compile(
    r'(?:'
    r'(?:next|follow[\s-]?up|review|check[\s-]?in|catch[\s-]?up|status)\s+'
    r'(?:meeting|call|sync|session|discussion|standup|stand-up)|'
    r'meeting\s+(?:on|at|scheduled|set\s+for)|'
    r'schedule[d]?\s+(?:a\s+)?(?:meeting|call|session|review)|'
    r'(?:we\s+(?:will|shall)\s+(?:meet|reconvene|sync))'
    r')',
    re.IGNORECASE,
)


def _clean_sentence(sentence: str) -> str:
    sentence = re.sub(r'(?m)^\s*[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*\s*:\s*', '', sentence)
    return sentence.strip().rstrip(".")


def _is_event_sentence(sentence: str) -> bool:
    return bool(_EVENT_RE.search(sentence)) or bool(re.search(r'\b(?:meeting|review|demo|call|schedule|appointment|follow[- ]?up)\b', sentence, re.IGNORECASE))


def extract_events(transcript: str) -> list[dict]:
    events = []
    sentences = split_sentences(transcript)
    for sent in sentences:
        if not _is_event_sentence(sent):
            continue
        cleaned = _clean_sentence(sent)
        date_str = extract_deadline(cleaned)
        events.append({
            "description": cleaned,
            "date_str": date_str,
        })
    return events


# ─────────────────────────── Action Item Extraction ────────────────────────

# Patterns that signal an action item sentence
_ACTION_RE = re.compile(
    r'\b('
    r'will|should|must|needs? to|has to|is going to|is responsible for|'
    r'please|kindly|action item|to[\s-]do|deliverable|take care of|handle|'
    r'follow\s*up|follow\s*through|ensure|confirm|prepare|submit|send|'
    r'review|update|share|collect|coordinate|schedule|book|arrange|'
    r'complete|finish|draft|write|present|report|check|verify'
    r')\b',
    re.IGNORECASE,
)

# Sentences that are clearly events, not tasks
_EVENT_SIGNAL_RE = re.compile(
    r'\b(meeting|conference|call|session|sync|demo|appointment|follow[- ]?up|review|schedule)\b',
    re.IGNORECASE,
)


def split_sentences(text: str) -> list[str]:
    # Split on sentence-ending punctuation; also split on semicolons & newlines
    sents = re.split(r'(?<=[.!?])\s+|\n+|;\s*', text)
    return [s.strip() for s in sents if len(s.strip()) > 8]


def _clean_action_text(sentence: str) -> str:
    cleaned = re.sub(r'(?m)^\s*[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*\s*:\s*', '', sentence)
    cleaned = re.sub(
        r"^(?:please\s+|kindly\s+|let[’'`]?s\s+|let us\s+|i(?:\s+will|\s+need(?:\s+to)?|\s+must|\s+should|\s+am(?:\s+going\s+to)?|\s+have\s+to|'ll)|you\s+should\s+|you\s+must\s+|we(?:\s+need(?:\s+to)?|\s+should|\s+must)\s+)",
        '',
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(r'^[\s\-:,;]+', '', cleaned).strip().rstrip('.').strip()
    if cleaned:
        cleaned = cleaned[0].upper() + cleaned[1:]
    return cleaned


def extract_action_items(transcript: str) -> list[dict]:
    sentences = split_sentences(transcript)
    items = []
    seen = set()

    for sent in sentences:
        if _is_event_sentence(sent):
            continue
        if not _ACTION_RE.search(sent):
            continue

        action = _clean_action_text(sent)
        if not action:
            continue

        deadline = extract_deadline(sent)
        key = (action.lower(), deadline or "")
        if key in seen:
            continue
        seen.add(key)

        person = resolve_person(sent)
        priority = classify_priority(sent)

        items.append({
            "action":   action,
            "person":   person,
            "deadline": deadline,
            "priority": priority,
        })

    return items


# ─────────────────────────── Main pipeline ─────────────────────────────────

def analyze_transcript(transcript: str) -> dict:
    """
    Full pipeline:
      transcript → { summary, tasks, events }
    """
    summary = generate_summary(transcript)
    tasks   = extract_action_items(transcript)
    events  = extract_events(transcript)

    return {
        "summary": summary,
        "tasks":   tasks,
        "events":  events,
    }
