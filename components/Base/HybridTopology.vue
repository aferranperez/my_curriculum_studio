<template>
  <div class="rounded-xl border border-base-300 bg-base-200/70 overflow-hidden">
    <!-- Tab Header -->
    <div class="flex items-center justify-between border-b border-base-300 px-3 py-2 bg-base-100/60">
      <div class="flex items-center gap-1 font-mono text-xs overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="px-2.5 py-1 rounded-md transition-colors whitespace-nowrap"
          :class="activeTab === tab.id
            ? 'bg-base-200 text-primary font-semibold border border-base-300'
            : 'text-base-content/60 hover:text-base-content'"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <span class="hidden sm:inline font-mono text-[11px] text-base-content/50">interactive</span>
    </div>

    <!-- Tab 1: Animated Hybrid Cloud Topology -->
    <div v-if="activeTab === 'topology'" class="p-4 space-y-3">
      <div class="flex items-center justify-between text-xs font-mono text-base-content/60">
        <span>hybrid-cloud-topology.svg</span>
        <span class="text-primary">hover or click a node</span>
      </div>

      <svg
        viewBox="0 0 460 232"
        class="w-full h-auto select-none"
        role="img"
        aria-label="Interactive Hybrid Cloud Architecture Diagram"
      >
        <defs>
          <path id="p-edge-azure" d="M 128 40 L 174 40" />
          <path id="p-cicd-azure" d="M 83 136 L 83 84 L 174 84" />
          <path id="p-azure-onprem" d="M 242 106 L 242 136" />
          <path id="p-azure-obs" d="M 386 106 L 386 136" />
          <path id="p-onprem-obs" d="M 310 176 L 326 176" />
        </defs>

        <!-- Animated Connection Lines -->
        <use
          v-for="edge in edges"
          :key="edge.id"
          :href="`#p-${edge.id}`"
          fill="none"
          class="flow-line"
          :class="activeNode.edges.includes(edge.id) ? 'flow-line-active stroke-primary' : 'stroke-base-content/35'"
          stroke-width="1.2"
        />

        <!-- Moving Data Packets -->
        <circle r="3" class="fill-primary">
          <animateMotion dur="1.8s" repeatCount="indefinite">
            <mpath href="#p-edge-azure" />
          </animateMotion>
        </circle>
        <circle r="2.8" class="fill-primary">
          <animateMotion dur="2.6s" begin="0.4s" repeatCount="indefinite">
            <mpath href="#p-cicd-azure" />
          </animateMotion>
        </circle>
        <circle r="2.8" class="fill-primary">
          <animateMotion dur="2.1s" begin="0.2s" repeatCount="indefinite">
            <mpath href="#p-azure-onprem" />
          </animateMotion>
        </circle>
        <circle r="2.8" class="fill-primary">
          <animateMotion dur="2.3s" begin="0.9s" repeatCount="indefinite">
            <mpath href="#p-azure-obs" />
          </animateMotion>
        </circle>
        <circle r="2.5" class="fill-primary">
          <animateMotion dur="1.5s" begin="0.5s" repeatCount="indefinite">
            <mpath href="#p-onprem-obs" />
          </animateMotion>
        </circle>

        <!-- Node: Edge -->
        <g
          class="topo-node cursor-pointer"
          @mouseenter="hoveredNodeId = 'edge'"
          @mouseleave="hoveredNodeId = null"
          @click="selectedNodeId = 'edge'"
        >
          <rect
            x="10"
            y="14"
            width="118"
            height="52"
            rx="7"
            class="fill-base-100 transition-colors"
            :class="activeNodeId === 'edge' ? 'stroke-primary' : 'stroke-base-300'"
            :stroke-width="activeNodeId === 'edge' ? 1.8 : 1.2"
          />
          <text x="69" y="35" text-anchor="middle" class="fill-base-content font-mono text-[11px] font-semibold">
            Edge / Ingress
          </text>
          <text x="69" y="53" text-anchor="middle" class="fill-base-content/60 font-mono text-[11px]">
            CF · Front Door
          </text>
        </g>

        <!-- Node: Microsoft Azure -->
        <g
          class="topo-node cursor-pointer"
          @mouseenter="hoveredNodeId = 'azure'"
          @mouseleave="hoveredNodeId = null"
          @click="selectedNodeId = 'azure'"
        >
          <rect
            x="174"
            y="8"
            width="276"
            height="98"
            rx="8"
            class="fill-base-100 transition-colors"
            :class="activeNodeId === 'azure' ? 'stroke-primary' : 'stroke-base-300'"
            :stroke-width="activeNodeId === 'azure' ? 1.8 : 1.2"
          />
          <text x="186" y="27" class="fill-primary font-mono text-[11px] font-semibold">
            MICROSOFT AZURE (TERRAFORM)
          </text>
          <rect x="186" y="37" width="120" height="26" rx="4" class="fill-base-200 stroke-base-300" />
          <text x="246" y="54" text-anchor="middle" class="fill-base-content font-mono text-[11px]">
            VMs · AppSvc · ACR
          </text>
          <rect x="316" y="37" width="122" height="26" rx="4" class="fill-base-200 stroke-base-300" />
          <text x="377" y="54" text-anchor="middle" class="fill-base-content font-mono text-[11px]">
            APIM · NSG · KV
          </text>
          <rect x="186" y="70" width="252" height="26" rx="4" class="fill-base-200 stroke-base-300" />
          <text x="312" y="87" text-anchor="middle" class="fill-base-content/70 font-mono text-[11px]">
            Python SDK · Service Bus · Blob
          </text>
        </g>

        <!-- Node: CI/CD & IaC -->
        <g
          class="topo-node cursor-pointer"
          @mouseenter="hoveredNodeId = 'cicd'"
          @mouseleave="hoveredNodeId = null"
          @click="selectedNodeId = 'cicd'"
        >
          <rect
            x="10"
            y="136"
            width="146"
            height="84"
            rx="8"
            class="fill-base-100 transition-colors"
            :class="activeNodeId === 'cicd' ? 'stroke-primary' : 'stroke-base-300'"
            :stroke-width="activeNodeId === 'cicd' ? 1.8 : 1.2"
          />
          <text x="22" y="156" class="fill-primary font-mono text-[11px] font-semibold">
            CI/CD &amp; IaC
          </text>
          <text x="22" y="176" class="fill-base-content font-mono text-[11px]">
            Azure DevOps YAML
          </text>
          <text x="22" y="193" class="fill-base-content/60 font-mono text-[11px]">
            GH Actions · Sonar
          </text>
          <text x="22" y="210" class="fill-base-content/60 font-mono text-[11px]">
            Self-hosted pools
          </text>
        </g>

        <!-- Node: On-Prem -->
        <g
          class="topo-node cursor-pointer"
          @mouseenter="hoveredNodeId = 'onprem'"
          @mouseleave="hoveredNodeId = null"
          @click="selectedNodeId = 'onprem'"
        >
          <rect
            x="174"
            y="136"
            width="136"
            height="84"
            rx="8"
            class="fill-base-100 transition-colors"
            :class="activeNodeId === 'onprem' ? 'stroke-primary' : 'stroke-base-300'"
            :stroke-width="activeNodeId === 'onprem' ? 1.8 : 1.2"
          />
          <text x="186" y="156" class="fill-primary font-mono text-[11px] font-semibold">
            ON-PREM
          </text>
          <text x="186" y="176" class="fill-base-content font-mono text-[11px]">
            Hyper-V · Linux
          </text>
          <text x="186" y="193" class="fill-base-content/60 font-mono text-[11px]">
            Docker · Nginx
          </text>
          <text x="186" y="210" class="fill-base-content/60 font-mono text-[11px]">
            Oracle DB
          </text>
        </g>

        <!-- Node: Observability -->
        <g
          class="topo-node cursor-pointer"
          @mouseenter="hoveredNodeId = 'obs'"
          @mouseleave="hoveredNodeId = null"
          @click="selectedNodeId = 'obs'"
        >
          <rect
            x="326"
            y="136"
            width="124"
            height="84"
            rx="8"
            class="fill-base-100 transition-colors"
            :class="activeNodeId === 'obs' ? 'stroke-primary' : 'stroke-base-300'"
            :stroke-width="activeNodeId === 'obs' ? 1.8 : 1.2"
          />
          <text x="338" y="156" class="fill-primary font-mono text-[11px] font-semibold">
            OBSERVABILITY
          </text>
          <text x="338" y="176" class="fill-base-content font-mono text-[11px]">
            Prometheus
          </text>
          <text x="338" y="193" class="fill-base-content/60 font-mono text-[11px]">
            Grafana Alerts
          </text>
          <text x="338" y="210" class="fill-base-content/60 font-mono text-[11px]">
            Metrics &amp; SLOs
          </text>
        </g>
      </svg>

      <!-- Live Node Inspector Bar -->
      <div class="rounded-lg border border-base-300 bg-base-100 px-3.5 py-2.5 space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span class="font-semibold text-base-content">{{ activeNode.title }}</span>
          <span class="text-primary">{{ activeNode.flow }}</span>
        </div>
        <p class="text-xs text-base-content/70 leading-5">
          {{ activeNode.detail }}
        </p>
      </div>
    </div>

    <!-- Tab 2: Terraform HCL Profile -->
    <div v-else-if="activeTab === 'terraform'" class="p-4 overflow-x-auto">
      <pre class="font-mono text-xs leading-6 text-base-content/90"><code><span class="text-primary font-semibold">resource</span> "engineer_profile" "alejandro" {
  role       = "Cloud Infrastructure &amp; DevOps Engineer"
  location   = "Lisbon, Portugal"
  experience = "4+ years"

  cloud_platforms = ["Microsoft Azure", "AWS", "Cloudflare"]
  iac_and_cicd    = ["Terraform", "Azure DevOps", "GitHub Actions"]
  systems         = ["Linux", "Hyper-V", "Docker", "Nginx", "Caddy"]
  automation      = ["Python (Azure SDK)", "Bash", "Scapy"]
  observability   = ["Prometheus", "Grafana"]
}</code></pre>
    </div>

    <!-- Tab 3: CLI whoami -->
    <div v-else class="p-4 font-mono text-xs leading-6 space-y-2">
      <div><span class="text-primary font-semibold">$</span> whoami --verbose</div>
      <div class="text-base-content/75 pl-2 space-y-0.5">
        <div>name.......: Alejandro J. Ferrán Pérez</div>
        <div>current....: Newhotel Software (Cloud &amp; Automation)</div>
        <div>background.: B.Sc. Telecom &amp; Electronics Eng. (CUJAE)</div>
        <div>focus......: Azure · Terraform · Hybrid Hyper-V · Python</div>
        <div>languages..: Spanish (Native), English (B1), Portuguese (B1)</div>
        <div>principle..: "If a task repeats, automate it."</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type NodeId = 'edge' | 'azure' | 'cicd' | 'onprem' | 'obs'

const tabs = [
  { id: 'topology', label: 'topology.svg' },
  { id: 'terraform', label: 'profile.tf' },
  { id: 'cli', label: 'whoami.sh' },
] as const

const activeTab = ref<'topology' | 'terraform' | 'cli'>('topology')
const selectedNodeId = ref<NodeId>('azure')
const hoveredNodeId = ref<NodeId | null>(null)

const edges = [
  { id: 'edge-azure' },
  { id: 'cicd-azure' },
  { id: 'azure-onprem' },
  { id: 'azure-obs' },
  { id: 'onprem-obs' },
]

const nodes: Record<NodeId, { title: string; flow: string; edges: string[]; detail: string }> = {
  edge: {
    title: 'Edge & Ingress',
    flow: 'HTTPS / Geo-filter → Azure',
    edges: ['edge-azure'],
    detail: 'Cloudflare Workers geo-filtering, Azure Front Door, Application Gateway, TLS termination & firewall rules.',
  },
  azure: {
    title: 'Microsoft Azure (Terraform)',
    flow: 'Edge ↔ Azure ↔ On-Prem',
    edges: ['edge-azure', 'cicd-azure', 'azure-onprem', 'azure-obs'],
    detail: 'Production VMs, App Services, ACR, APIM, NSGs, Key Vault, Service Bus & Blob Storage brought under modular Terraform baselines.',
  },
  cicd: {
    title: 'CI/CD & Infrastructure as Code',
    flow: 'YAML Pipeline → Azure',
    edges: ['cicd-azure'],
    detail: 'Azure DevOps YAML pipelines with GitHub triggers, self-hosted agent pools, SonarQube quality gates & Terraform state import.',
  },
  onprem: {
    title: 'On-Premises Hyper-V & Linux',
    flow: 'Azure ↔ Hyper-V → Metrics',
    edges: ['azure-onprem', 'onprem-obs'],
    detail: 'Hyper-V clusters, Linux VMs with Docker, Nginx & Caddy reverse proxies, hardened networking & Oracle DB workloads.',
  },
  obs: {
    title: 'Observability & Alerting',
    flow: 'Scrape → Dashboards & Alerts',
    edges: ['azure-obs', 'onprem-obs'],
    detail: 'Prometheus scraping Oracle DB & container metrics across hybrid nodes, with centralized Grafana dashboards and alerting.',
  },
}

const activeNodeId = computed<NodeId>(() => hoveredNodeId.value ?? selectedNodeId.value)
const activeNode = computed(() => nodes[activeNodeId.value])
</script>

<style scoped>
@keyframes dashFlow {
  to {
    stroke-dashoffset: -24;
  }
}

.flow-line {
  stroke-dasharray: 4 4;
  animation: dashFlow 1.4s linear infinite;
}

.flow-line-active {
  stroke-width: 1.8;
  animation-duration: 0.7s;
}
</style>
