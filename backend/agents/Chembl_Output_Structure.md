# ChEMBL Agent Response Structure

## Overview
The ChEMBL agent returns a structured response containing drug repurposing analysis with complete pharmacological profiles. The response follows this hierarchical structure:

## Root Level Response Structure

| Field | Type | Description |
|-------|------|-------------|
| `drugs` | Array | Array of drug profile objects |
| `total_count` | Number | Total number of drug profiles returned |
| `timestamp` | String | ISO timestamp of when the analysis was completed |
| `summary` | String | Human-readable summary of the results |

## Drug Profile Structure (`drugs[]`)

Each drug in the `drugs` array has the following structure:

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `chembl_id` | String | ChEMBL molecule identifier | `"CHEMBL25"` |
| `name` | String | Preferred drug name | `"ASPIRIN"` |
| `phase` | Number | Maximum clinical development phase | `4.0` |
| `properties` | Object | Physicochemical properties | See below |
| `on_label_indications` | Array | Approved therapeutic indications | See below |
| `mechanisms` | Array | Mechanism of action data | See below |
| `targets` | Array | Target and activity information | See below |
| `safety` | Object | Safety and warning information | See below |

## Properties Object Structure

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `mw` | Number | Molecular weight | `180.16` |
| `alogp` | Number | LogP (partition coefficient) | `1.31` |
| `num_ro5_violations` | Number | Rule of 5 violations | `0` |

## On-Label Indications Array (`on_label_indications[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `indication` | String | Disease or condition indication | `"Pain"` |
| `disease_area` | String | Therapeutic area | `"Cardiovascular"` |
| `max_phase_for_indication` | Number | Phase reached for this indication | `4` |
| `references` | Array | Supporting references | `["PubMed:12345"]` |

## Mechanisms Array (`mechanisms[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `target_chembl_id` | String | Target ChEMBL identifier | `"CHEMBL209"` |
| `action_type` | String | Type of pharmacological action | `"INHIBITOR"` |
| `mechanism_of_action` | String | Detailed MoA description | `"Cyclooxygenase inhibitor"` |
| `mechanism_comment` | String | Additional comments | `"Irreversible inhibition"` |

## Targets Array (`targets[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `target_chembl_id` | String | Target identifier | `"CHEMBL209"` |
| `name` | String | Target name | `"Prostaglandin G/H synthase 1"` |
| `organism` | String | Species | `"Homo sapiens"` |
| `class` | Array | Protein family classification | `["Enzyme", "Oxidoreductase"]` |
| `best_pchembl` | Number | Best potency (-log IC50/Ki) | `8.5` |
| `potencies` | Array | All potency measurements | See below |
| `assay_evidence_count` | Number | Number of assays | `15` |

## Potencies Array (`targets[].potencies[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `type` | String | Assay type | `"IC50"` |
| `value` | Number | Measured value | `3.16` |
| `units` | String | Units of measurement | `"nM"` |
| `pchembl` | Number | Negative log of potency | `8.5` |

## Safety Object Structure

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `warnings` | Array | Safety warnings and alerts | See below |
| `structural_alerts` | Array | Structural toxicity alerts | See below |
| `risk_tier` | String | Risk assessment level | `"low"`, `"medium"`, `"high"` |
| `alert_count` | Number | Number of structural alerts | `2` |
| `warning_count` | Number | Number of warnings | `1` |

## Warnings Array (`safety.warnings[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `warning_type` | String | Type of warning | `"Black Box Warning"` |
| `warning_description` | String | Warning text (fetched from URLs if needed) | `"WARNING: May cause serious cardiovascular events"` |
| `warning_refs` | Array | Reference sources | See below |

## Warning References Array (`safety.warnings[].warning_refs[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `ref_id` | String | Reference identifier | `"6236b0bc-82e9-4447-9a78-f57d94770269"` |
| `ref_type` | String | Reference source type | `"DailyMed"` |
| `ref_url` | String | Full URL to source | `"https://dailymed.nlm.nih.gov/..."` |

## Structural Alerts Array (`safety.structural_alerts[]`)

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `alert_name` | String | Alert description | `"Michael Acceptor"` |
| `smarts` | String | SMARTS pattern | `"[C]=[C]"` |
| `set_name` | String | Alert set/collection | `"PAINS"` |

## Complete Example Response

```json
{
  "drugs": [
    {
      "chembl_id": "CHEMBL25",
      "name": "ASPIRIN",
      "phase": 4.0,
      "properties": {
        "mw": 180.16,
        "alogp": 1.31,
        "num_ro5_violations": 0
      },
      "on_label_indications": [
        {
          "indication": "Pain",
          "disease_area": "Musculoskeletal",
          "max_phase_for_indication": 4,
          "references": ["FDA Label"]
        }
      ],
      "mechanisms": [
        {
          "target_chembl_id": "CHEMBL209",
          "action_type": "INHIBITOR",
          "mechanism_of_action": "Cyclooxygenase inhibitor",
          "mechanism_comment": "Irreversible acetylation"
        }
      ],
      "targets": [
        {
          "target_chembl_id": "CHEMBL209",
          "name": "Prostaglandin G/H synthase 1",
          "organism": "Homo sapiens",
          "class": ["Enzyme", "Oxidoreductase"],
          "best_pchembl": 8.5,
          "potencies": [
            {
              "type": "IC50",
              "value": 3.16,
              "units": "nM",
              "pchembl": 8.5
            }
          ],
          "assay_evidence_count": 15
        }
      ],
      "safety": {
        "warnings": [
          {
            "warning_type": "Black Box Warning",
            "warning_description": "WARNING: May cause serious cardiovascular events...",
            "warning_refs": [
              {
                "ref_id": "6236b0bc-82e9-4447-9a78-f57d94770269",
                "ref_type": "DailyMed",
                "ref_url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6236b0bc-82e9-4447-9a78-f57d94770269"
              }
            ]
          }
        ],
        "structural_alerts": [
          {
            "alert_name": "Michael Acceptor",
            "smarts": "[C]=[C]",
            "set_name": "PAINS"
          }
        ],
        "risk_tier": "high",
        "alert_count": 1,
        "warning_count": 1
      }
    }
  ],
  "total_count": 1,
  "timestamp": "2025-12-06T12:00:00.000Z",
  "summary": "Found 1 drug candidates with complete ChEMBL profiles"
}
```

## Data Flow Summary

1. **Query Analysis** → Drug name extraction
2. **Drug Search** → ChEMBL molecule lookup
3. **Mechanism Fetching** → MoA and indication data
4. **Target Analysis** → Pharmacology and activity data
5. **Safety Assessment** → Warnings and structural alerts
6. **Aggregation** → Unified drug profile structure

This structure provides comprehensive drug repurposing information suitable for downstream analysis, decision-making, and integration with other pharmacological data sources.</content>
<parameter name="filePath">/home/beast/Documents/Hackathons/Entropy/backend/CHEMBL_RESPONSE_STRUCTURE.md