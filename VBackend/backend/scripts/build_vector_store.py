import os
import faiss
import numpy as np
import pickle
from sentence_transformers import SentenceTransformer
import time

# --- Configuration ---
KNOWLEDGE_BASE_DIR = "../knowledge_base" # Relative path from scripts folder
VECTOR_STORE_DIR = "../vector_store"
INDEX_FILE = os.path.join(VECTOR_STORE_DIR, "faiss_index.bin")
MAPPING_FILE = os.path.join(VECTOR_STORE_DIR, "index_mapping.pkl")
MODEL_NAME = 'all-MiniLM-L6-v2' # A good default sentence transformer

# --- Helper Functions ---
def load_documents(directory):
    """Loads text documents from a directory."""
    documents = []
    filenames = []
    for filename in os.listdir(directory):
        if filename.endswith(".txt"):
            filepath = os.path.join(directory, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    # Read the whole file as one chunk for now
                    # Add chunking logic here if needed for larger files later
                    content = f.read()
                    documents.append(content)
                    filenames.append(filename)
                    print(f"Loaded: {filename}")
            except Exception as e:
                print(f"Error reading {filepath}: {e}")
    return documents, filenames

# --- Main Script Logic ---
if __name__ == "__main__":
    print("Starting vector store build...")

    # Ensure vector store directory exists
    if not os.path.exists(VECTOR_STORE_DIR):
        os.makedirs(VECTOR_STORE_DIR)
        print(f"Created directory: {VECTOR_STORE_DIR}")

    # 1. Load Documents
    print(f"Loading documents from: {KNOWLEDGE_BASE_DIR}")
    docs, doc_filenames = load_documents(KNOWLEDGE_BASE_DIR)
    if not docs:
        print("No documents found. Exiting.")
        exit()
    print(f"Loaded {len(docs)} documents.")

    # 2. Load Sentence Transformer Model
    print(f"Loading sentence transformer model: {MODEL_NAME}")
    start_time = time.time()
    model = SentenceTransformer(MODEL_NAME)
    print(f"Model loaded in {time.time() - start_time:.2f} seconds.")

    # 3. Generate Embeddings
    print("Generating embeddings...")
    start_time = time.time()
    embeddings = model.encode(docs, show_progress_bar=True)
    print(f"Embeddings generated in {time.time() - start_time:.2f} seconds.")

    # Ensure embeddings are float32, as required by FAISS
    embeddings = np.array(embeddings).astype('float32')

    # 4. Build FAISS Index
    dimension = embeddings.shape[1] # Get embedding dimension from the model
    print(f"Building FAISS index with dimension {dimension}...")
    index = faiss.IndexFlatL2(dimension) # Using simple L2 distance index
    index.add(embeddings)
    print(f"FAISS index built. Total vectors: {index.ntotal}")

    # 5. Save Index and Mapping
    print(f"Saving FAISS index to: {INDEX_FILE}")
    faiss.write_index(index, INDEX_FILE)

    # Create mapping from index position to document content/filename
    # This helps retrieve the actual text after finding similar vectors
    index_to_doc = {i: {"filename": doc_filenames[i], "content": docs[i]} for i in range(len(docs))}

    print(f"Saving index mapping to: {MAPPING_FILE}")
    with open(MAPPING_FILE, 'wb') as f:
        pickle.dump(index_to_doc, f)

    print("Vector store build complete!") 