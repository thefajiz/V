import os
import faiss
import numpy as np
import pickle
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Any

# --- Configuration (Should match build_vector_store.py) ---
VECTOR_STORE_DIR = "./vector_store" # Relative path from backend root
INDEX_FILE = os.path.join(VECTOR_STORE_DIR, "faiss_index.bin")
MAPPING_FILE = os.path.join(VECTOR_STORE_DIR, "index_mapping.pkl")
MODEL_NAME = 'all-MiniLM-L6-v2'

# --- Load Resources on Startup ---
print("Loading RAG resources...")

if not os.path.exists(INDEX_FILE) or not os.path.exists(MAPPING_FILE):
    print("ERROR: FAISS index or mapping file not found. Please run build_vector_store.py first.")
    # Handle this appropriately - maybe raise an exception or disable RAG
    faiss_index = None
    index_to_doc = None
    embedding_model = None
else:
    try:
        print(f"Loading FAISS index from: {INDEX_FILE}")
        faiss_index = faiss.read_index(INDEX_FILE)
        print(f"FAISS index loaded. Total vectors: {faiss_index.ntotal}")

        print(f"Loading index mapping from: {MAPPING_FILE}")
        with open(MAPPING_FILE, 'rb') as f:
            index_to_doc = pickle.load(f)
        print("Index mapping loaded.")

        print(f"Loading sentence transformer model: {MODEL_NAME}")
        embedding_model = SentenceTransformer(MODEL_NAME)
        print("Embedding model loaded.")

    except Exception as e:
        print(f"Error loading RAG resources: {e}")
        faiss_index = None
        index_to_doc = None
        embedding_model = None

print("RAG resources loading complete.")

# --- Search Function ---
def search_knowledge_base(query: str, k: int = 3) -> List[Dict[str, Any]]:
    """Searches the vector store for relevant documents."""
    if faiss_index is None or embedding_model is None or index_to_doc is None:
        print("RAG resources not loaded. Skipping search.")
        return []

    try:
        print(f"Searching knowledge base for query: '{query[:50]}...'")
        # 1. Embed the query
        query_embedding = embedding_model.encode([query])
        query_embedding = np.array(query_embedding).astype('float32')

        # 2. Search FAISS index
        distances, indices = faiss_index.search(query_embedding, k)

        # 3. Retrieve results using the mapping
        results = []
        if indices.size > 0:
            for i, idx in enumerate(indices[0]):
                if idx != -1: # FAISS returns -1 if less than k results are found
                    doc_info = index_to_doc.get(idx)
                    if doc_info:
                        results.append({
                            "filename": doc_info.get("filename"),
                            "content": doc_info.get("content"),
                            "distance": distances[0][i]
                        })
                        print(f"  Found relevant doc (Index {idx}): {doc_info.get('filename')} (Distance: {distances[0][i]:.4f})")
                    else:
                        print(f"Warning: Index {idx} not found in mapping file.")
            # Sort results by distance (optional, FAISS usually returns sorted)
            # results.sort(key=lambda x: x['distance']) 
        else:
             print("No relevant documents found in knowledge base.")

        return results

    except Exception as e:
        print(f"Error during knowledge base search for query '{query}': {e}")
        return [] 