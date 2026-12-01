from app.nlp import detect_language, normalize, similarity

def test_detects_hindi_and_english():
    assert detect_language("सड़क पर पानी भर गया") == "hi"
    assert detect_language("Street light is not working") == "en"

def test_normalization_keeps_devanagari_and_latin_tokens():
    assert normalize("Road सड़क issue!") == "road सड़क issue"

def test_similarity_identical_text_is_one():
    assert similarity("water supply problem", "water supply problem") == 1.0

def test_similarity_empty_text_is_zero():
    assert similarity("", "some complaint") == 0.0
