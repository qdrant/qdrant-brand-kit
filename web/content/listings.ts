// Copy from the current qdrant.tech (read 2026-11-21), verbatim, for the listings and content sections: page
// headers (/blog/, /customers/, /integrations/), blog posts (/blog/), articles (/articles/) and courses (/course/),
// the integrations directory (/integrations/), events (/events/), the opening of a post
// (/blog/qdrant-1.20.x/), releases (the
// qdrant/qdrant GitHub releases) and the 404 page (/404). Where a passage was long, only its first full sentence is
// used, never a paraphrase. Inline code is marked with backticks and bold with **, as on the pages. Labels the site
// has no copy for (a result count, an empty state, a placeholder quote) are marked as placeholders where they're set.

import type { ReactNode } from "react"

import type { Link } from "./site"

// A block of long-form text, for the article and legal sections. Text can mark `code` and **bold**.
export type ProseBlock =
  | { type: "h2" | "h3"; id: string; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "code"; code: string; title?: string }
  | { type: "quote"; text: string; cite?: string }
  // A note: a callout with an optional list, like the upgrade notes in a release post (2026-11-26).
  | { type: "note"; text: string; items?: string[] }
  // A figure: its visual (a diagram from web/visuals, given by the page) or a placeholder; `alt` describes it.
  | { type: "figure"; id?: string; label?: string; caption?: string; alt?: string; visual?: ReactNode }

// ---------------------------------------------------------------------------------------------------------------
// Page headers

// /integrations/: the title, the line under it and its two links.
export const integrationsHeader = {
  title: "Integrations",
  description:
    "Connect Qdrant to the embedding models, AI frameworks, data pipelines, platforms, and observability tools you already use.",
  primary: { label: "Browse documentation", href: "/documentation/ecosystem/" } as Link,
  secondary: { label: "Request an integration", href: "#request-integration" } as Link,
}

// /blog/: the title, the page's description (its meta description) and the search field's text.
export const blogHeader = {
  title: "Qdrant Blog",
  description:
    "A place to learn how to become an expert traveler through vector space. Subscribe and we will update you on features and news.",
  search: { placeholder: "What are you Looking for?" },
}

// ---------------------------------------------------------------------------------------------------------------
// Blog posts (/blog/, page 1). The listing shows no categories, so posts have no tag. The featured post's excerpt is
// its page's description; the next three show no excerpt on the listing.

export type Post = {
  title: string
  href: string
  excerpt?: string
  tag?: string
  authors: string
  date: string
  // Its thumbnail: a JPG in web/assets/blog (blog thumbnails are the website's one raster image, 2026-11-26), or a
  // visual from web/visuals drawn in its place.
  image?: string
  visual?: ReactNode
}

export const blogFeatured = {
  title: "Features and News",
  featured: {
    title: "Qdrant 1.20 - Full-Text Search Improvements",
    href: "/blog/qdrant-1.20.x/",
    excerpt:
      "Version 1.20 of Qdrant brings BM25 scoring on full-text indexes, a code tokenizer, faster nested filters, 16-bit and 8-bit TurboQuant, and cluster security hardening.",
    authors: "Andrey Vasnetsov",
    date: "October 22, 2026",
  } as Post,
  posts: [
    { title: "UltraBERT Fits 32K Tokens in One Vector. RIP Chunking?", href: "/blog/ultrabert-embed/", authors: "Dylan Couzon, Anush", date: "October 19, 2026" },
    { title: "Reachy Remembers: Giving a Robot a Local Semantic Memory with Qdrant Edge", href: "/blog/reachy-robot-memory-qdrant-edge/", authors: "Sasha Denisov & Chadha Sridi", date: "October 14, 2026" },
    { title: "Perplexity's New Late-Interaction Models Meet Qdrant's 21x Vector Compression", href: "/blog/pplx-embed-v2/", authors: "Dylan Couzon, Anush", date: "October 13, 2026" },
  ] as Post[],
}

export const blogPosts: Post[] = [
  {
    title: "Does a Code-Tuned Embedding Model Pay Off? papr-embed-code-1 in Qdrant",
    href: "/blog/papr-embed-code/",
    excerpt: "papr-embed-code-1 in Qdrant: code retrieval against its Qwen3-Embedding base, 1-bit TurboQuant, BM25 with the code tokenizer, and 1M filtered snippets.",
    authors: "Dylan Couzon, Anush",
    date: "November 18, 2026",
  },
  {
    title: "How to Run an Embedding Model on Bare Metal",
    href: "/blog/embeddings-on-bare-metal/",
    excerpt: "A guide on how you can run a small static embedding model on an ESP32 chip with 16MB of flash memory using `no_std` Rust",
    authors: "Clelia Bertelli",
    date: "November 11, 2026",
  },
  {
    title: "Qdrant 1.20 Performance Mechanisms: New TurboQuant Datatypes and Per-Element Indexes",
    href: "/blog/qdrant-1.20-performance/",
    excerpt: "Measurements of Qdrant 1.20 performance: turbo8 and turbo16 match float32 recall at a quarter and half of the storage, and per-element indexes make nested filters up to 4 times faster.",
    authors: "Clelia Bertelli",
    date: "November 02, 2026",
  },
  {
    title: "Scalable PDF Retrieval with Cohere Embed 5 and Qdrant Asymmetric Quantization",
    href: "/blog/cohere-embed-5-qdrant/",
    excerpt: "Use Cohere embeddings for visual PDF retrieval in Qdrant. Compare ViDoRe results and combine small vectors in RAM with full vectors on disk.",
    authors: "Evgeniya Sukhodolskaya",
    date: "October 23, 2026",
  },
  {
    title: "How Poliscope Made All of Germany's Local Politics Searchable on One Server with Qdrant",
    href: "/blog/case-study-poliscope/",
    excerpt: "How Poliscope indexed about 4,800 German council portals into one self-hosted Qdrant collection of 130M points: hybrid search, tenant and prefix filtering, and TurboQuant on one bare-metal server, taking mean search time from 20 seconds to 0.87 seconds.",
    authors: "Daniel Azoulai",
    date: "October 15, 2026",
  },
  {
    title: "Jevjitsu: Or, How We Tried Generalized Classifiers on Everything",
    href: "/blog/jevjitsu/",
    excerpt: "We applied the Jev generalized classifier to reranking, query understanding, near-duplicate removal, and semantic chunking.",
    authors: "Andrei Cristea & Chadha Sridi",
    date: "October 08, 2026",
  },
]

// ---------------------------------------------------------------------------------------------------------------
// Resources: articles (/articles/) and courses (/course/)

export type Resource = {
  // What it is, in the tag: Article, Course.
  type: string
  // A Lucide icon for the tag, when its type isn't one the section knows (2026-12-02).
  icon?: string
  // Its topic, when the site gives one.
  topic?: string
  title: string
  text?: string
  // Facts under it: authors and date, or time and format.
  meta: { label?: string; value: string }[]
  href: string
}

// /articles/: "Recently Published" and the first cards of two topics.
export const recentArticles = {
  title: "Recently Published",
  description: "The latest research and engineering explanations from the team.",
  action: { label: "Technical Articles", href: "/articles/" } as Link,
  items: [
    { type: "Article", topic: "Embeddings & Machine Learning", title: "Embedding at the Speed of Light", text: "Static embedding models in FastEmbed: how they work, how fast they run, and the retrieval tradeoffs.", meta: [{ value: "Clelia Bertelli, Minish" }, { value: "November 4, 2026" }], href: "/articles/embedding-at-the-speed-of-light/" },
    { type: "Article", topic: "Indexing & Storage", title: "Universal I/O in Qdrant", text: "How Qdrant talks to different storage backends through a unified I/O interface", meta: [{ value: "Luis Cossío, Clelia Bertelli" }, { value: "October 12, 2026" }], href: "/articles/universal-io/" },
    { type: "Article", topic: "Embeddings & Machine Learning", title: "miniCOIL EN-ES: Sparse Neural Retrieval Across the Language Barrier", text: "miniCOIL goes bilingual: concept-based exact matching for English and Spanish, research preview.", meta: [{ value: "Juan Pablo Sotelo and Evgeniya Sukhodolskaya" }, { value: "October 8, 2026" }], href: "/articles/minicoil-en-es/" },
    { type: "Article", topic: "Relevance & Evaluation", title: "Predicting Weak Retrieval Without an LLM", text: "Cheap signals flag weak retrieval before you pay for a rerank or LLM judge. The one that works depends on how your search fails.", meta: [{ value: "Dylan Couzon" }, { value: "June 24, 2026" }], href: "/articles/predicting-weak-retrieval/" },
    { type: "Article", topic: "Relevance & Evaluation", title: "Relevance Feedback in Qdrant", text: "The story behind the vector search-native relevance feedback feature, available since 1.17.0, which increases the relevance of search results universally, cheaply, and at scale.", meta: [{ value: "Evgeniya Sukhodolskaya" }, { value: "February 20, 2026" }], href: "/articles/relevance-feedback/" },
    { type: "Article", topic: "Vector Search Fundamentals", title: "What is a Vector Database?", text: "What Is a Vector Database? Concepts, Architecture & Use Cases | Qdrant", meta: [{ value: "Sabrina Aquino & Chadha Sridi" }, { value: "October 9, 2024" }], href: "/articles/what-is-a-vector-database/" },
  ] as Resource[],
}

// /course/: "Available Now", the three courses with their time and what they include.
export const courses = {
  kicker: "Qdrant Academy",
  title: "Available Now",
  description:
    "Qdrant Academy is your step-by-step learning hub for mastering vector search, hybrid retrieval, and real-world AI applications with structured, free, online courses.",
  items: [
    { type: "Course", title: "Qdrant Beginner Course", meta: [{ label: "Time to Complete", value: "under 5 hours" }, { label: "Includes", value: "videos, code notebooks, projects, certification" }], href: "/course/beginners/" },
    { type: "Course", title: "Qdrant Essentials Course", meta: [{ label: "Time to Complete", value: "9-12 hours" }, { label: "Includes", value: "videos, code notebooks, projects, certification" }], href: "/course/essentials/" },
    { type: "Course", title: "Multi-Vector Search Course", meta: [{ label: "Time to Complete", value: "4-6 hours" }, { label: "Includes", value: "videos, code notebooks, projects, certification" }], href: "/course/multi-vector-search/" },
  ] as Resource[],
}

// ---------------------------------------------------------------------------------------------------------------
// The customer directory (/customers/): the site's filter groups and options, and every case-study card with the
// facets the page gives it. ConvoSearch is left out: its size on the site reads "1-50 by" and it has no geography.

export type FacetGroup = { id: string; label: string; options: string[] }
export type DirectoryItem = {
  name: string
  title: string
  meta?: string
  href: string
  // A customer's logo: an id in content/customer-logos.ts.
  logo?: string
  facets: Record<string, string[]>
}

// ---------------------------------------------------------------------------------------------------------------
// The integrations directory (/integrations/): its tabs, search field, empty state and every card, with the line the
// site gives each one.

// `logo`: its id in content/brand-logos.ts; without one the card shows its name alone.
export type Integration = { name: string; category: string; text?: string; href: string; logo?: string }

export const integrationDirectory = {
  allLabel: "All",
  categories: ["Embeddings", "Frameworks", "Data Management", "Platforms", "Observability"],
  searchPlaceholder: "Search integrations",
  emptyText: "No integrations match your search.",
  items: [
    { name: "Amazon Bedrock", category: "Embeddings", text: "Embed text with Amazon Titan Text Embeddings V2 and images with Amazon Nova Multimodal Embeddings on Amazon Bedrock, then search them in Qdrant.", href: "/documentation/embeddings/bedrock/" , logo: "integrations/bedrock" },
    { name: "Cohere", category: "Embeddings", text: "Embed text and images with Cohere Embed v5 and v4 models and search them in Qdrant, directly or through Qdrant Cloud Inference.", href: "/documentation/embeddings/cohere/" , logo: "integrations/cohere" },
    { name: "FastEmbed", category: "Embeddings", text: "Browse FastEmbed's supported dense, sparse, image, and multivector embedding models, with dimensions, licenses, and links to setup guides.", href: "/documentation/embeddings/fastembed/" , logo: "integrations/fastembed" },
    { name: "Gemini", category: "Embeddings", text: "Embed text, images, video, audio, and PDFs with Google gemini-embedding-2 and search them in Qdrant, with adjustable vector dimensions.", href: "/documentation/embeddings/gemini/" , logo: "integrations/gemini" },
    { name: "Jina AI", category: "Embeddings", text: "Embed text, images, video, audio, and PDFs with Jina AI jina-embeddings-v5 models and search them in Qdrant, through Qdrant Cloud Inference.", href: "/documentation/embeddings/jina-embeddings/" , logo: "integrations/jina-embeddings" },
    { name: "Mistral", category: "Embeddings", text: "Embed text with Mistral Embed and code with Codestral Embed, then search the vectors in Qdrant, directly or through Qdrant Cloud Inference.", href: "/documentation/embeddings/mistral/" , logo: "integrations/mistral" },
    { name: "Mixedbread", category: "Embeddings", text: "Run Mixedbread mxbai embedding models with sentence-transformers or on Qdrant Cloud Inference, and search the vectors in Qdrant.", href: "/documentation/embeddings/mixedbread/" , logo: "integrations/mixedbread" },
    { name: "Nomic", category: "Embeddings", text: "Embed text and images with nomic-embed-text-v1.5 and nomic-embed-vision-v1.5 through the Nomic API or FastEmbed, and search them in Qdrant.", href: "/documentation/embeddings/nomic/" , logo: "integrations/nomic" },
    { name: "NVIDIA", category: "Embeddings", text: "Embed text and images with NVIDIA Nemotron models through the NVIDIA API or a self-hosted NIM, then store and search the vectors in Qdrant.", href: "/documentation/embeddings/nvidia/" , logo: "integrations/nvidia" },
    { name: "Ollama", category: "Embeddings", text: "Embed documents and queries locally with Ollama models such as qwen3-embedding and embeddinggemma-2, and search them in Qdrant.", href: "/documentation/embeddings/ollama/" , logo: "integrations/ollama" },
    { name: "OpenAI", category: "Embeddings", text: "Embed documents and queries with OpenAI text-embedding-3 models and search them in Qdrant, directly or through Qdrant Cloud Inference.", href: "/documentation/embeddings/openai/" , logo: "integrations/openai" },
    { name: "Qdrant Cloud Inference", category: "Embeddings", text: "Generate dense, sparse, multivector, and image embeddings in Qdrant Cloud, or route to OpenAI, Cohere, Jina AI, and OpenRouter.", href: "/documentation/embeddings/qdrant-cloud-inference/" , logo: "integrations/qdrant-cloud-inference" },
    { name: "Superlinked", category: "Embeddings", text: "Serve dense, sparse, and ColBERT embeddings from the Superlinked Inference Engine (SIE) and search them in Qdrant, including hybrid search.", href: "/documentation/embeddings/superlinked/" , logo: "integrations/superlinked" },
    { name: "TwelveLabs", category: "Embeddings", text: "Embed video, audio, images, and text with TwelveLabs Marengo 3.5 in one vector space, and run cross-modal search over the vectors in Qdrant.", href: "/documentation/embeddings/twelvelabs/" , logo: "integrations/twelvelabs" },
    { name: "Upstage", category: "Embeddings", text: "Embed documents and queries with Upstage solar-embedding-2 passage and query models through the OpenAI SDK, and search them in Qdrant.", href: "/documentation/embeddings/upstage/" , logo: "integrations/upstage" },
    { name: "Voyage AI", category: "Embeddings", text: "Embed text and images with Voyage AI voyage-4 and voyage-multimodal-3.5 models and search them in Qdrant, or run voyage-4-nano locally.", href: "/documentation/embeddings/voyage/" , logo: "integrations/voyage" },
    { name: "Agno", category: "Frameworks", text: "Power Agno multi-agent systems with Qdrant as the vector knowledge base for fast retrieval, memory, and tool-augmented agent workflows.", href: "/documentation/frameworks/agno/" , logo: "integrations/agno" },
    { name: "AutoGen", category: "Frameworks", text: "Build multi-agent RetrieveChat workflows with Microsoft AutoGen and Qdrant, giving cooperating agents fast vector search over your documents.", href: "/documentation/frameworks/autogen/"  },
    { name: "AWS Lakechain", category: "Frameworks", text: "Stream document embeddings from AWS Project Lakechain pipelines into Qdrant collections using the Qdrant storage connector and AWS CDK.", href: "/documentation/frameworks/lakechain/" , logo: "integrations/lakechain" },
    { name: "CamelAI", category: "Frameworks", text: "Use Qdrant as the vector storage backend in CAMEL-AI to ingest, retrieve, and reason over data inside LLM-based agents.", href: "/documentation/frameworks/camel/" , logo: "integrations/camel" },
    { name: "Cheshire Cat", category: "Frameworks", text: "Run Cheshire Cat agents on Qdrant as the default vector memory, taking advantage of collection aliases, quantization, and snapshots.", href: "/documentation/frameworks/cheshire-cat/" , logo: "integrations/cheshire-cat" },
    { name: "Cognee", category: "Frameworks", text: "Pair Qdrant's vector breadth with Cognee's graph precision to give agents semantic memory grounded in entities, relationships, and time.", href: "/documentation/frameworks/cognee/" , logo: "integrations/cognee" },
    { name: "CrewAI", category: "Frameworks", text: "Back CrewAI's short-term and entity memory with Qdrant so role-playing agents can recall context, relationships, and past interactions reliably.", href: "/documentation/frameworks/crewai/"  },
    { name: "Dagster", category: "Frameworks", text: "Orchestrate AI data pipelines in Dagster with the Qdrant resource to ingest, embed, and query vector collections from declarative assets.", href: "/documentation/frameworks/dagster/" , logo: "integrations/dagster" },
    { name: "DeepEval", category: "Frameworks", text: "Evaluate Qdrant-backed RAG pipelines with DeepEval, scoring answer relevancy, faithfulness, hallucination, and contextual precision against your retrieval results.", href: "/documentation/frameworks/deepeval/" , logo: "integrations/deepeval" },
    { name: "Dynamiq", category: "Frameworks", text: "Add Qdrant as a writer, retriever, or agent memory inside Dynamiq Gen AI workflows to orchestrate RAG and tool-using LLM agents.", href: "/documentation/frameworks/dynamiq/" , logo: "integrations/dynamiq" },
    { name: "Feast", category: "Frameworks", text: "Use Qdrant as the online vector store in Feast to serve embedding features and similarity lookups in production ML systems at scale.", href: "/documentation/frameworks/feast/" , logo: "integrations/feast" },
    { name: "FiftyOne", category: "Frameworks", text: "Run image and text similarity search over computer vision datasets in FiftyOne, backed by Qdrant for fast vector retrieval.", href: "/documentation/frameworks/fifty-one/" , logo: "integrations/fifty-one" },
    { name: "Firebase Genkit", category: "Frameworks", text: "Build production AI apps with Firebase Genkit using Qdrant for indexing and semantic retrieval via the official Qdrant Genkit plugin.", href: "/documentation/frameworks/genkit/" , logo: "integrations/genkit" },
    { name: "Google ADK", category: "Frameworks", text: "Connect Google Agent Development Kit agents to Qdrant via the Qdrant MCP Server for semantic memory, retrieval, and tool-augmented reasoning.", href: "/documentation/frameworks/google-adk/" , logo: "integrations/google-adk" },
    { name: "Haystack", category: "Frameworks", text: "Build generative AI, QA, and semantic search systems in Haystack with the Qdrant document store, including support for quantization and advanced indexing.", href: "/documentation/frameworks/haystack/" , logo: "integrations/haystack" },
    { name: "HoneyHive", category: "Frameworks", text: "Trace and evaluate Qdrant-powered RAG pipelines in HoneyHive to monitor latency, retrieval quality, and embedding performance in production.", href: "/documentation/frameworks/honeyhive/" , logo: "integrations/honeyhive" },
    { name: "LangChain", category: "Frameworks", text: "Build LangChain apps with Qdrant as the vector store, supporting dense, sparse, and hybrid retrieval for semantic search and RAG.", href: "/documentation/frameworks/langchain/" , logo: "integrations/langchain" },
    { name: "LangChain4j", category: "Frameworks", text: "Use Qdrant as the embedding store in LangChain4j to build context-aware AI applications in Java with full semantic retrieval support.", href: "/documentation/frameworks/langchain4j/"  },
    { name: "LangGraph", category: "Frameworks", text: "Add Qdrant retrieval nodes to LangGraph workflows in Python or JavaScript to ground stateful, multi-actor agent applications in your data.", href: "/documentation/frameworks/langgraph/" , logo: "integrations/langgraph" },
    { name: "LlamaIndex", category: "Frameworks", text: "Index and retrieve private data in LlamaIndex with Qdrant as the vector store, augmenting LLMs with grounded context from your documents.", href: "/documentation/frameworks/llama-index/" , logo: "integrations/llama-index" },
    { name: "Mastra", category: "Frameworks", text: "Add Qdrant as the vector store in Mastra TypeScript AI apps to power RAG, agents, workflows, and evaluations on local or serverless deployments.", href: "/documentation/frameworks/mastra/" , logo: "integrations/mastra" },
    { name: "Mem0", category: "Frameworks", text: "Power Mem0's self-improving memory layer with Qdrant to give chatbots and AI assistants personalized, long-lasting recall of user preferences.", href: "/documentation/frameworks/mem0/" , logo: "integrations/mem0" },
    { name: "Microsoft GraphRAG", category: "Frameworks", text: "Plug Qdrant in as a custom vector store for Microsoft GraphRAG to combine knowledge-graph indexing with fast vector retrieval.", href: "/documentation/frameworks/microsoft-graphrag/"  },
    { name: "Microsoft NLWeb", category: "Frameworks", text: "Add natural language interfaces to websites with Microsoft NLWeb backed by Qdrant as the vector store for embedding storage and context retrieval.", href: "/documentation/frameworks/nlweb/"  },
    { name: "Neo4j GraphRAG", category: "Frameworks", text: "Run GraphRAG with Neo4j and Qdrant — vector search in Qdrant retrieves candidates that the Neo4j knowledge graph turns into grounded answers.", href: "/documentation/frameworks/neo4j-graphrag/" , logo: "integrations/neo4j-graphrag" },
    { name: "Rig-rs", category: "Frameworks", text: "Build scalable LLM apps in Rust with Rig and use Qdrant as the vector store for semantic ingestion, retrieval, and RAG workflows.", href: "/documentation/frameworks/rig-rs/" , logo: "integrations/rig-rs" },
    { name: "RocketRide", category: "Frameworks", text: "Build RAG pipelines and AI agents with RocketRide's multithreaded C++ runtime and Qdrant for vector search, retrieval, and memory.", href: "/documentation/frameworks/rocketride/" , logo: "integrations/rocketride" },
    { name: "Semantic-Router", category: "Frameworks", text: "Route LLM and agent requests by semantic meaning using Semantic-Router with Qdrant as the vector index for fast, embedding-based decisions.", href: "/documentation/frameworks/semantic-router/"  },
    { name: "SmolAgents", category: "Frameworks", text: "Pair Hugging Face SmolAgents with Qdrant retrieval to build code-writing agents that query vector collections through reusable tools.", href: "/documentation/frameworks/smolagents/" , logo: "integrations/smolagents" },
    { name: "Spring AI", category: "Frameworks", text: "Add Qdrant as the vector store in Spring AI Java apps to power semantic search and RAG with Spring Boot configuration and starter packages.", href: "/documentation/frameworks/spring-ai/" , logo: "integrations/spring-ai" },
    { name: "Stanford DSPy", category: "Frameworks", text: "Use Qdrant as the retrieval model in Stanford DSPy programs to ground prompting, reasoning, and self-improving LLM pipelines in your data.", href: "/documentation/frameworks/dspy/" , logo: "integrations/dspy" },
    { name: "Swiftide", category: "Frameworks", text: "Build streaming indexing and querying pipelines in Rust with Swiftide using Qdrant as the vector store for dense and hybrid retrieval.", href: "/documentation/frameworks/swiftide/" , logo: "integrations/swiftide" },
    { name: "Sycamore", category: "Frameworks", text: "Process complex unstructured documents with Sycamore and write or read embeddings against Qdrant collections for GenAI and RAG analytics.", href: "/documentation/frameworks/sycamore/" , logo: "integrations/sycamore" },
    { name: "Testcontainers", category: "Frameworks", text: "Spin up disposable Qdrant instances inside integration tests with Testcontainers modules for Java, Go, Node.js, Python, and .NET.", href: "/documentation/frameworks/testcontainers/" , logo: "integrations/testcontainers" },
    { name: "txtai", category: "Frameworks", text: "Use Qdrant as the embedding backend for txtai semantic applications, powering similarity search over Transformer-based neural embeddings.", href: "/documentation/frameworks/txtai/"  },
    { name: "Vanna.AI", category: "Frameworks", text: "Train Vanna.AI text-to-SQL agents with Qdrant as the RAG vector store to generate accurate SQL queries grounded in your database schema and docs.", href: "/documentation/frameworks/vanna-ai/" , logo: "integrations/vanna-ai" },
    { name: "VectaX - Mirror Security", category: "Frameworks", text: "Secure vector search in Qdrant with Mirror Security VectaX — encrypt embeddings and enforce role-based access on similarity queries.", href: "/documentation/frameworks/mirror-security/" , logo: "integrations/mirror-security" },
    { name: "VoltAgent", category: "Frameworks", text: "Build TypeScript AI agents with VoltAgent and Qdrant retrieval, using the framework's observability dashboard to monitor agent actions and tool calls.", href: "/documentation/frameworks/voltagent/"  },
    { name: "Airbyte", category: "Data Management", text: "Replicate data into Qdrant with Airbyte to power vector search pipelines from hundreds of source connectors with minimal code.", href: "/documentation/data-management/airbyte/" , logo: "integrations/airbyte" },
    { name: "Apache Airflow", category: "Data Management", text: "Schedule and monitor Qdrant ingestion workflows with Apache Airflow's Python-native DAGs and provider hooks for vector pipelines.", href: "/documentation/data-management/airflow/" , logo: "integrations/airflow" },
    { name: "Apache Spark", category: "Data Management", text: "Write big-data embeddings into Qdrant from Apache Spark jobs using the Qdrant-Spark connector for distributed ingestion.", href: "/documentation/data-management/spark/" , logo: "integrations/spark" },
    { name: "Chonkie", category: "Data Management", text: "Chunk, embed, and store text in Qdrant directly from the Chonkie SDK for fast, lightweight RAG ingestion pipelines.", href: "/documentation/data-management/chonkie/"  },
    { name: "CocoIndex", category: "Data Management", text: "Build incremental ETL flows that transform documents into Qdrant-ready embeddings with CocoIndex for real-time AI pipelines.", href: "/documentation/data-management/cocoindex/"  },
    { name: "Confluent Kafka", category: "Data Management", text: "Stream events from Confluent Cloud Kafka topics into Qdrant collections for real-time, event-driven vector ingestion.", href: "/documentation/data-management/confluent/" , logo: "integrations/confluent" },
    { name: "DLT", category: "Data Management", text: "Load messy data into Qdrant with DLT, an open-source Python library for declarative, schema-aware vector ingestion.", href: "/documentation/data-management/dlt/" , logo: "integrations/dlt" },
    { name: "InfinyOn Fluvio", category: "Data Management", text: "Stream records from InfinyOn Fluvio topics into Qdrant collections for low-latency, real-time vector ingestion.", href: "/documentation/data-management/fluvio/" , logo: "integrations/fluvio" },
    { name: "POMA", category: "Data Management", text: "Pair POMA structure-aware document chunking with Qdrant for clean, retrieval-ready vector indexes and RAG datasets.", href: "/documentation/data-management/poma/" , logo: "integrations/poma" },
    { name: "Redpanda Connect", category: "Data Management", text: "Build declarative, stateless streaming pipelines that sink data from Redpanda Connect into Qdrant collections.", href: "/documentation/data-management/redpanda/" , logo: "integrations/redpanda" },
    { name: "Unstructured", category: "Data Management", text: "Preprocess documents with Unstructured and ingest the cleaned text and embeddings into Qdrant for retrieval-ready RAG datasets.", href: "/documentation/data-management/unstructured/" , logo: "integrations/unstructured" },
    { name: "Apify", category: "Platforms", text: "Use Apify to crawl and clean web content, then load it into Qdrant for RAG and semantic search powered by the official Apify integration.", href: "/documentation/platforms/apify/" , logo: "integrations/apify" },
    { name: "BuildShip", category: "Platforms", text: "Add semantic search to BuildShip workflows with the Qdrant integration, building AI-assisted APIs and backend automations without code.", href: "/documentation/platforms/buildship/" , logo: "integrations/buildship" },
    { name: "Keboola", category: "Platforms", text: "Connect Keboola to Qdrant to load embeddings from your data pipelines and orchestrate vector search as part of end-to-end data operations.", href: "/documentation/platforms/keboola/" , logo: "integrations/keboola" },
    { name: "Kotaemon", category: "Platforms", text: "Configure Kotaemon to use Qdrant as its vector store for chatting with your documents through a customizable open-source RAG UI.", href: "/documentation/platforms/kotaemon/"  },
    { name: "Make.com", category: "Platforms", text: "Add Qdrant to Make scenarios with the official app to automate vector search and AI workflows alongside thousands of other integrations.", href: "/documentation/platforms/make/" , logo: "integrations/make" },
    { name: "N8N", category: "Platforms", text: "Add semantic search to n8n workflows with the official Qdrant node for managing collections, indexing points, and running vector queries.", href: "/documentation/platforms/n8n/" , logo: "integrations/n8n" },
    { name: "Pipedream", category: "Platforms", text: "Connect Qdrant to Pipedream workflows with the official app to add vector search to automations spanning thousands of APIs and data sources.", href: "/documentation/platforms/pipedream/"  },
    { name: "Power Apps", category: "Platforms", text: "Use the Qdrant connector in Microsoft Power Apps to add vector search to custom business apps and Power Platform automation flows.", href: "/documentation/platforms/powerapps/" , logo: "integrations/powerapps" },
    { name: "PrivateGPT", category: "Platforms", text: "Configure PrivateGPT to use Qdrant as its default vector store for offline, private question-answering over your own documents.", href: "/documentation/platforms/privategpt/" , logo: "integrations/privategpt" },
    { name: "Salesforce Mulesoft", category: "Platforms", text: "Bring vector search into Salesforce MuleSoft Anypoint by connecting Qdrant through the open-source MuleSoft Vectors connector for AI-powered integrations.", href: "/documentation/platforms/mulesoft/" , logo: "integrations/mulesoft" },
    { name: "ToolJet", category: "Platforms", text: "Connect ToolJet to Qdrant with the marketplace plugin to build low-code business apps backed by collections, filtered search, and vector queries.", href: "/documentation/platforms/tooljet/" , logo: "integrations/tooljet" },
    { name: "Vectorize.io", category: "Platforms", text: "Use Vectorize.io to extract data from many sources and stream embeddings into Qdrant, deploying real-time RAG pipelines that stay in sync.", href: "/documentation/platforms/vectorize/"  },
    { name: "Datadog", category: "Observability", text: "Monitor Qdrant in Datadog with the official integration to track REST and gRPC performance, cluster readiness, and deployment health.", href: "/documentation/observability/datadog/" , logo: "integrations/datadog" },
    { name: "New Relic", category: "Observability", text: "Monitor Qdrant in New Relic by forwarding Prometheus metrics via remote write or the OpenMetrics integration, or by sending OpenTelemetry data over OTLP.", href: "/documentation/observability/newrelic/" , logo: "integrations/newrelic" },
    { name: "OpenLIT", category: "Observability", text: "Instrument Qdrant with OpenLIT, an OpenTelemetry-native LLM observability tool, to trace operations and surface performance insights.", href: "/documentation/observability/openlit/"  },
    { name: "OpenLLMetry", category: "Observability", text: "Trace Qdrant operations with OpenLLMetry, the OpenTelemetry-based LLM observability toolkit from Traceloop, for end-to-end visibility.", href: "/documentation/observability/openllmetry/" , logo: "integrations/openllmetry" },
  ] as Integration[],
}

// ---------------------------------------------------------------------------------------------------------------
// Events (/events/): the upcoming event and the most recent past ones. Dates are ISO (the site shows "Tue, Nov 24,
// 2026"); long descriptions keep their first sentence. Events the site doesn't link have href "#".

export type EventItem = {
  date: string
  type: string
  title: string
  text?: string
  location: string
  time?: string
  href: string
}

export const events = {
  upcomingTitle: "Upcoming Events",
  pastTitle: "Past Events",
  upcoming: [
    { date: "2026-11-24", type: "meetup", title: "Search Week After Party: Pub Quiz by Qdrant", text: "A technical pub quiz for engineers and builders. Come join us for a pint.", location: "London, UK", href: "https://luma.com/londonsearchweek_2026" },
  ] as EventItem[],
  past: [
    { date: "2026-11-17", type: "webinar", title: "Building AI Memory: From a Local Robot to a 1,000-Fly Hive Mind", text: "We walk through building both memory systems, from storing the first observation to retrieving useful experiences and sharing them across agents.", location: "Virtual", href: "https://luma.com/odscai-jzxx" },
    { date: "2026-11-10", type: "meetup", title: "Hard Negatives Meetup | Engineers Debate Night", text: "Our debate night is back. Argue or spectate over the biggest discussions about AI.", location: "NYC", href: "https://luma.com/nyc-meetup-november" },
    { date: "2026-10-13", type: "conference", title: "In The Loop | n8n conference", text: "We will be at n8n's inaugaral conference! Come say hello.", location: "Berlin", href: "#" },
    { date: "2026-10-01", type: "meetup", title: "Personalization at Agent Scale", text: "Engineering talks and networking with Vista, OLX, Qdrant, Superoptimal, the AI Collective, HackBCN and the AI Engineers Community Barcelona.", location: "Barcelona, Spain", href: "https://luma.com/xpfemx2v" },
    { date: "2026-09-23", type: "conference", title: "AI Engineer Paris", text: "We will be at AI Engineer Paris from Sept 23-24, a premier technical conference at Station F gathering 1,000+ engineers, VPs of AI, founders, and CEOs building the future of AI.", location: "Paris, France", href: "#" },
    { date: "2026-09-17", type: "webinar", title: "Vector Space Stream", text: "Tune in for a research-first broadcast for engineers. Eight talks on compression, edge, hybrid search, and more.", location: "Virtual, global", href: "https://luma.com/vector-space-stream" },
    { date: "2026-09-16", type: "meetup", title: "Berlin Community Meetup", text: "Join us in Berlin for an evening of engineering conversations, practical demos, and great company.", location: "Berlin, Germany", time: "6:30 PM", href: "https://luma.com/berlin-sept-meetup" },
    { date: "2026-09-16", type: "workshop", title: "Engineering Product Search for Business Impact", text: "We'll walk you through a product catalog and tackle the retrieval and ranking problems that actually affect businesses.", location: "Seattle, Washington", href: "https://luma.com/19mw3lea" },
  ] as EventItem[],
}

// ---------------------------------------------------------------------------------------------------------------
// An article: the opening of /blog/qdrant-1.20.x/, verbatim, through its first sections. The page has no pull quote,
// so the quote block is a labeled placeholder; the figure is a placeholder frame with the post's own caption.

export const articleToc = [
  { id: "bm25-scoring-on-full-text-indexes", label: "BM25 Scoring on Full-Text Indexes" },
  { id: "how-it-works", label: "How It Works", level: 3 },
  { id: "migrate-from-sparse-bm25", label: "Migrate from Sparse BM25", level: 3 },
  { id: "better-code-search-with-the-code-tokenizer", label: "Better Code Search with the Code Tokenizer" },
  { id: "16-bit-and-8-bit-turboquant", label: "16-Bit and 8-Bit TurboQuant" },
  { id: "turbo8-datatype", label: "turbo8 Datatype", level: 3 },
]

export const releasePost = {
  title: "Qdrant 1.20 - Full-Text Search Improvements",
  authors: "Andrey Vasnetsov",
  date: "October 22, 2026",
  tocTitle: "On this page:",
  share: [
    { label: "Share on X", href: "https://twitter.com/intent/tweet?url=https%3A%2F%2Fqdrant.tech%2Fblog%2Fqdrant-1.20.x%2F&text=Qdrant%201.20%20-%20Full-Text%20Search%20Improvements" },
    { label: "Share on LinkedIn", href: "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fqdrant.tech%2Fblog%2Fqdrant-1.20.x%2F" },
  ] as Link[],
  blocks: [
    { type: "p", text: "**Qdrant 1.20.0 is out!** Let’s look at the main features for this version:" },
    {
      type: "list",
      items: [
        "**BM25 on Full-Text Indexes and Code Search:** Rank by BM25 straight from your payload text, with no embeddings to generate. Plus, better code search with a new `code` tokenizer.",
        "**Faster Nested Filters:** A new per-element payload index answers nested filters without reading payloads, making them faster.",
        "**16-Bit and 8-Bit TurboQuant:** A 16-bit TurboQuant datatype that halves vector storage without accuracy loss, and an 8-bit TurboQuant datatype and quantization option with recall close to `float16`.",
      ],
    },
    { type: "h2", id: "bm25-scoring-on-full-text-indexes", text: "BM25 Scoring on Full-Text Indexes" },
    { type: "p", text: "In addition to vector search, Qdrant also supports full-text search, which finds results by the exact words they contain. Until now, ranking those results with BM25, a commonly used ranking function for keyword search, meant converting your text into sparse vectors." },
    { type: "p", text: "That approach has a few drawbacks. Every document and every query has to go through an inference step to produce its sparse vector. You also have to keep track of the average document length yourself to get accurate scoring. Because that value is fixed in every stored vector, it can’t adapt as your data changes, and updating it means converting all your documents again." },
    { type: "p", text: "Version 1.20 solves these challenges with BM25 scoring directly on a full-text index. Qdrant derives all BM25 statistics from your data. That includes the average document length, so scoring is accurate out of the box. You don’t need to generate embeddings. Text that’s already in your payload becomes searchable as soon as you index it." },
    { type: "h3", id: "how-it-works", text: "How It Works" },
    { type: "p", text: "To rank points with BM25 on a full-text index, use the new `text` query. For example, to search a books dataset by title, first create a full-text index on the `title` field with the `bm25` scoring type:" },
    { type: "code", title: "http", code: 'PUT /collections/books/index\n{\n  "field_name": "title",\n  "field_schema": {\n    "type": "text",\n    "scoring": {\n      "type": "bm25"\n    }\n  }\n}' },
    { type: "p", text: "Then query the index, and pass the indexed field in `using`:" },
    { type: "code", title: "http", code: 'POST /collections/books/points/query\n{\n  "query": {\n    "text": "time travel"\n  },\n  "using": "title"\n}' },
    { type: "p", text: "You can set the BM25 parameters `k` and `b` per query, so tuning them doesn’t require rebuilding the index. A `text` query works anywhere in the Query API. Combine it with dense vector search in hybrid search, or use it to rescore points retrieved by another query." },
    { type: "h3", id: "migrate-from-sparse-bm25", text: "Migrate from Sparse BM25" },
    { type: "p", text: "BM25 on sparse vectors remains supported. If your text is already stored in the payload, you can switch to a full-text index without uploading your data again. Create a full-text index with scoring enabled, configure the same text processing as your sparse BM25 model, and replace your sparse vector queries with `text` queries." },
    { type: "quote", text: "Placeholder: a pull quote from the post goes here. The post has none." },
    { type: "h2", id: "better-code-search-with-the-code-tokenizer", text: "Better Code Search with the Code Tokenizer" },
    { type: "p", text: "A common use case for full-text search is searching through source code. A full-text index uses a tokenizer to split text into the words, or tokens, that you can search for. The default `word` tokenizer splits text on spaces and punctuation, which doesn’t work well for code, because identifiers combine several words in different naming conventions. For example, it indexes `getUserName` as a single token, so a search for `user name` or `get_user_name` doesn’t find it." },
    { type: "p", text: "This release adds a new `code` tokenizer that splits identifiers on underscores and case changes, including acronyms. As a result, `getUserName`, `get_user_name`, and `user name` all match each other. It also indexes the full identifier, so `hashmap` still finds `HashMap`. Combined with BM25 scoring on a full-text index, this lets you rank code search results without generating embeddings." },
    { type: "h2", id: "16-bit-and-8-bit-turboquant", text: "16-Bit and 8-Bit TurboQuant" },
    { type: "p", text: "A vector’s datatype determines how Qdrant stores vectors. The default, `float32`, uses 32 bits per dimension. To save storage and memory, and to speed up search, you can use a datatype with fewer bits per dimension, at some cost in accuracy." },
    { type: "h3", id: "turbo8-datatype", text: "`turbo8` Datatype" },
    { type: "p", text: "`turbo8` stores each dimension in 1 byte, half the size of `float16`. We benchmarked it separately, on 11 datasets. The following chart shows recall@10 for `turbo8` compared to `turbo4` and `float16` on six of them. Benchmarks ran on x86 with HNSW configured with `m=16` and `ef_construct=100`, searching with `hnsw_ef=128`." },
    { type: "figure", label: "Chart", caption: "Recall@10 for turbo4, turbo8, and float16 on six datasets, ordered by vector dimensions." },
  ] as ProseBlock[],
}

// ---------------------------------------------------------------------------------------------------------------
// Legal: /legal/privacy-policy/ from its start through 1.5, and the first three paragraphs of section 2, verbatim
// (links kept as their text). The policy goes on from there; a page supplies the rest.

// ---------------------------------------------------------------------------------------------------------------
// Releases: the latest qdrant/qdrant GitHub releases, with their dates and the first changes of each group from the
// release notes, verbatim. The minor releases take the title of their blog post. "Release notes" is a link label the
// page sets (the site has none).

export type Release = {
  version: string
  date: string
  title?: string
  changes: { kind: string; text: string }[]
  links: Link[]
}

export const releases = {
  title: "Releases",
  action: { label: "All releases on GitHub", href: "https://github.com/qdrant/qdrant/releases" } as Link,
  items: [
    {
      version: "v1.20.2",
      date: "2026-11-16",
      changes: [
        { kind: "Improvements", text: "Make batch searches with the same filter on the same vector significantly faster" },
        { kind: "Improvements", text: "Build HNSW graphs with the classic algorithm again by default, so `ef_construct` tunes graph quality on large segments" },
        { kind: "Bug Fixes", text: "Fix a new peer failing to join the cluster when it joins right after a leader election" },
      ],
      links: [{ label: "Release notes", href: "https://github.com/qdrant/qdrant/releases/tag/v1.20.2" }],
    },
    {
      version: "v1.20.1",
      date: "2026-11-13",
      changes: [
        { kind: "Improvements", text: "Build HNSW graphs of large segments faster with PiPNN" },
        { kind: "Improvements", text: "Make filters with several conditions much faster on cold on-disk payload indexes" },
        { kind: "Bug Fixes", text: "Fix HNSW index builds being up to 3x slower on hosts with many cores, a regression in v1.20.0" },
        { kind: "Security", text: "Hide snapshot telemetry of collections a collection-scoped JWT has no access to" },
      ],
      links: [{ label: "Release notes", href: "https://github.com/qdrant/qdrant/releases/tag/v1.20.1" }],
    },
    {
      version: "v1.20.0",
      date: "2026-10-22",
      title: "Qdrant 1.20 - Full-Text Search Improvements",
      changes: [
        { kind: "Features", text: "BM25 scoring directly on the full-text payload index" },
        { kind: "Features", text: "TurboQuant: new `turbo8` and `turbo16` vector datatypes" },
        { kind: "Features", text: "Per-element payload indexes: new `nested` index parameter, faster nested condition filtering." },
        { kind: "Security", text: "Internal auth is enforced by default: `service.enforce_internal_auth` now defaults to `true` when an API key is configured" },
      ],
      links: [
        { label: "Release notes", href: "https://github.com/qdrant/qdrant/releases/tag/v1.20.0" },
        { label: "Qdrant 1.20 - Full-Text Search Improvements", href: "/blog/qdrant-1.20.x/" },
      ],
    },
    {
      version: "v1.19.2",
      date: "2026-10-05",
      changes: [
        { kind: "Improvements", text: "Don't rewrite full sparse posting list on every upsert, making sparse vector upserts significantly faster" },
        { kind: "Bug Fixes", text: "Fix zero search results when HNSW entry point does not satisfy filter" },
        { kind: "Security", text: "Accept only read-write API keys on the internal gRPC API" },
      ],
      links: [{ label: "Release notes", href: "https://github.com/qdrant/qdrant/releases/tag/v1.19.2" }],
    },
    {
      version: "v1.19.0",
      date: "2026-08-05",
      title: "Qdrant 1.19 - TurboQuant Datatype & Memory Tiers",
      changes: [
        { kind: "Features", text: "TurboQuant 4-bit as a datatype of primary vector storage. Only store 4-bit quantized vectors and spare disk space on original vectors." },
        { kind: "Features", text: "Allow `\"match\": {\"prefix\": \"...\"}` in `filter` to match keywords by prefix, must be enabled in keyword index." },
        { kind: "Improvements", text: "Use batched reads in vector and payload storage" },
        { kind: "Bug Fixes", text: "Fix data loss when a payload index drop races the background segment flush" },
      ],
      links: [
        { label: "Release notes", href: "https://github.com/qdrant/qdrant/releases/tag/v1.19.0" },
        { label: "Qdrant 1.19 - TurboQuant Datatype & Memory Tiers", href: "/blog/qdrant-1.19.x/" },
      ],
    },
  ] as Release[],
}

// ---------------------------------------------------------------------------------------------------------------
// The 404 page (/404): its message, the help line with its two links, and its two buttons.

export const notFoundPage = {
  code: "404",
  title: "Oops! We can't find the page you were looking for.",
  help: [
    "Looking for documentation? Start at the ",
    { label: "documentation index", href: "/documentation/" },
    " or ",
    { label: "llms.txt", href: "/llms.txt" },
    ", which lists every page with a link to its Markdown version.",
  ] as (string | Link)[],
  primary: { label: "Go to Home", href: "/" } as Link,
  secondary: { label: "Get Support", href: "https://discord.gg/qdrant" } as Link,
}
