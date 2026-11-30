import { clusterScene } from "./cluster-config"

// The Resilience page's Node Count diagram, in three.js (cluster-config.ts).
export default clusterScene("nodes")
export const still = clusterScene("nodes", true)
