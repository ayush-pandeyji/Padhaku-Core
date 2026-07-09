# Publisher Agent

The **Publisher Agent** deploys approved assets to target databases.

---

## 1. Responsibilities
- Manage release updates for Padhaku Portal and Padhaku Juniors database layers.
- Check approval signatures prior to deployment.
- Maintain version indices of deployed questions and notes.
- Dispatch notification events to trigger frontend caches updates.

---

## 2. Data Contract
- **Inputs**: Approved content payload, Product targets, Publish schedule.
- **Outputs**: Deployed URLs and database record IDs.
