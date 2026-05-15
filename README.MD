# AI Orchestration & Sandbox System

This project uses **Kubernetes** to manage secure, isolated code execution.

### Key Logic:
1. **API Server (`sandbox/server`)**: Uses `@kubernetes/client-node` to talk to the K8s cluster.
2. **Dynamic Pods**: When code needs to run, the server programmatically creates a new **Kubernetes Pod**.
3. **Lifecycle Management**: The server monitors these pods and deletes them once the task is finished.

### Core Dependency:
- `@kubernetes/client-node`: Used to automate POD creation and management without manual YAML files.
