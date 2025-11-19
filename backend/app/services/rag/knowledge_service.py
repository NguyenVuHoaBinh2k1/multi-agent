import os
from typing import List, Dict, Any, Optional
from app.core.config import settings


class KnowledgeService:
    """Service for managing knowledge bases and RAG operations"""

    def __init__(self, persist_directory: str = None):
        self.persist_directory = persist_directory or settings.CHROMA_PERSIST_DIR
        self._client = None
        self._embedding_function = None

    def _get_client(self):
        """Lazy load ChromaDB client"""
        if self._client is None:
            try:
                import chromadb
                from chromadb.config import Settings

                self._client = chromadb.Client(Settings(
                    chroma_db_impl="duckdb+parquet",
                    persist_directory=self.persist_directory,
                    anonymized_telemetry=False
                ))
            except ImportError:
                # Fallback for newer chromadb versions
                import chromadb
                self._client = chromadb.PersistentClient(path=self.persist_directory)
        return self._client

    def _get_embedding_function(self):
        """Lazy load embedding function"""
        if self._embedding_function is None:
            try:
                from chromadb.utils import embedding_functions
                self._embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(
                    model_name=settings.EMBEDDING_MODEL
                )
            except Exception:
                # Fallback to default
                self._embedding_function = None
        return self._embedding_function

    def create_collection(self, collection_name: str, metadata: Dict[str, Any] = None) -> str:
        """Create a new collection for storing documents"""
        client = self._get_client()
        embedding_fn = self._get_embedding_function()

        collection = client.get_or_create_collection(
            name=collection_name,
            embedding_function=embedding_fn,
            metadata=metadata or {}
        )
        return collection_name

    def add_documents(
        self,
        collection_name: str,
        documents: List[str],
        metadatas: List[Dict[str, Any]] = None,
        ids: List[str] = None
    ) -> int:
        """Add documents to a collection"""
        client = self._get_client()
        embedding_fn = self._get_embedding_function()

        collection = client.get_collection(
            name=collection_name,
            embedding_function=embedding_fn
        )

        # Generate IDs if not provided
        if ids is None:
            import uuid
            ids = [str(uuid.uuid4()) for _ in documents]

        # Generate empty metadatas if not provided
        if metadatas is None:
            metadatas = [{} for _ in documents]

        collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )

        return len(documents)

    def query(
        self,
        collection_name: str,
        query_text: str,
        n_results: int = 5,
        where: Dict[str, Any] = None
    ) -> List[Dict[str, Any]]:
        """Query the collection for similar documents"""
        client = self._get_client()
        embedding_fn = self._get_embedding_function()

        collection = client.get_collection(
            name=collection_name,
            embedding_function=embedding_fn
        )

        results = collection.query(
            query_texts=[query_text],
            n_results=n_results,
            where=where
        )

        # Format results
        formatted_results = []
        if results and results['documents']:
            for i, doc in enumerate(results['documents'][0]):
                formatted_results.append({
                    "document": doc,
                    "metadata": results['metadatas'][0][i] if results['metadatas'] else {},
                    "distance": results['distances'][0][i] if results['distances'] else None,
                    "id": results['ids'][0][i] if results['ids'] else None
                })

        return formatted_results

    def delete_collection(self, collection_name: str) -> bool:
        """Delete a collection"""
        client = self._get_client()
        try:
            client.delete_collection(name=collection_name)
            return True
        except Exception:
            return False

    def list_collections(self) -> List[str]:
        """List all collections"""
        client = self._get_client()
        collections = client.list_collections()
        return [c.name for c in collections]

    def get_collection_count(self, collection_name: str) -> int:
        """Get document count in collection"""
        client = self._get_client()
        embedding_fn = self._get_embedding_function()

        try:
            collection = client.get_collection(
                name=collection_name,
                embedding_function=embedding_fn
            )
            return collection.count()
        except Exception:
            return 0


class RAGPipeline:
    """Pipeline for Retrieval Augmented Generation"""

    def __init__(self, knowledge_service: KnowledgeService = None):
        self.knowledge_service = knowledge_service or KnowledgeService()

    def build_context(
        self,
        query: str,
        collection_name: str,
        n_results: int = 3,
        max_context_length: int = 2000
    ) -> str:
        """Build context from retrieved documents"""
        results = self.knowledge_service.query(
            collection_name=collection_name,
            query_text=query,
            n_results=n_results
        )

        if not results:
            return ""

        context_parts = []
        total_length = 0

        for result in results:
            doc = result["document"]
            if total_length + len(doc) > max_context_length:
                break
            context_parts.append(doc)
            total_length += len(doc)

        return "\n\n".join(context_parts)

    def augment_prompt(
        self,
        user_message: str,
        system_prompt: str,
        collection_name: str,
        n_results: int = 3
    ) -> List[Dict[str, str]]:
        """Augment the prompt with retrieved context"""
        context = self.build_context(user_message, collection_name, n_results)

        if context:
            augmented_system = f"""{system_prompt}

Use the following context to help answer the user's question:

{context}

---

If the context doesn't contain relevant information, you can still answer based on your knowledge, but mention that the specific information wasn't found in the knowledge base."""
        else:
            augmented_system = system_prompt

        return [
            {"role": "system", "content": augmented_system},
            {"role": "user", "content": user_message}
        ]
