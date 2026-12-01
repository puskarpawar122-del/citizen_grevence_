# Model Evaluation Report

## Current model
The prototype uses deterministic lexical tokenization and cosine similarity over token counts. Hindi text is retained as Devanagari tokens; English words are retained as Latin tokens. There is no trained ML model in this scaffold.

## Evaluation status
**NOT TESTED / NOT VALIDATED.** No labelled corpus or ground-truth duplicate/root-cause annotations were supplied.

## Required evaluation
- Build a consented, de-identified, representative Hindi/English evaluation set.
- Split by time and geography to reduce leakage.
- Measure duplicate candidate precision@k, recall, F1, false-positive rate, and calibration.
- Report results separately by language, script, category, and district.
- Have domain experts assess root-cause cluster coherence and stability.
- Test code-mixed Hindi-English, spelling variation, transliteration, short complaints, and noisy text.
- Document model version, dataset lineage, annotation protocol, limitations, and drift monitoring.

## Safeguard
A match is only a review candidate. The system must never automatically reject a complaint or trigger penalties.
