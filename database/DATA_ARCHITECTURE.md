# Data Architecture: Sales Objection Engine 🧠

This document outlines the structured data model for the objection database.
We convert 125 Markdown files into a unified JSON database (`objections.json`) to power two distinct applications.

---

## 🏗️ Architecture: The "Twin-View" Model

Our goal is to serve **Real-Time Calls** (Speed) and **Deep Training** (Depth) from a single source.

### 1. The Strategy
- **Source of Truth:** 125 Markdown Files (Easy to edit for Humans/Content Team).
- **Middleware:** Python Converter (`structure_generator.py`).
- **Frontend Data:** `objections.json` (Structured, Tagged, Clean).

### 2. The JSON Schema Design

Each objection will follow this schema:

```json
{
  "id": "P001",
  "batch": 1,
  "category": "Price & ROI",
  "title": "Zu teuer",
  "metadata": {
    "frequency": 5, // 1-5 Stars
    "source": "Praxisrelevant #40",
    "disg_profile": { "primary": "G", "secondary": "D" }
  },
  "content": {
    "psychology_summary": "Customer doesn't see ROI yet.", // Extracted from MD
    "critical_mistake": "Defending the price immediately.", // Extracted from MD
    "social_proof_story": "Client X saved 20%..." // Extracted from MD
  },
  "disg_matrix": {
    "D": {"trigger": "Zu teuer. Punkt.", "intent": "Negotiation", "tone": "Direct"},
    "I": {"trigger": "Puh, teuer...", "intent": "Budget worry", "tone": "Emotional"},
    "S": {"trigger": "Über Budget...", "intent": "Safety", "tone": "Cautious"},
    "G": {"trigger": "ROI calculation...", "intent": "Logic", "tone": "Analytical"}
  },
  "framework_steps": [
    {"step": 1, "name": "Validation", "text": "I understand, quality has its price."},
    {"step": 2, "name": "Reframing", "text": "..."},
    {"step": 6, "name": "Commitment", "text": "If ROI is positive, do we have a deal?"}
  ],
  "tags": ["money", "budget", "c-level"] // Auto-generated based on content analysis
}
```

### 3. Usage Scenarios

#### 🚀 Live Call Assistant (Real-Time)
- **Filters:** By `category` or `disg_matrix` (e.g. "Customer is Type D").
- **Display:** Shows `framework_steps[0]` (Validation) + `framework_steps[5]` (Commitment).
- **Goal:** Instant de-escalation. No scrolling.

#### 🎓 Training Simulator (Deep Dive)
- **Filters:** By `frequency` (Start with 5-Star objections).
- **Display:** Shows `content.psychology_summary` + all `framework_steps` + `social_proof_story`.
- **Goal:** Learning the "Why" and the full script.

This architecture ensures consistency across both platforms while optimizing for their specific user needs.
