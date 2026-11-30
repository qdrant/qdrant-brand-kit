import { clusterScene } from "./cluster-config"

// The Resilience page's Replication Factor diagram, in three.js (cluster-config.ts).
export default clusterScene("replicas")
export const still = clusterScene("replicas", true)
