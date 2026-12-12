# GAIA · αναπαραγωγή μετατροπών / rebuilding model graphs

Δεν απαιτείται για την εγκατάσταση. Διατηρήστε τα μεγάλα αρχικά βάρη και τα εργαλεία εκτός δημόσιας ρίζας. Χρησιμοποιήθηκε Python 3.12 με numpy και onnx 1.23.2. Πηγές και άδειες στο docs/GAIA-MODELS.md.

Optional offline preprocessing for developers. The supplied models are ready to use. Work outside the web root with Python 3.12, numpy and onnx 1.23.2. See docs/GAIA-MODELS.md for provenance. Use a disposable workspace containing lab/ and dev/src/gaia/neural/.

1. Place el_GR-rapunzelina-medium.onnx and its JSON file in lab/ as gr.onnx and gr.onnx.json. Run merge.py from the workspace. Its two outputs are written into dev/src/gaia/neural/.
2. Place the Kokoro ONNX conversion's onnx/model_quantized.onnx and tokenizer.json directly in lab/. Run patch_model.py with lab/ as working directory. Copy score.onnx and tokens.json to dev/src/gaia/neural/. Keep the original .bin style vectors, licenses and runtime files.
3. If models change, validate phoneme maps, the graph input names and dimensions, audio and memory behaviour. Regenerate checksums. No conversion or inference runs on the PHP host.
