// Builds kit/brand-data.ts, the brandmarks diagrams put before a label (2026-12-01): exact paths, one color, from
// Simple Icons (CC0) for third parties and from the repo's own files for Qdrant, AWS and Azure. Run
// `node diagrams/brands.mjs` after changing the list below, and commit both. Only tools that work with Qdrant and that
// developers use with it: never a competitor (another vector database or search engine, a cloud's own vector service).

import { readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import * as si from "simple-icons"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
// `crop` [x, y, w, h] trims a file whose artboard is larger than its mark, so it sits the same size as the others.
const svgPaths = (file, skip = [], crop) => {
  const src = readFileSync(join(repo, file), "utf8")
  const vb = src
    .match(/viewBox="([^"]+)"/)[1]
    .split(/\s+/)
    .map(Number)
  const paths = [...src.matchAll(/<path([^>]*?)\sd="([^"]+)"([^>]*)>/g)]
    .map((m, i) => ({
      i,
      d: m[2],
      evenodd: /fill-rule="evenodd"/.test(m[1] + m[3]),
    }))
    .filter((p) => !skip.includes(p.i))
    .map(({ d, evenodd }) => (evenodd ? { d, rule: "evenodd" } : { d }))
  return crop
    ? { box: [crop[2], crop[3]], origin: [crop[0], crop[1]], paths }
    : { box: [vb[2], vb[3]], paths }
}
// [key, title, group, source, aliases]
const list = [
  [
    "qdrant",
    "Qdrant",
    "Qdrant",
    { repo: "brand-assets/logo/qdrant-brandmark-white.svg" },
    ["QDRANT", "FASTEMBED"],
  ],
  [
    "aws",
    "Amazon Web Services",
    "Clouds",
    { repo: "web/assets/logos/aws.svg", crop: [0, 3.55, 14.3925, 8.62] },
    ["AWS", "AMAZON WEB SERVICES", "LAMBDA", "AWS LAMBDA"],
  ],
  [
    "googlecloud",
    "Google Cloud",
    "Clouds",
    { si: "siGooglecloud" },
    ["GOOGLE CLOUD", "GCP"],
  ],
  [
    "azure",
    "Microsoft Azure",
    "Clouds",
    {
      repo: "web/assets/logos/azure.svg",
      skip: [2],
      crop: [1.19, 1.76, 12.01, 11.31],
    },
    ["AZURE", "MICROSOFT AZURE"],
  ],
  [
    "kubernetes",
    "Kubernetes",
    "Infrastructure",
    { si: "siKubernetes" },
    ["KUBERNETES", "K8S"],
  ],
  ["docker", "Docker", "Infrastructure", { si: "siDocker" }, ["DOCKER"]],
  ["helm", "Helm", "Infrastructure", { si: "siHelm" }, ["HELM"]],
  [
    "openshift",
    "Red Hat OpenShift",
    "Infrastructure",
    { si: "siRedhatopenshift" },
    ["OPENSHIFT", "RED HAT OPENSHIFT"],
  ],
  [
    "terraform",
    "Terraform",
    "Infrastructure",
    { si: "siTerraform" },
    ["TERRAFORM"],
  ],
  ["linux", "Linux", "Infrastructure", { si: "siLinux" }, ["LINUX"]],
  ["nvidia", "NVIDIA", "Infrastructure", { si: "siNvidia" }, ["NVIDIA", "GPU"]],
  ["github", "GitHub", "Infrastructure", { si: "siGithub" }, ["GITHUB"]],
  [
    "githubactions",
    "GitHub Actions",
    "Infrastructure",
    { si: "siGithubactions" },
    ["GITHUB ACTIONS"],
  ],
  ["python", "Python", "Languages", { si: "siPython" }, ["PYTHON"]],
  [
    "typescript",
    "TypeScript",
    "Languages",
    { si: "siTypescript" },
    ["TYPESCRIPT"],
  ],
  [
    "javascript",
    "JavaScript",
    "Languages",
    { si: "siJavascript" },
    ["JAVASCRIPT"],
  ],
  ["rust", "Rust", "Languages", { si: "siRust" }, ["RUST"]],
  ["go", "Go", "Languages", { si: "siGo" }, ["GOLANG"]],
  ["java", "Java (OpenJDK)", "Languages", { si: "siOpenjdk" }, ["JAVA"]],
  ["dotnet", ".NET", "Languages", { si: "siDotnet" }, [".NET", "DOTNET", "C#"]],
  ["fastapi", "FastAPI", "Languages", { si: "siFastapi" }, ["FASTAPI"]],
  ["langchain", "LangChain", "AI", { si: "siLangchain" }, ["LANGCHAIN"]],
  ["langgraph", "LangGraph", "AI", { si: "siLanggraph" }, ["LANGGRAPH"]],
  ["haystack", "Haystack", "AI", { si: "siHaystack" }, ["HAYSTACK"]],
  ["crewai", "CrewAI", "AI", { si: "siCrewai" }, ["CREWAI"]],
  [
    "mcp",
    "Model Context Protocol",
    "AI",
    { si: "siModelcontextprotocol" },
    ["MCP", "MODEL CONTEXT PROTOCOL"],
  ],
  [
    "huggingface",
    "Hugging Face",
    "AI",
    { si: "siHuggingface" },
    ["HUGGING FACE", "HUGGINGFACE"],
  ],
  ["anthropic", "Anthropic", "AI", { si: "siAnthropic" }, ["ANTHROPIC"]],
  ["claude", "Claude", "AI", { si: "siClaude" }, ["CLAUDE"]],
  [
    "mistral",
    "Mistral AI",
    "AI",
    { si: "siMistralai" },
    ["MISTRAL", "MISTRAL AI"],
  ],
  [
    "gemini",
    "Google Gemini",
    "AI",
    { si: "siGooglegemini" },
    ["GEMINI", "GOOGLE GEMINI"],
  ],
  ["ollama", "Ollama", "AI", { si: "siOllama" }, ["OLLAMA"]],
  ["pytorch", "PyTorch", "AI", { si: "siPytorch" }, ["PYTORCH"]],
  ["n8n", "n8n", "AI", { si: "siN8n" }, ["N8N"]],
  [
    "kafka",
    "Apache Kafka",
    "Data",
    { si: "siApachekafka" },
    ["KAFKA", "APACHE KAFKA"],
  ],
  [
    "airflow",
    "Apache Airflow",
    "Data",
    { si: "siApacheairflow" },
    ["AIRFLOW", "APACHE AIRFLOW"],
  ],
  [
    "spark",
    "Apache Spark",
    "Data",
    { si: "siApachespark" },
    ["SPARK", "APACHE SPARK"],
  ],
  [
    "prometheus",
    "Prometheus",
    "Observability",
    { si: "siPrometheus" },
    ["PROMETHEUS"],
  ],
  ["grafana", "Grafana", "Observability", { si: "siGrafana" }, ["GRAFANA"]],
  ["datadog", "Datadog", "Observability", { si: "siDatadog" }, ["DATADOG"]],
  [
    "opentelemetry",
    "OpenTelemetry",
    "Observability",
    { si: "siOpentelemetry" },
    ["OPENTELEMETRY", "OTEL"],
  ],
  ["okta", "Okta", "Identity", { si: "siOkta" }, ["OKTA"]],
]
const out = list.map(([key, title, group, src, aliases]) => {
  let data, source
  if (src.si) {
    const ic = si[src.si]
    data = { box: [24, 24], paths: [{ d: ic.path }] }
    source = `Simple Icons 16.39.0 (CC0), ${ic.slug}`
  } else {
    data = svgPaths(src.repo, src.skip ?? [], src.crop)
    source = src.repo
  }
  return { key, title, group, source, aliases, ...data }
})
let ts = `// Generated by diagrams/brands.mjs from the marks' sources (Simple Icons, CC0, for third parties; the repo's own files
// for Qdrant, AWS and Azure), exact paths, one color. Don't edit by hand: see brands.ts for the collection's rules.
import type { BrandData } from "./brands"

export const brandData = {\n`
for (const b of out) {
  ts += `  ${JSON.stringify(b.key)}: ${JSON.stringify({ title: b.title, group: b.group, source: b.source, aliases: b.aliases, box: b.box, ...(b.origin && { origin: b.origin }), paths: b.paths })},\n`
}
ts += `} satisfies Record<string, BrandData>\n`
writeFileSync(join(repo, "diagrams/kit/brand-data.ts"), ts)
console.log(out.length, "marks")
