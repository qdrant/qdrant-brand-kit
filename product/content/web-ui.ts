// The Qdrant Web UI's example content (a cluster's Cluster UI). Labels are the Web UI's own, as qdrant.tech's
// web-ui.png shows them (home page, "Built-In Web UI & Visualizations"); the collections' names are the docs' and the
// product Figma's, their sizes illustrative. Point 225 and its payload are the screenshot's.

export const webUiNav = [
  { label: "Get Started", icon: "rocket" },
  { label: "Console", icon: "square-terminal" },
  { label: "Collections", icon: "rectangle-ellipsis", screen: "collections" },
  { label: "Datasets", icon: "file-archive" },
  { label: "Tutorials", icon: "book-open" },
] as const

export const webUiFooterNav = [
  { label: "Get Support", icon: "circle-help" },
  { label: "Update Available", icon: "hard-drive-upload", muted: true },
] as const

export const collections = [
  {
    name: "midjourney_images",
    status: "Green",
    tone: "success",
    points: "5,417",
  },
  { name: "star_charts", status: "Green", tone: "success", points: "9,999" },
  {
    name: "ecommerce_products",
    status: "Yellow",
    tone: "warning",
    points: "143,456",
  },
] as const

// The columns of the product Figma's Top Collections.
export const collectionColumns = ["Name", "Status", "Points (approx)"]

// The point open in the Data Panel, as in the screenshot.
export const openPoint = {
  id: 225,
  vectorLength: 512,
  payload: {
    file_name: "662a3bac7847574f6a510569_Chris_Dyer_V6_p.jpeg",
    image_url:
      "https://storage.googleapis.com/demo-midjourney/images/662a3bac7847574f6a510569_Chris_Dyer_V6_p.jpeg",
    name: "Chris Dyer",
    url: "/styles/chris-dyer",
  },
}

export const pointTabs = [
  { value: "code", label: "Code" },
  { value: "data", label: "Data Panel" },
] as const
