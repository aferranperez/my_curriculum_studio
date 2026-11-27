---
title: Linux Hardening, Nginx/uWSGI Tuning & Python Network Audits
description: Provisioning hardened Linux servers for Python/Django APIs and building Scapy-based system administration and network audit tools.
date: '2024-02-24'
type: Deep Dive
readingTime: 4 min
cover: /post_python_experience.png
tags:
  - python
  - linux
  - networking
---

Running production Python web services on Linux requires solid fundamentals across the OS, web server, firewall, and automation tooling.

## Production Web Stack Hardening

For client APIs built with **Django** and **Django REST Framework**, each server deployment followed a repeatable baseline:
- **Reverse Proxy & App Server**: Nginx tuned in front of uWSGI with strict TLS configurations.
- **Host Security**: SSH hardening, least-privilege service accounts, and explicit `iptables` firewall policies.

## Automating Operations & Traffic Audits with Python

Using Python standard library modules (`os`, `subprocess`, `shutil`, `sys`) alongside **Scapy**, I automated routine backups, service health checks, and lightweight network vulnerability and traffic audits across deployed Linux hosts.
