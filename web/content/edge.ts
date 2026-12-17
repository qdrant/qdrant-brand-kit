// The Qdrant Edge page of qdrant.tech (/edge/, read 2026-11-26 from the site's source), word for word, for
// web/pages/edge.tsx. The demos' footage (JPG and video) becomes drawn covers (web/visuals/edge.tsx); the hero's
// second heading ("Run Vector Search Inside Embedded and Edge AI Systems") repeats the H1 and isn't shown, and its
// two paragraphs are one description. Icons are Lucide, the site's own.

import type { Faq } from "./conversion"
import type { Link } from "./site"
import type { Feature } from "./sections"

export const edgeHero = {
  title: "Run Vector Search on Device",
  description:
    "Qdrant Edge is an embedded vector search engine that runs in your application process. Ship it on robots, kiosks, home assistants, and phones, search offline, and sync with a Qdrant server when a connection is available.",
  primary: {
    label: "Get Started",
    href: "/documentation/edge/edge-quickstart/",
  } as Link,
  secondary: {
    label: "Read the Documentation",
    href: "/documentation/edge/",
  } as Link,
  note: {
    text: "Qdrant Edge is in beta. The API and functionality may change in future releases.",
  },
  code: `pip install qdrant-edge-py

from qdrant_edge import (
    Distance, EdgeConfig, EdgeShard,
    EdgeVectorParams, Query, QueryRequest,
)

config = EdgeConfig(
    vectors={"text": EdgeVectorParams(size=384, distance=Distance.Cosine)}
)
shard = EdgeShard.create("./edge", config)

results = shard.query(
    QueryRequest(
        query=Query.Nearest(query_vector, using="text"),
        limit=10,
    )
)`,
}

// "Same Qdrant, Device Or Cluster": the four demos, each with its links and where it runs.
export const edgeDemos = {
  title: "Run the Same Qdrant Queries on a Device or a Cluster",
  description:
    "Run the filters, hybrid queries, and sync you know from a Qdrant server on robots, wearables, cameras, and field hardware. Each demo runs on real footage: open one, search it, then read the code.",
  items: [
    {
      title: "Edge Mission Control",
      text: "If you build robots, give them a memory that works offline: Qdrant Edge recalls every object the robot has seen.",
      tag: "Runs in the browser",
      links: [
        {
          label: "Live Demo",
          href: "https://qdrant-edge-mission-control.vercel.app/",
        },
        {
          label: "GitHub",
          href: "https://github.com/qdrant-labs/edge-mission-control",
        },
        {
          label: "Read the Post",
          href: "/blog/qdrant-edge-on-device-vector-search/",
        },
      ],
    },
    {
      title: "Smart Glasses",
      text: "Search the footage a wearable's camera captured while it stays on the device.",
      tag: "Runs in the browser",
      links: [
        { label: "Live Demo", href: "https://smart-glasses-edge.vercel.app/" },
        { label: "GitHub", href: "https://github.com/qdrant/qdrant-edge-demo" },
      ],
    },
    {
      title: "Sentinel",
      text: "Give a security team the feeds worth watching: Sentinel scores twelve camera feeds against normal and escalates the ones that differ.",
      tag: "Runs in the browser",
      links: [
        { label: "Live Demo", href: "https://sentinel-edge-demo.vercel.app/" },
        {
          label: "GitHub",
          href: "https://github.com/qdrant/video-anomaly-edge",
        },
        {
          label: "Three-Part Tutorial",
          href: "/documentation/tutorials-build-essentials/video-anomaly-edge-part-1/",
        },
      ],
    },
    {
      title: "Edge Visual Search",
      text: "If you run devices in the field, you need answers on site and the record at headquarters. Qdrant Edge syncs both.",
      tag: "Runs in the browser",
      links: [
        { label: "Live Demo", href: "https://edge-visual-search.vercel.app/" },
        {
          label: "GitHub",
          href: "https://github.com/qdrant-labs/devrel-projects/tree/main/qdrant-edge-nextjs",
        },
      ],
    },
  ] as Feature[],
}

// "Why Use Qdrant Edge".
export const edgeWhy = {
  title: "Keep Search Running Online or Offline",
  action: {
    label: "See the Edge Demo on GitHub",
    href: "https://github.com/qdrant/qdrant-edge-demo",
  } as Link,
  items: [
    {
      icon: "WifiOff",
      tag: "Works Offline",
      title: "Built for limited or intermittent connectivity.",
      text: "Search runs locally whether the link is up or down, and your application can queue writes for the server until the connection returns.",
    },
    {
      icon: "Zap",
      tag: "Low Latency",
      title: "Query in your application process.",
      text: "Qdrant Edge runs inside your application process, so a query reads straight from local disk.",
    },
    {
      icon: "Lock",
      tag: "Data Privacy",
      title: "Keep data on the device.",
      text: "Data goes to a server only when your application syncs it.",
    },
  ] as Feature[],
}

// "Search Locally, Sync Centrally": the four cards, each with its drawing (web/visuals/edge.tsx).
export const edgeSync = {
  title: "Search on the Device and Sync With a Central Qdrant Server",
  description:
    "Each Edge Shard is self-contained: it manages its own vector and payload storage and runs search locally. Sync it with a collection on a central Qdrant server when you choose.",
  items: [
    {
      title: "Build the index on the server.",
      text: "Let a Qdrant server do the compute-heavy index build: write your points to the server as well as the local shard, then sync back only the segments that changed.",
    },
    {
      title: "Back up and restore a device.",
      text: "Push a shard's data to a central Qdrant server, and restore it when a device is replaced, reset, or provisioned for the first time.",
    },
    {
      title: "Analyze across the whole fleet.",
      text: "Pull data from Edge Shards across your fleet into a central Qdrant server to query or analyze across devices.",
    },
    {
      title: "Keep the fleet on the same data.",
      text: "Synchronize every Edge Shard through a central Qdrant server.",
    },
  ] as Feature[],
}

// "From Install To First Query": the steps, and the banner under them as the section's line and link.
export const edgeSteps = {
  title: "Install Qdrant Edge and Query a Shard From Your Application",
  description:
    "Install a library and open a file on disk. Qdrant Edge runs only while your application calls it.",
  action: {
    label: "Read the Qdrant Edge Synchronization Guide",
    href: "/documentation/edge/edge-synchronization-guide/",
  } as Link,
  steps: [
    {
      title: "Create or load an Edge Shard on local disk.",
      text: "Install the Python bindings with pip install qdrant-edge-py, or add the qdrant-edge crate for Rust. Call create to start a new shard at a path you choose, or load to open one that already has data.",
    },
    {
      title: "Update and query it directly from your application.",
      text: "Write and query points in the same process as your application. Call flush to persist writes and optimize to compact the shard.",
    },
    {
      title: "Synchronize with a central Qdrant server whenever you need to.",
      text: "Apply a partial snapshot from the server with update_from_snapshot in Python, or recover_partial_snapshot in Rust.",
    },
  ],
}

// "Everything Runs On The Device": three tabs, two with the site's code, one with a drawing.
export const edgeOnDevice = {
  title: "Embed, Search, and Filter in Your Process on the Device",
  description:
    "Run dense, sparse, and multivector search, hybrid queries, and payload filtering in your process on the device, with the same query primitives as Qdrant server.",
  items: [
    {
      title: "Embed With FastEmbed",
      text: "Generate vector embeddings directly on the device with FastEmbed, so embedding and search run in the same process.",
      link: {
        label: "Read About On-Device Embeddings",
        href: "/documentation/edge/edge-fastembed-embeddings/",
      },
    },
    {
      title: "Run Keyword Search on a Full-Text Index",
      text: "Index a text field and rank keyword matches with BM25, offline, straight from the text you store. Prefetch BM25 and vector results to fuse them in hybrid search.",
      link: {
        label: "Read About BM25 on Qdrant Edge",
        href: "/documentation/edge/edge-bm25/",
      },
    },
    {
      title: "Filter and Facet on Payload",
      text: "Store payload next to your vectors, filter on it at query time, and keep live facet counts per class.",
      link: {
        label: "See It Running",
        href: "/documentation/edge/edge-quickstart/",
      },
    },
  ] as Feature[],
  code: [
    `from fastembed import ImageEmbedding, TextEmbedding

TEXT_MODEL_NAME='Qdrant/clip-ViT-B-32-text'
VISION_MODEL_NAME='Qdrant/clip-ViT-B-32-vision'
MODELS_DIR="./qdrant-edge-directory/models"

ImageEmbedding(
    model_name=VISION_MODEL_NAME,
    cache_dir=MODELS_DIR
)

TextEmbedding(
    model_name=TEXT_MODEL_NAME,
    cache_dir=MODELS_DIR
)`,
    `from qdrant_edge import (
    Language,
    SnowballLanguage,
    SnowballParams,
    TextIndexParams,
    UpdateOperation,
)

shard.update(UpdateOperation.create_field_index(
    "title",
    TextIndexParams(
        scoring=True,
        stemmer=SnowballParams(language=SnowballLanguage.English),
        stopwords=Language.English,
    ),
))`,
  ],
}

// "Built For Constrained Devices": the cards, the code in two languages, and the link.
export const edgeHardware = {
  title: "Fit Vector Search Into Devices With Limited CPU and Memory",
  action: {
    label: "Read the Qdrant Edge Quickstart",
    href: "/documentation/edge/edge-quickstart/",
  } as Link,
  tabs: [
    {
      label: "Python",
      code: `from pathlib import Path

SHARD_DIRECTORY = "./qdrant-edge-directory"

Path(SHARD_DIRECTORY).mkdir(parents=True, exist_ok=True)`,
    },
    {
      label: "Rust",
      code: `const SHARD_DIRECTORY: &str = "./qdrant-edge-directory";

fs_err::create_dir_all(SHARD_DIRECTORY)?;`,
    },
  ],
  items: [
    {
      title: "Leave CPU and memory for the model running alongside.",
      text: "Qdrant Edge uses CPU and memory only while your application is calling it, so those resources stay free for the model running alongside it.",
    },
    {
      title: "Each device carries its own shard.",
      text: "An Edge Shard is self-contained and operates independently, so you add a device by creating another shard.",
    },
    {
      title: "Build in Python or Rust.",
      text: "Qdrant Edge ships Python bindings on PyPI and the qdrant-edge crate on crates.io. If your application uses another language, talk to us before you commit to an architecture.",
    },
  ] as Feature[],
}

// "FAQs". The last answer's link ("Edge vs. Qdrant Cluster") is kept as its words.
export const edgeFaq = {
  title: "FAQs",
  items: [
    {
      question:
        "How is Qdrant Edge different from running Qdrant on a small machine?",
      answer:
        "Qdrant Server uses a client-server architecture: you run it as a process and talk to it over the network. Qdrant Edge runs inside your application process, as an embedded library. Think of it as SQLite, but for vector search. Your application reads and writes its data directly, in the same process.",
    },
    {
      question: "How does synchronization with a central Qdrant server work?",
      answer:
        "Qdrant Edge provides APIs to synchronize an Edge Shard with a Qdrant server collection. Apply a partial snapshot to the shard with update_from_snapshot in Python or recover_partial_snapshot in Rust. You can use this to offload indexing to a more powerful instance, back up and restore data, aggregate data from multiple devices centrally, or keep devices consistent with each other.",
    },
    {
      question: "Which languages does Qdrant Edge support?",
      answer:
        "Python and Rust. Install the Python bindings with pip install qdrant-edge-py, or add the qdrant-edge crate. Examples for both are in the Qdrant GitHub repository. If you need another language, talk to us before committing to an architecture.",
    },
    {
      question: "Can I generate embeddings on the device?",
      answer:
        "Yes. Generate vector embeddings on-device with FastEmbed, and BM25 sparse embeddings on-device for keyword search. Both have their own guides in the Qdrant Edge documentation.",
    },
    {
      question: "Is Qdrant Edge ready for production?",
      answer:
        "Qdrant Edge is in beta, and the API and functionality may change in future releases. It's publicly available and you can start building with it today. Talk to us about your device class and timeline if you need stability guarantees.",
    },
    {
      question: "Which Qdrant features does Qdrant Edge support?",
      answer:
        "Qdrant Edge supports dense, sparse, and multivector search, named vectors, hybrid search, quantization, HNSW indexing, and payload indexes on all field types. It differs from Qdrant server in operations: you run optimization and indexing yourself, and each shard runs on one device. Replication and distributed mode are part of Qdrant server. See Edge vs. Qdrant Cluster for the full comparison.",
    },
    {
      question: "What can an Edge Shard do?",
      answer:
        "An Edge Shard manages its own vector and payload storage and performs search and retrieval locally. The API covers creating and loading a shard, updating and querying data, faceting, scrolling, counting, retrieving by ID, flushing to disk, optimizing, reading shard metadata, and applying snapshots.",
    },
  ] as Faq[],
}

export const edgeCta = {
  title: "Start Building on Qdrant Edge",
  description:
    "Install the bindings, create a shard on local disk, and query it in the same process. Provision a Qdrant Cloud cluster when you want a central collection to synchronize with.",
  // The site's button reads the install command; a button gets a label and the command shows under the buttons, to
  // copy (design lead, 2026-12-09). Get Started is the site's own label for the Quickstart (the hero's).
  primary: {
    label: "Get Started",
    href: "/documentation/edge/edge-quickstart/",
  } as Link,
  secondary: {
    label: "Read Documentation",
    href: "/documentation/edge/",
  } as Link,
  command: "pip install qdrant-edge-py",
}
