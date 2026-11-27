---
title: Cloud Architecture & Terraform Management on Microsoft Azure
description: Designing production Azure infrastructure with modular Terraform baselines, state import, Azure DevOps YAML pipelines, and layered cloud networking.
date: '2026-07-15'
type: Architecture
readingTime: 6 min
cover: /post_azure_cloud.jpg
tags:
  - azure
  - terraform
  - ci-cd
  - iac
---

Most production cloud subscriptions did not start as Infrastructure as Code. Over time, VMs, App Services, Container Registries, and networking rules accumulate through portal changes and urgent fixes. Bringing that infrastructure under repeatable **Terraform** management without downtime is one of the highest-leverage improvements a DevOps team can make.

## Modular Baselines & State Import

Rather than rebuilding live workloads from scratch, declarative `import` blocks allow existing Azure resources to be captured into version-controlled modules and reviewed directly in pull requests:

```hcl
import {
  to = module.network.azurerm_network_security_group.prod_web
  id = "/subscriptions/0000-xxxx/resourceGroups/rg-prod-net/providers/Microsoft.Network/networkSecurityGroups/nsg-prod-web"
}

module "network" {
  source              = "./modules/network-baseline"
  resource_group_name = "rg-prod-net"
  location            = "westeurope"
}
```

::callout{title="Runbook Tip"}
Schedule `terraform plan -detailed-exitcode` on a nightly Azure DevOps pipeline to detect manual portal drift early—before it collides with a production release.
::

## Layered Cloud Networking & Security

Production workloads combine multiple defensive boundaries:
- **Edge & Ingress**: Azure Front Door, Application Gateway, and API Management (APIM).
- **Network Segmentation**: Virtual Networks, dedicated subnets, Network Security Groups (NSGs), and strict firewall rules.
- **Secrets & Artifacts**: Azure Key Vault for runtime credentials and Azure Container Registry (ACR) for container images.

## Standardized Azure DevOps YAML Pipelines

Moving from classic UI releases to multi-stage YAML templates with GitHub triggers, self-hosted agent pools, and **SonarQube** quality gates eliminated manual deployment steps and provided a clean audit trail across dev, staging, and production environments.
