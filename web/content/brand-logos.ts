// Partner and integration logos (design lead, 2026-12-02: "use their logos in SVG"), in web/assets/logos/partners and
// web/assets/logos/integrations, shown in one color that follows the theme (lib/brand-logo.tsx), like the customer
// logos. Each file is the company's own: qdrant.tech's SVG where it had one, or else, for the PNGs and the logos
// qdrant.tech draws inside a tile, the company's press kit, brand page, site, GitHub, or a public-domain file on Wikimedia
// Commons (read 2026-12-02; never a logo site), trimmed to the artwork and minified with SVGO, paths and shapes as
// published. `from` is where each one came from. A company whose logo has no vector file of its own, or exists only
// inside a tile, an outlined script or a traced raster, or whose mark turns solid in one color (its white knock-outs fill in), keeps its name as text: AutoGen, CrewAI, LangChain4j, Microsoft GraphRAG, Microsoft NLWeb, Semantic-Router, txtai, VoltAgent, Chonkie, CocoIndex, Kotaemon, Pipedream, Vectorize.io, OpenLIT, Antz AI, Genesis Data Culture, Tegara Corporation, FiftyOne, LlamaIndex, Testcontainers, Power Apps, Mixedbread (a traced raster) and OpenLLMetry (the only file is Traceloop's wordmark) (the review, 2026-12-03).

export type BrandLogoData = {
  id: string
  name: string
  width: number
  height: number
  from: { kind: "qdrant.tech" | "Press kit" | "Brand page" | "Company site" | "GitHub" | "Wikimedia Commons"; url: string }
}

export const brandLogos: BrandLogoData[] = [
  { id: "integrations/bedrock", name: "Amazon Bedrock", width: 44, height: 26.31, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/bedrock.svg" } },
  { id: "integrations/cohere", name: "Cohere", width: 1918, height: 320, from: { kind: "Press kit", url: "https://cdn.sanity.io/files/rjtqmwfu/web3-prod/32f7d09e898b78e0b96c6de7969586824ce4bb71.zip" } },
  { id: "integrations/fastembed", name: "FastEmbed", width: 346.42, height: 400, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/fastembed.svg" } },
  { id: "integrations/gemini", name: "Gemini", width: 24, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/gemini.svg" } },
  { id: "integrations/jina-embeddings", name: "Jina AI", width: 234.7, height: 99.8, from: { kind: "Company site", url: "https://jina.ai/Jina%20-%20Light.svg" } },
  { id: "integrations/mistral", name: "Mistral", width: 753.28, height: 132.75, from: { kind: "Company site", url: "https://mistral.ai/images/logos/logo-mistral.svg" } },
  { id: "integrations/nomic", name: "Nomic", width: 96, height: 24, from: { kind: "Company site", url: "https://www.nomic.ai/" } },
  { id: "integrations/nvidia", name: "NVIDIA", width: 24, height: 15.87, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/nvidia.svg" } },
  { id: "integrations/ollama", name: "Ollama", width: 18.16, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/ollama.svg" } },
  { id: "integrations/openai", name: "OpenAI", width: 23.67, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/openai.svg" } },
  { id: "integrations/qdrant-cloud-inference", name: "Qdrant Cloud Inference", width: 346.42, height: 400, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/qdrant-cloud-inference.svg" } },
  { id: "integrations/superlinked", name: "Superlinked", width: 160, height: 36.88, from: { kind: "Company site", url: "https://cdn.prod.website-files.com/65dce6831bf9f730421e2915/65dce6831bf9f730421e2929_superlinked_logo.svg" } },
  { id: "integrations/twelvelabs", name: "TwelveLabs", width: 730, height: 146.6, from: { kind: "Press kit", url: "https://resources.twelvelabs.io/hubfs/Press%20Kit/TwelveLabs_Press_Kit.zip" } },
  { id: "integrations/upstage", name: "Upstage", width: 55.05, height: 65.03, from: { kind: "Company site", url: "https://www.upstage.ai/" } },
  { id: "integrations/voyage", name: "Voyage AI", width: 153, height: 38.58, from: { kind: "Company site", url: "https://www.voyageai.com/" } },
  { id: "integrations/agno", name: "Agno", width: 72.42, height: 27.64, from: { kind: "Company site", url: "https://www.agno.com/" } },
  { id: "integrations/lakechain", name: "AWS Lakechain", width: 44, height: 26.31, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/lakechain.svg" } },
  { id: "integrations/camel", name: "CamelAI", width: 432, height: 68, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/camel-ai/camel_asset/main/logo/camel_logo.svg" } },
  { id: "integrations/cheshire-cat", name: "Cheshire Cat", width: 373.22, height: 335.95, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/cheshire-cat.svg" } },
  { id: "integrations/cognee", name: "Cognee", width: 175.97, height: 44.39, from: { kind: "Company site", url: "https://www.cognee.ai/" } },
  { id: "integrations/dagster", name: "Dagster", width: 940, height: 202.67, from: { kind: "Brand page", url: "https://dagster.io/company-pages/brand/dagster-logo.svg" } },
  { id: "integrations/deepeval", name: "DeepEval", width: 319.11, height: 69.56, from: { kind: "Company site", url: "https://deepeval.com/" } },
  { id: "integrations/dynamiq", name: "Dynamiq", width: 27.75, height: 31.15, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/dynamiq.svg" } },
  { id: "integrations/feast", name: "Feast", width: 423.47, height: 488.27, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/feast-dev/feast/master/ui/src/assets/feast-icon-blue.svg" } },
  { id: "integrations/genkit", name: "Firebase Genkit", width: 121.95, height: 24, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/genkit-ai/docsite/main/src/assets/genkit-lightmode.svg" } },
  { id: "integrations/google-adk", name: "Google ADK", width: 21.38, height: 23.88, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/google/adk-python/main/src/google/adk/cli/browser/assets/ADK-512-color.svg" } },
  { id: "integrations/haystack", name: "Haystack", width: 24.39, height: 38.03, from: { kind: "GitHub", url: "https://github.com/deepset-ai/haystack/blob/main/docs-website/static/img/logo.svg" } },
  { id: "integrations/honeyhive", name: "HoneyHive", width: 100, height: 19, from: { kind: "Company site", url: "https://www.honeyhive.ai/" } },
  { id: "integrations/langchain", name: "LangChain", width: 24, height: 12.17, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/langchain.svg" } },
  { id: "integrations/langgraph", name: "LangGraph", width: 52.8, height: 26.4, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/langgraph.svg" } },
  { id: "integrations/mastra", name: "Mastra", width: 128.3, height: 20.7, from: { kind: "Company site", url: "https://mastra.ai/docs" } },
  { id: "integrations/mem0", name: "Mem0", width: 96, height: 24, from: { kind: "Company site", url: "https://mem0.ai/" } },
  { id: "integrations/neo4j-graphrag", name: "Neo4j GraphRAG", width: 24, height: 22.54, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/neo4j-graphrag.svg" } },
  { id: "integrations/rig-rs", name: "Rig-rs", width: 465.18, height: 464.2, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/rig-rs.svg" } },
  { id: "integrations/rocketride", name: "RocketRide", width: 1363.21, height: 192.45, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/rocketride-org/branding/main/logos/rocketride-logo-color.svg" } },
  { id: "integrations/smolagents", name: "SmolAgents", width: 24, height: 22.02, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/smolagents.svg" } },
  { id: "integrations/spring-ai", name: "Spring AI", width: 24, height: 23.97, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/spring-ai.svg" } },
  { id: "integrations/dspy", name: "Stanford DSPy", width: 1944, height: 1862.15, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/stanfordnlp/dspy/main/docs/docs/static/dspy-logo.svg" } },
  { id: "integrations/swiftide", name: "Swiftide", width: 26.6, height: 31.16, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/swiftide.svg" } },
  { id: "integrations/sycamore", name: "Sycamore", width: 491.8, height: 189, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/aryn-ai/docs/main/logo/light.svg" } },
  { id: "integrations/vanna-ai", name: "Vanna.AI", width: 598.34, height: 595.36, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/vanna-ai.svg" } },
  { id: "integrations/mirror-security", name: "VectaX - Mirror Security", width: 160.9, height: 164.8, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/mirror-security.svg" } },
  { id: "integrations/airbyte", name: "Airbyte", width: 23.21, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/airbyte.svg" } },
  { id: "integrations/airflow", name: "Apache Airflow", width: 24, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/airflow.svg" } },
  { id: "integrations/spark", name: "Apache Spark", width: 23.45, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/spark.svg" } },
  { id: "integrations/confluent", name: "Confluent Kafka", width: 490.57, height: 80.19, from: { kind: "Company site", url: "https://images.ctfassets.net/8vofjvai1hpv/3YxxHIezkZt1v5mroo76ym/47e73d34ed8b7218d172a1f79d2da2b3/Confluent__Inc._logo_1.svg" } },
  { id: "integrations/dlt", name: "DLT", width: 82, height: 24, from: { kind: "Company site", url: "https://cdn.sanity.io/images/nsq559ov/production/7f85e56e715b847c5519848b7198db73f793448d-82x25.svg" } },
  { id: "integrations/fluvio", name: "InfinyOn Fluvio", width: 822, height: 155, from: { kind: "Company site", url: "https://infinyon.com/assets/InfinyOn-logo-white-text-white.svg" } },
  { id: "integrations/poma", name: "POMA", width: 108.55, height: 129.94, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/poma.svg" } },
  { id: "integrations/redpanda", name: "Redpanda Connect", width: 229.29, height: 40, from: { kind: "Company site", url: "https://cdn.prod.website-files.com/68ed36e99e31581dedf5dc7c/68ed36e99e31581dedf5dce4_a5720d179e00645b59a680ca40cc9200_redpanda-logo-red.svg" } },
  { id: "integrations/unstructured", name: "Unstructured", width: 50.16, height: 48.07, from: { kind: "Company site", url: "https://unstructured.io/" } },
  { id: "integrations/apify", name: "Apify", width: 923.56, height: 923.56, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/apify.svg" } },
  { id: "integrations/buildship", name: "BuildShip", width: 130.23, height: 32.09, from: { kind: "Company site", url: "https://buildship.com/" } },
  { id: "integrations/keboola", name: "Keboola", width: 130, height: 33.06, from: { kind: "Company site", url: "https://www.keboola.com/keboola-logo.svg" } },
  { id: "integrations/make", name: "Make.com", width: 24, height: 17, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/make.svg" } },
  { id: "integrations/n8n", name: "N8N", width: 24, height: 12.63, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/n8n.svg" } },
  { id: "integrations/privategpt", name: "PrivateGPT", width: 3045.83, height: 347, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/zylon-ai/private-gpt/main/ui/references/logo-privategpt-wordmark-white-transparent.svg" } },
  { id: "integrations/mulesoft", name: "Salesforce Mulesoft", width: 24, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/mulesoft.svg" } },
  { id: "integrations/tooljet", name: "ToolJet", width: 154.92, height: 24, from: { kind: "GitHub", url: "https://raw.githubusercontent.com/ToolJet/ToolJet/develop/docs/static/img/Logomark.svg" } },
  { id: "integrations/datadog", name: "Datadog", width: 22.42, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/datadog.svg" } },
  { id: "integrations/newrelic", name: "New Relic", width: 20.78, height: 24, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/integration-logos/newrelic.svg" } },
  { id: "partners/aws", name: "Amazon Web Services", width: 478.05, height: 295.83, from: { kind: "Company site", url: "https://aws.amazon.com/" } },
  { id: "partners/google-cloud", name: "Google Cloud", width: 176.87, height: 27.71, from: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Google_Cloud_logo.svg" } },
  { id: "partners/azure", name: "Microsoft Azure", width: 87.99, height: 82.91, from: { kind: "Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:Microsoft_Azure.svg" } },
  { id: "partners/airnauts", name: "Airnauts", width: 26, height: 29, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-implementation-logos/airnauts.svg" } },
  { id: "partners/bloomteq", name: "Bloomteq", width: 72.64, height: 39.38, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-implementation-logos/bloomteq.svg" } },
  { id: "partners/dida", name: "dida", width: 228.27, height: 158, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-implementation-logos/dida.svg" } },
  { id: "partners/lab3", name: "LAB3", width: 578.46, height: 311.95, from: { kind: "Company site", url: "https://lab3.com.au/lab3-logo.svg" } },
  { id: "partners/pento", name: "Pento", width: 466.03, height: 101.32, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/services/partners/pento.svg" } },
  { id: "partners/aman", name: "Aman Group", width: 84.43, height: 52.43, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-resell-logos/aman.svg" } },
  { id: "partners/boxxe", name: "boxxe", width: 124.14, height: 48.27, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-resell-logos/boxxe.svg" } },
  { id: "partners/hpe", name: "Hewlett Packard Enterprise", width: 648, height: 216, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-resell-logos/hpe.svg" } },
  { id: "partners/tata-communications", name: "Tata Communications", width: 263, height: 16.08, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-resell-logos/tata-communications-ts.svg" } },
  { id: "partners/tkxel", name: "tkxel", width: 88.59, height: 30.18, from: { kind: "qdrant.tech", url: "https://qdrant.tech/img/partners-resell-logos/tkxel.svg" } },
]
