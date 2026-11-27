---
title: Edge Facial Recognition with Raspberry Pi, OpenCV & MQTT
description: Real-time face detection on low-cost edge hardware communicating over MQTT with a centralized Django training server.
date: '2023-12-20'
type: Deep Dive
readingTime: 4 min
cover: /post_opencv.jpg
tags:
  - python
  - linux
  - iot
---

This project explored running real-time facial detection and recognition on low-cost **Raspberry Pi** hardware while offloading model training to a centralized backend.

## Architecture Overview

1. **Edge Node (Raspberry Pi)**: Captures frames and runs real-time detection with **OpenCV**.
2. **Messaging Layer (MQTT)**: Streams lightweight detection events and receives updated model weights asynchronously.
3. **Central Server (Django)**: Retrains recognition models and distributes updates back to edge devices on the local network.
